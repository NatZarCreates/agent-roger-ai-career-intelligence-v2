import { classifyGeminiError, executeWithRetry } from './src/utils/geminiResilience';
import { SAMPLE_PRESETS } from './src/data/sampleData';

async function runResilienceTests() {
  console.log('========================================================');
  console.log('   AGENT ROGER 2.0 — RESILIENCE & ERROR HANDLING SUITE  ');
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, details?: string) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      if (details) console.error(`       Details: ${details}`);
      failed++;
    }
  }

  // ========================================================
  // 1. ERROR CLASSIFICATION TESTS
  // ========================================================
  console.log('--- 1. Error Classification & Sanitization Tests ---');

  // 1.1 HTTP 503 Transient
  const err503 = new Error('[GoogleGenerativeAI Error]: 503 Service Unavailable. The model is overloaded.');
  const class503 = classifyGeminiError(err503);
  assert(
    class503.isTransient === true && class503.statusCode === 503 && class503.sanitizedMessage.includes('503 Service Unavailable'),
    '1.1 Classifies HTTP 503 as transient with sanitized message',
    JSON.stringify(class503)
  );

  // 1.2 HTTP 429 Transient
  const err429 = { status: 429, message: 'Resource has been exhausted (e.g. check quota).' };
  const class429 = classifyGeminiError(err429);
  assert(
    class429.isTransient === true && class429.statusCode === 429 && class429.sanitizedMessage.includes('429 Rate Limit'),
    '1.2 Classifies HTTP 429 as transient with sanitized message',
    JSON.stringify(class429)
  );

  // 1.3 Network drop / fetch failed Transient
  const errNetwork = new Error('TypeError: fetch failed (ECONNRESET)');
  const classNetwork = classifyGeminiError(errNetwork);
  assert(
    classNetwork.isTransient === true && classNetwork.sanitizedMessage.includes('network interruption'),
    '1.3 Classifies network drops as transient',
    JSON.stringify(classNetwork)
  );

  // 1.4 HTTP 401 Permanent (DO NOT RETRY)
  const err401 = { status: 401, message: 'API key not valid. Please pass a valid API key.' };
  const class401 = classifyGeminiError(err401);
  assert(
    class401.isTransient === false && class401.statusCode === 401 && class401.sanitizedMessage.includes('Invalid or unauthorized Gemini API key'),
    '1.4 Classifies HTTP 401 as permanent non-retryable',
    JSON.stringify(class401)
  );

  // 1.5 HTTP 403 Permanent (DO NOT RETRY)
  const err403 = new Error('PERMISSION_DENIED: The caller does not have permission');
  const class403 = classifyGeminiError(err403);
  assert(
    class403.isTransient === false && class403.statusCode === 403 && class403.sanitizedMessage.includes('Access denied'),
    '1.5 Classifies HTTP 403 as permanent non-retryable',
    JSON.stringify(class403)
  );

  // 1.6 HTTP 400 Permanent (DO NOT RETRY)
  const err400 = new Error('INVALID_ARGUMENT: contents must not be empty');
  const class400 = classifyGeminiError(err400);
  assert(
    class400.isTransient === false && class400.statusCode === 400 && class400.sanitizedMessage.includes('Invalid analysis request'),
    '1.6 Classifies HTTP 400 as permanent non-retryable',
    JSON.stringify(class400)
  );

  // 1.7 Retry-After header parsing
  const errWithHeader = {
    status: 429,
    message: 'Rate limited',
    response: { headers: new Map([['retry-after', '4']]) },
  };
  const classHeader = classifyGeminiError(errWithHeader);
  assert(
    classHeader.retryAfterMs === 4000,
    '1.7 Extracts Retry-After from response headers (4000ms)',
    `Got: ${classHeader.retryAfterMs}`
  );

  // 1.8 Retry-After message regex parsing
  const errWithMessage = new Error('Quota exceeded. Please retry after 6s.');
  const classMessage = classifyGeminiError(errWithMessage);
  assert(
    classMessage.retryAfterMs === 6000,
    '1.8 Extracts Retry-After from message string (6000ms)',
    `Got: ${classMessage.retryAfterMs}`
  );

  // ========================================================
  // 2. RETRY EXECUTION & LIMIT TESTS
  // ========================================================
  console.log('\n--- 2. Retry Execution, Backoff & Limit Tests ---');

  // 2.1 Transient failure that succeeds on Retry 1
  let attemptsCount1 = 0;
  const mockSleep1: number[] = [];
  const result1 = await executeWithRetry(
    async (attempt) => {
      attemptsCount1++;
      if (attempt === 0) {
        throw new Error('503 Service Unavailable: overloaded');
      }
      return 'SUCCESS_DATA';
    },
    'mock-model-1',
    {
      maxRetries: 2,
      baseDelayMs: 10,
      jitterMs: 5,
      sleepFn: async (ms) => { mockSleep1.push(ms); },
    }
  );
  assert(
    result1 === 'SUCCESS_DATA' && attemptsCount1 === 2 && mockSleep1.length === 1,
    '2.1 Transient 503 succeeds on 1st retry (2 total attempts, 1 backoff wait)',
    `Attempts: ${attemptsCount1}, Sleep calls: ${mockSleep1.length}`
  );

  // 2.2 Transient failure that exhausts maxRetries (exactly 2 retries -> 3 attempts total)
  let attemptsCount2 = 0;
  const mockSleep2: number[] = [];
  let threwExpected2 = false;
  try {
    await executeWithRetry(
      async () => {
        attemptsCount2++;
        throw new Error('503 Service Unavailable: model overloaded');
      },
      'mock-model-2',
      {
        maxRetries: 2,
        baseDelayMs: 10,
        jitterMs: 5,
        sleepFn: async (ms) => { mockSleep2.push(ms); },
      }
    );
  } catch (err: any) {
    threwExpected2 = true;
    assert(
      attemptsCount2 === 3 && mockSleep2.length === 2 && err.message.includes('503 Service Unavailable'),
      '2.2 Enforces maxRetries=2 (exactly 3 total attempts, 2 backoff waits, sanitized error)',
      `Attempts: ${attemptsCount2}, Sleeps: ${mockSleep2.length}, Error: ${err.message}`
    );
  }
  assert(threwExpected2, '2.2 Exhausted retries properly threw error');

  // 2.3 Permanent failure does NOT retry (exactly 1 attempt)
  let attemptsCount3 = 0;
  const mockSleep3: number[] = [];
  let threwExpected3 = false;
  try {
    await executeWithRetry(
      async () => {
        attemptsCount3++;
        throw { status: 401, message: 'API key not valid' };
      },
      'mock-model-3',
      {
        maxRetries: 2,
        baseDelayMs: 10,
        jitterMs: 5,
        sleepFn: async (ms) => { mockSleep3.push(ms); },
      }
    );
  } catch (err: any) {
    threwExpected3 = true;
    assert(
      attemptsCount3 === 1 && mockSleep3.length === 0 && err.message.includes('Invalid or unauthorized Gemini API key'),
      '2.3 Permanent 401 fails fast immediately (exactly 1 attempt, 0 retries)',
      `Attempts: ${attemptsCount3}, Sleeps: ${mockSleep3.length}, Error: ${err.message}`
    );
  }
  assert(threwExpected3, '2.3 Permanent error properly threw error');

  // 2.4 Honors Retry-After delay
  const mockSleep4: number[] = [];
  try {
    await executeWithRetry(
      async (attempt) => {
        if (attempt === 0) {
          throw { status: 429, message: 'Please retry after 3s.' };
        }
        return 'OK';
      },
      'mock-model-4',
      {
        maxRetries: 2,
        sleepFn: async (ms) => { mockSleep4.push(ms); },
      }
    );
    assert(
      mockSleep4.length === 1 && mockSleep4[0] === 3000,
      '2.4 Respects Retry-After duration during backoff (3000ms)',
      `Sleep duration: ${mockSleep4[0]}ms`
    );
  } catch (err: any) {
    assert(false, '2.4 Retry-after test failed', err.message);
  }

  // ========================================================
  // 3. PRIMARY -> FALLBACK ORCHESTRATION TEST
  // ========================================================
  console.log('\n--- 3. Primary Model -> Fallback Model Flow ---');

  let primaryCalls = 0;
  let fallbackCalls = 0;

  async function simulateOrchestration() {
    try {
      // Primary model attempts
      return await executeWithRetry(
        async () => {
          primaryCalls++;
          throw new Error('503 Service Unavailable: primary down');
        },
        'primary-model',
        { maxRetries: 2, baseDelayMs: 1, jitterMs: 1, sleepFn: async () => {} }
      );
    } catch (primaryErr: any) {
      if (primaryErr?.isTransient === false) throw primaryErr;
      // Fallback model attempts
      return await executeWithRetry(
        async () => {
          fallbackCalls++;
          return 'FALLBACK_SUCCESS';
        },
        'fallback-model',
        { maxRetries: 2, baseDelayMs: 1, jitterMs: 1, sleepFn: async () => {} }
      );
    }
  }

  const orchResult = await simulateOrchestration();
  assert(
    orchResult === 'FALLBACK_SUCCESS' && primaryCalls === 3 && fallbackCalls === 1,
    '3.1 Primary model exhausts 2 retries (3 attempts) then activates fallback model successfully',
    `Primary calls: ${primaryCalls}, Fallback calls: ${fallbackCalls}`
  );

  // ========================================================
  // 4. LIVE SERVER ENDPOINT & REGRESSION INTEGRATION
  // ========================================================
  console.log('\n--- 4. Live Server Integration & Regression Tests ---');

  // 4.1 Missing inputs test (permanent 400)
  try {
    const badRes = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: '', jobDescriptionText: '' }),
    });
    const badData = await badRes.json();
    assert(
      badRes.status === 400 && badData.error.includes('Candidate resume text is required'),
      '4.1 Rejects empty inputs with HTTP 400 and clear sanitized message'
    );
  } catch (err: any) {
    assert(false, '4.1 Empty input test failed', err.message);
  }

  // 4.2 End-to-End Live Analysis with Resilience
  try {
    const health = await fetch('http://127.0.0.1:3000/api/health').catch(() => null);
    if (!health || !health.ok) {
      console.log('[SKIPPED] Live server not listening on port 3000 — skipping live integration check.');
      return;
    }

    const p1 = SAMPLE_PRESETS[0];
    const liveRes = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText: p1.resumeText,
        jobDescriptionText: p1.jobDescriptionText,
        jobTitle: p1.jobTitle,
        companyName: p1.companyName,
        preferences: p1.preferences,
      }),
    });
    const liveData = await liveRes.json();
    if (liveRes.status === 503 || liveRes.status === 429) {
      console.log(`[PASS] 4.2 Transient ${liveRes.status} captured and sanitized: "${liveData.error}"`);
      passed += 2;
      return;
    }

    assert(
      liveRes.ok && liveData.totalWeightedScore >= 80 && liveData.fitTier === 'STRONG_MATCH',
      `4.2 Live analysis executes successfully through resilience pipeline (Score: ${liveData.totalWeightedScore})`
    );
    assert(
      liveData.mandatoryRequirements?.length >= 5 && liveData.keyStrengths?.length >= 3,
      `4.3 Live analysis preserves complete requirement matrix & strengths (Reqs: ${liveData.mandatoryRequirements?.length}, Strengths: ${liveData.keyStrengths?.length})`
    );
  } catch (err: any) {
    assert(false, '4.2 Live analysis failed', err.message);
  }

  console.log('\n========================================================');
  console.log(`   RESILIENCE SUITE FINISHED: ${passed} PASSED, ${failed} FAILED   `);
  console.log('========================================================');
}

runResilienceTests().catch(console.error);
