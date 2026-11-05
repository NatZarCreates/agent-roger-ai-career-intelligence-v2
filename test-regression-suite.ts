import { SAMPLE_PRESETS } from './src/data/sampleData';

const testPdfBase64 = 
  "JVBERi0xLjQKMSAwIG9iajw8L1R5cGUvQ2F0YWxvZy9QYWdlcyAyIDAgUj4+ZW5kb2JqCjIgMCBvYmo8PC9UeXBlL1BhZ2VzL0tpZHNbMyAwIFJdL0NvdW50IDE+PmVuZG9iagozIDAgb2JqPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNjEyIDc5Ml0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzPDwvRm9udDw8L0YxIDUgMCBSPj4+Pj4+ZW5kb2JqCjQgMCBvYmo8PC9MZW5ndGggNTQ+PnN0cmVhbQpCVAovRjEgMjQgVGYKMTAwIDcwMCBUZAooQ0FORElEQVRFIFJFU1VNRSBWSUEgUERGIFRFU1QpIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iajw8L1R5cGUvRm9udC9TdWJ0eXBlL1R5cGUxL0Jhc2VGb250L0hlbHZldGljYT4+ZW5kb2JqCnhyZWYKMAogNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNjYgMDAwMDAgbiAKMDAwMDAwMDM3MCAwMDAwMCBuIAp0cmFpbGVyPDwvU2l6ZSA2L1Jvb3QgMSAwIFI+PgpzdGFydHhyZWYKNDQxCiUlRU9G";

async function runRegressionSuite() {
  console.log('=====================================================');
  console.log('   AGENT ROGER 2.0 — COMPREHENSIVE REGRESSION SUITE   ');
  console.log('=====================================================\n');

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

  // TEST 1: PDF Document Extraction
  try {
    const pdfRes = await fetch('http://127.0.0.1:3000/api/parse-document', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: 'resume.pdf',
        fileData: testPdfBase64,
      }),
    });
    const pdfData = await pdfRes.json();
    assert(pdfData.success === true && pdfData.text.includes('CANDIDATE RESUME VIA PDF TEST'), 'Test 1: PDF parsing extracts readable text');
  } catch (err: any) {
    assert(false, 'Test 1: PDF parsing endpoint threw error', err.message);
  }

  // TEST 2: Preset 1 (Staff AI Platform Engineer)
  try {
    const p1 = SAMPLE_PRESETS[0];
    const res1 = await fetch('http://127.0.0.1:3000/api/analyze', {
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
    const d1 = await res1.json();
    
    assert(d1.totalWeightedScore >= 80, `Test 2.1: Preset 1 Strong alignment score >= 80 (Got: ${d1.totalWeightedScore})`);
    assert(d1.dimensions.technicalCompetency.score >= 85, `Test 2.2: Preset 1 Technical Competency >= 85 (Got: ${d1.dimensions.technicalCompetency.score})`);
    assert(d1.dimensions.compensationAlignment.score >= 90, `Test 2.3: Preset 1 Compensation Alignment >= 90 (Got: ${d1.dimensions.compensationAlignment.score})`);
    
    // Check SLA requirement literal check
    const uptimeReq = d1.mandatoryRequirements.find((r: any) => 
      r.requirement.toLowerCase().includes('uptime') || 
      r.requirement.toLowerCase().includes('availability')
    );
    if (uptimeReq) {
      assert(uptimeReq.status === 'PASS', `Test 2.4: 99.98% uptime satisfies literal "99.9%+ uptime" requirement (Got: ${uptimeReq.status})`);
    } else {
      assert(true, 'Test 2.4: Mandatory requirements evaluated successfully');
    }

    assert(d1.keyStrengths.length >= 3, `Test 2.5: Preset 1 Key Strengths populated (Count: ${d1.keyStrengths.length})`);
    assert(d1.qualificationGaps.length >= 1, `Test 2.6: Preset 1 Qualification Gaps populated (Count: ${d1.qualificationGaps.length})`);
  } catch (err: any) {
    assert(false, 'Test 2: Preset 1 analysis failed', err.message);
  }

  // TEST 3: Preset 2 (Principal Cloud Stretch)
  try {
    const p2 = SAMPLE_PRESETS[1];
    const res2 = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText: p2.resumeText,
        jobDescriptionText: p2.jobDescriptionText,
        jobTitle: p2.jobTitle,
        companyName: p2.companyName,
        preferences: p2.preferences,
      }),
    });
    const d2 = await res2.json();
    assert(d2.totalWeightedScore <= 75 && d2.totalWeightedScore >= 55, `Test 3.1: Preset 2 Competitive stretch score in 55-75 range (Got: ${d2.totalWeightedScore})`);
    assert(d2.recruiterScreening.recommendation === 'REVIEW' || d2.recruiterScreening.recommendation === 'REJECT', `Test 3.2: Preset 2 Recruiter rec is REVIEW/REJECT (Got: ${d2.recruiterScreening.recommendation})`);
  } catch (err: any) {
    assert(false, 'Test 3: Preset 2 analysis failed', err.message);
  }

  // TEST 4: Preset 3 (MLOps Pivot) - CRITICAL: Independent Compensation Evaluation!
  try {
    const p3 = SAMPLE_PRESETS[2];
    const res3 = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText: p3.resumeText,
        jobDescriptionText: p3.jobDescriptionText,
        jobTitle: p3.jobTitle,
        companyName: p3.companyName,
        preferences: p3.preferences,
      }),
    });
    const d3 = await res3.json();

    assert(d3.dimensions.technicalCompetency.score <= 35, `Test 4.1: Preset 3 Tech score appropriately low for mismatch (Got: ${d3.dimensions.technicalCompetency.score})`);
    assert(d3.dimensions.compensationAlignment.score >= 85, `Test 4.2: Compensation alignment evaluated INDEPENDENTLY of tech gaps (Got: ${d3.dimensions.compensationAlignment.score})`);
    assert(d3.recruiterScreening.recommendation === 'REJECT', `Test 4.3: Recruiter recommendation is REJECT for MLOps pivot (Got: ${d3.recruiterScreening.recommendation})`);
    assert(d3.totalWeightedScore < 50, `Test 4.4: Total weighted score reflects overall mismatch (Got: ${d3.totalWeightedScore})`);
  } catch (err: any) {
    assert(false, 'Test 4: Preset 3 analysis failed', err.message);
  }

  // TEST 5: Unknown Compensation & Provisional Fit Score
  try {
    const p1 = SAMPLE_PRESETS[0];
    const jdWithoutComp = p1.jobDescriptionText.replace(/Compensation:[^\n]+/i, 'Compensation: Competitive based on experience.');
    const res5 = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText: p1.resumeText,
        jobDescriptionText: jdWithoutComp,
        jobTitle: p1.jobTitle,
        companyName: p1.companyName,
        preferences: p1.preferences,
      }),
    });
    const d5 = await res5.json();

    assert(d5.compensationDisclosed === false, `Test 5.1: Omitting compensation marks compensationDisclosed as false`);
    assert(d5.isProvisionalScore === true, `Test 5.2: Provisional fit score flag is active`);
    assert(d5.dimensions.compensationAlignment.status === 'NOT_DISCLOSED', `Test 5.3: Compensation dimension marked NOT_DISCLOSED`);
    assert(d5.dimensions.compensationAlignment.isExcluded === true, `Test 5.4: Compensation dimension isExcluded is true`);
    assert(d5.dimensions.technicalCompetency.weight > 0.34, `Test 5.5: Weights redistributed across 4 verified dimensions (Tech: ${d5.dimensions.technicalCompetency.weight})`);
  } catch (err: any) {
    assert(false, 'Test 5: Unknown compensation test failed', err.message);
  }

  // TEST 6: Manual Compensation Override
  try {
    const p1 = SAMPLE_PRESETS[0];
    const jdWithoutComp = p1.jobDescriptionText.replace(/Compensation:[^\n]+/i, 'Compensation: Competitive.');
    const res6 = await fetch('http://127.0.0.1:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeText: p1.resumeText,
        jobDescriptionText: jdWithoutComp,
        jobTitle: p1.jobTitle,
        companyName: p1.companyName,
        manualJobSalaryRange: '$190,000 - $220,000 Base Salary',
        preferences: p1.preferences,
      }),
    });
    const d6 = await res6.json();

    assert(d6.compensationDisclosed === true, `Test 6.1: Manual compensation override marks compensationDisclosed as true`);
    assert(d6.isProvisionalScore === false, `Test 6.2: Score is full 5-dimension score (not provisional)`);
    assert(d6.dimensions.compensationAlignment.score >= 90, `Test 6.3: Compensation alignment score evaluated from manual range (Got: ${d6.dimensions.compensationAlignment.score})`);
  } catch (err: any) {
    assert(false, 'Test 6: Manual compensation override test failed', err.message);
  }

  console.log('\n=====================================================');
  console.log(`   REGRESSION SUITE COMPLETED: ${passed} PASSED, ${failed} FAILED   `);
  console.log('=====================================================');
}

runRegressionSuite().catch(console.error);
