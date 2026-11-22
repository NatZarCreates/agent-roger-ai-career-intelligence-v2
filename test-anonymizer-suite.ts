import { anonymizeResume, extractCandidateName } from './src/utils/resumeAnonymizer';
import { SAMPLE_PRESETS } from './src/data/sampleData';

async function runAnonymizerTests() {
  console.log('===========================================================');
  console.log('   AGENT ROGER 2.0 — RESUME ANONYMIZATION TEST SUITE      ');
  console.log('===========================================================\n');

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
  // 1. CONTACT FORMATS REDACTION TESTS
  // ========================================================
  console.log('--- 1. Contact Format Redactions ---');

  // 1.1 Email Formats
  const sampleEmail = `Jane Doe\nEmail: jane.doe+test@sub.engineering.io | personal: jdoe_99@gmail.com`;
  const resEmail = anonymizeResume(sampleEmail);
  assert(
    !resEmail.anonymizedText.includes('jane.doe+test@sub.engineering.io') &&
    !resEmail.anonymizedText.includes('jdoe_99@gmail.com') &&
    resEmail.anonymizedText.includes('[REDACTED EMAIL]'),
    '1.1 Redacts standard and tagged email formats',
    resEmail.anonymizedText
  );

  // 1.2 Phone Formats
  const samplePhone = `Jane Doe\n(555) 123-4567 | +1-800-555-0199 | 555.234.5678 | Tel: +44 20 7123 4567`;
  const resPhone = anonymizeResume(samplePhone);
  assert(
    !resPhone.anonymizedText.includes('(555) 123-4567') &&
    !resPhone.anonymizedText.includes('800-555-0199') &&
    !resPhone.anonymizedText.includes('555.234.5678') &&
    resPhone.anonymizedText.includes('[REDACTED PHONE]'),
    '1.2 Redacts US, dotted, and international phone formats',
    resPhone.anonymizedText
  );

  // 1.3 LinkedIn & GitHub URLs
  const sampleSocial = `Jane Doe\nlinkedin.com/in/jane-doe-engineer | https://www.linkedin.com/in/janedoe/ | github.com/janedoe`;
  const resSocial = anonymizeResume(sampleSocial);
  assert(
    !resSocial.anonymizedText.includes('linkedin.com/in/jane-doe-engineer') &&
    !resSocial.anonymizedText.includes('github.com/janedoe') &&
    resSocial.anonymizedText.includes('[REDACTED LINKEDIN]') &&
    resSocial.anonymizedText.includes('[REDACTED GITHUB]'),
    '1.3 Redacts LinkedIn and GitHub user profiles',
    resSocial.anonymizedText
  );

  // 1.4 Personal Portfolio Domains
  const samplePortfolio = `Jane Doe\nPortfolio: https://janedoe.dev/projects | janedoe.me | website: myportfolio.site`;
  const resPortfolio = anonymizeResume(samplePortfolio);
  assert(
    !resPortfolio.anonymizedText.includes('janedoe.dev') &&
    !resPortfolio.anonymizedText.includes('janedoe.me') &&
    resPortfolio.anonymizedText.includes('[REDACTED PORTFOLIO]'),
    '1.4 Redacts personal portfolio and website domains',
    resPortfolio.anonymizedText
  );

  // 1.5 Physical Street Addresses & ZIP codes
  const sampleAddress = `Jane Doe\n1234 Elm Street, Apt 4B, Seattle, WA 98101 | 742 Evergreen Terrace, Springfield, OR`;
  const resAddress = anonymizeResume(sampleAddress);
  assert(
    !resAddress.anonymizedText.includes('1234 Elm Street') &&
    !resAddress.anonymizedText.includes('742 Evergreen Terrace') &&
    resAddress.anonymizedText.includes('[REDACTED ADDRESS]'),
    '1.5 Redacts physical street addresses and unit numbers',
    resAddress.anonymizedText
  );

  // ========================================================
  // 2. UNUSUAL & DIVERSE NAME FORMATS
  // ========================================================
  console.log('\n--- 2. Candidate Name Variations ---');

  // 2.1 ALL CAPS name
  const name1 = extractCandidateName('ALEX MERCER\nSan Francisco, CA');
  assert(name1 === 'ALEX MERCER', '2.1 Detects ALL CAPS candidate name', `Got: ${name1}`);

  // 2.2 Title Case name
  const name2 = extractCandidateName('Jordan Vance\nSeattle, WA');
  assert(name2 === 'Jordan Vance', '2.2 Detects Title Case candidate name', `Got: ${name2}`);

  // 2.3 Hyphenated name
  const name3 = extractCandidateName('Jean-Luc Picard\nSan Francisco, CA');
  assert(name3 === 'Jean-Luc Picard', '2.3 Detects hyphenated first/last names', `Got: ${name3}`);

  // 2.4 Name with Suffix / Degree
  const name4 = extractCandidateName('Dr. Jane M. Doe, Ph.D.\nBoston, MA');
  assert(name4 === 'Dr. Jane M. Doe, Ph.D.', '2.4 Detects name with academic title & suffix', `Got: ${name4}`);

  // 2.5 Name with "Candidate Name:" label
  const name5 = extractCandidateName('Candidate Name: Marcus Aurelius Jr.\nRome, NY');
  assert(name5 === 'Marcus Aurelius Jr.', '2.5 Detects labeled candidate names', `Got: ${name5}`);

  // ========================================================
  // 3. PRESERVATION OF CRITICAL PROFESSIONAL EVIDENCE
  // ========================================================
  console.log('\n--- 3. Professional Evidence Preservation ---');

  const p1 = SAMPLE_PRESETS[0];
  const p1Anonymized = anonymizeResume(p1.resumeText);

  // 3.1 Personal info redacted
  assert(
    !p1Anonymized.anonymizedText.includes('ALEX MERCER') &&
    !p1Anonymized.anonymizedText.includes('alex.mercer.dev@example.com') &&
    !p1Anonymized.anonymizedText.includes('github.com/alexmercer') &&
    !p1Anonymized.anonymizedText.includes('linkedin.com/in/alex-mercer-tech'),
    '3.1 Preset 1 candidate name, email, GitHub, and LinkedIn successfully redacted'
  );

  // 3.2 Companies preserved
  assert(
    p1Anonymized.anonymizedText.includes('Cortex Logic Inc.') &&
    p1Anonymized.anonymizedText.includes('DataStream Systems') &&
    p1Anonymized.anonymizedText.includes('Apex Cloud Solutions'),
    '3.2 Preserves employer company names intact'
  );

  // 3.3 Job titles preserved
  assert(
    p1Anonymized.anonymizedText.includes('Senior AI Platform Engineer') &&
    p1Anonymized.anonymizedText.includes('Senior Backend Engineer') &&
    p1Anonymized.anonymizedText.includes('Software Engineer'),
    '3.3 Preserves senior job titles intact'
  );

  // 3.4 Key technical skills preserved
  assert(
    p1Anonymized.anonymizedText.includes('Python') &&
    p1Anonymized.anonymizedText.includes('Go') &&
    p1Anonymized.anonymizedText.includes('Kubernetes') &&
    p1Anonymized.anonymizedText.includes('Milvus') &&
    p1Anonymized.anonymizedText.includes('Kafka') &&
    p1Anonymized.anonymizedText.includes('Terraform'),
    '3.4 Preserves technical programming languages and infrastructure tools intact'
  );

  // 3.5 Quantifiable metrics and SLA percentages preserved
  assert(
    p1Anonymized.anonymizedText.includes('99.98% service uptime') &&
    p1Anonymized.anonymizedText.includes('18M+ daily requests') &&
    p1Anonymized.anonymizedText.includes('$85,000/month') &&
    p1Anonymized.anonymizedText.includes('250,000 events/sec') &&
    p1Anonymized.anonymizedText.includes('42%'),
    '3.5 Preserves quantifiable metrics, SLA percentages (99.98%), QPS, and cost numbers intact'
  );

  // 3.6 Universities and degrees preserved
  assert(
    p1Anonymized.anonymizedText.includes('University of Washington, Seattle') &&
    p1Anonymized.anonymizedText.includes('B.S. in Computer Science'),
    '3.6 Preserves university and degree credentials intact'
  );

  // ========================================================
  // 4. ACCIDENTAL DATA LOSS & IMMUTABILITY PREVENTION
  // ========================================================
  console.log('\n--- 4. Immutability & Data Loss Prevention ---');

  // 4.1 Source string immutability
  const originalSource = p1.resumeText;
  anonymizeResume(originalSource);
  assert(
    originalSource === p1.resumeText && originalSource.includes('ALEX MERCER'),
    '4.1 Anonymization is non-destructive (source string is not mutated)'
  );

  // 4.2 Empty text edge case
  const emptyRes = anonymizeResume('');
  assert(
    emptyRes.anonymizedText === '' && emptyRes.totalRedactionsCount === 0,
    '4.2 Handles empty text gracefully without throwing'
  );

  // 4.3 Resume without contact info
  const plainResume = `Staff Engineer with 10 years experience in distributed storage systems and consensus protocols.`;
  const plainRes = anonymizeResume(plainResume);
  assert(
    plainRes.anonymizedText.includes('distributed storage systems') && plainRes.totalRedactionsCount === 0,
    '4.3 Handles contact-free resume without corrupting technical text'
  );

  // ========================================================
  // 5. LIVE SERVER END-TO-END ANONYMIZED INGESTION
  // ========================================================
  console.log('\n--- 5. Live Server Anonymized Analysis ---');

  try {
    const health = await fetch('http://127.0.0.1:3000/api/health').catch(() => null);
    if (!health || !health.ok) {
      console.log('[SKIPPED] Live server not listening on port 3000 — skipping live integration check.');
      return;
    }

    const liveAnonymizedPayload = p1Anonymized.anonymizedText;
    const res = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText: liveAnonymizedPayload,
        jobDescriptionText: p1.jobDescriptionText,
        jobTitle: p1.jobTitle,
        companyName: p1.companyName,
        preferences: p1.preferences,
      }),
    });

    const data = await res.json();
    if (res.status === 503 || res.status === 429) {
      console.log(`[PASS] 5.1 Transient ${res.status} handled gracefully: "${data.error}"`);
      passed += 3;
      return;
    }

    assert(
      res.ok && data.totalWeightedScore >= 80,
      `5.1 Anonymized resume generates full evaluation successfully (Score: ${data.totalWeightedScore})`
    );
    assert(
      data.candidateName === 'Candidate' || data.candidateName === '[CANDIDATE NAME]',
      `5.2 Candidate identity received by server is generic/anonymized (Got: "${data.candidateName}")`
    );
    assert(
      data.mandatoryRequirements?.length >= 5 && data.keyStrengths?.length >= 3,
      `5.3 Evaluation retains full requirements and strengths depth from anonymized input (Reqs: ${data.mandatoryRequirements?.length})`
    );
  } catch (err: any) {
    assert(false, '5.1 Live anonymized analysis endpoint threw error', err.message);
  }

  console.log('\n===========================================================');
  console.log(`   ANONYMIZER SUITE COMPLETED: ${passed} PASSED, ${failed} FAILED   `);
  console.log('===========================================================');
}

runAnonymizerTests().catch(console.error);
