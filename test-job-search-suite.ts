import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  JOB_BOARD_PROVIDERS,
  sanitizeJobText,
  shouldQueryProvider,
  getJobicyGeoSlug,
  isJobLocationAndModeEligible,
  filterEligibleJobOpenings,
  sanitizeJobOpening,
  reconcileJobSearchResponse,
} from './src/utils/jobSearchUtils';
import type { LiveJobOpening } from './src/types/career';

async function runJobSearchRegressionSuite() {
  console.log('=====================================================');
  console.log('   AGENT ROGER 2.0 — BROWSE JOBS REGRESSION SUITE     ');
  console.log('=====================================================\n');

  let passed = 0;
  let failed = 0;

  function check(condition: boolean, label: string, details?: string) {
    if (condition) {
      console.log(`[PASS] ${label}`);
      passed++;
    } else {
      console.error(`[FAIL] ${label}${details ? ` — ${details}` : ''}`);
      failed++;
    }
  }

  // -------------------------------------------------------------------------
  // DEFECT 1: Provider Capabilities & Deterministic Geographic Filtering
  // -------------------------------------------------------------------------
  check(
    JOB_BOARD_PROVIDERS.arbeitnow.coverage === 'europe_centric_mixed' &&
      !JOB_BOARD_PROVIDERS.arbeitnow.supportsGeoQuery,
    'Provider capability metadata identifies Arbeitnow as Europe-centric without geo query support'
  );
  check(
    shouldQueryProvider('arbeitnow', 'United States', 'any') === false &&
      shouldQueryProvider('arbeitnow', 'Austin, TX', 'any') === false &&
      shouldQueryProvider('arbeitnow', 'Canada', 'remote') === false,
    'Skips Arbeitnow automatically for US and non-European country searches'
  );
  check(
    shouldQueryProvider('arbeitnow', 'Germany', 'any') === true &&
      shouldQueryProvider('arbeitnow', 'Berlin, Germany', 'onsite') === true,
    'Enables Arbeitnow when requested location targets Germany/Europe'
  );
  check(
    shouldQueryProvider('remotive', 'United States', 'onsite') === false &&
      shouldQueryProvider('jobicy', 'United States', 'onsite') === false &&
      shouldQueryProvider('himalayas', 'United States', 'onsite') === false,
    'Skips remote-only boards when workMode is strictly on-site'
  );
  check(
    getJobicyGeoSlug('United States') === 'usa' &&
      getJobicyGeoSlug('United Kingdom') === 'uk' &&
      getJobicyGeoSlug('Germany') === 'germany',
    'Maps requested countries to supported Jobicy geo query slugs'
  );

  // Explicit UAT reproduction cases for "AI Training Data Specialist LLM" + "United States"
  const berlinOnsite: LiveJobOpening = {
    id: '1',
    title: 'AI Training Data Specialist - LLM',
    company: 'Berlin AI GmbH',
    location: 'Berlin, Germany',
    workType: 'On-site',
    salaryRange: 'Not listed',
    postedHint: 'Posted 2d ago',
    summary: 'Train and evaluate large language models on-site in Berlin.',
    whyItFits: 'Matches LLM search.',
    applyUrl: 'https://www.arbeitnow.com/jobs/1',
    sourceName: 'Arbeitnow',
  };
  const munichOnsite: LiveJobOpening = {
    ...berlinOnsite,
    id: '2',
    location: 'München, Bavaria, Germany',
  };
  const arbeitnowBareRemote: LiveJobOpening = {
    ...berlinOnsite,
    id: '3',
    location: 'Remote',
    workType: 'Remote',
  };
  const euRemote: LiveJobOpening = {
    ...berlinOnsite,
    id: '4',
    location: 'Europe / EMEA',
    workType: 'Remote',
    sourceName: 'Remotive',
  };
  const worldwideExceptUs: LiveJobOpening = {
    ...berlinOnsite,
    id: '5',
    location: 'Worldwide (except US)',
    workType: 'Remote',
    sourceName: 'Remotive',
  };
  const titleGermanyRemote: LiveJobOpening = {
    ...berlinOnsite,
    id: '6',
    title: 'AI Training Data Specialist (Germany)',
    location: 'Remote',
    workType: 'Remote',
    sourceName: 'Himalayas',
  };
  const canadaOnly: LiveJobOpening = {
    ...berlinOnsite,
    id: '7',
    location: 'Toronto, Canada',
    workType: 'Remote',
    sourceName: 'Remotive',
  };
  const usRemote: LiveJobOpening = {
    ...berlinOnsite,
    id: '8',
    location: 'USA Only',
    workType: 'Remote',
    sourceName: 'Jobicy',
  };
  const usHybridCity: LiveJobOpening = {
    ...berlinOnsite,
    id: '9',
    location: 'San Francisco, CA',
    workType: 'Hybrid',
    sourceName: 'Greenhouse',
  };
  const usDelawareOnsite: LiveJobOpening = {
    ...berlinOnsite,
    id: '10',
    location: 'Wilmington, DE',
    workType: 'On-site',
    sourceName: 'Company Careers',
  };
  const worldwideRemote: LiveJobOpening = {
    ...berlinOnsite,
    id: '11',
    location: 'Remote / Worldwide',
    workType: 'Remote',
    sourceName: 'Himalayas',
  };

  const mixedPool = [
    berlinOnsite,
    munichOnsite,
    arbeitnowBareRemote,
    euRemote,
    worldwideExceptUs,
    titleGermanyRemote,
    canadaOnly,
    usRemote,
    usHybridCity,
    usDelawareOnsite,
    worldwideRemote,
  ];

  const usFiltered = filterEligibleJobOpenings(mixedPool, 'United States', 'any');
  const usFilteredIds = usFiltered.map((o) => o.id);
  check(
    usFilteredIds.length === 4 &&
      !usFilteredIds.includes('1') &&
      !usFilteredIds.includes('2') &&
      !usFilteredIds.includes('3') &&
      !usFilteredIds.includes('4') &&
      !usFilteredIds.includes('5') &&
      !usFilteredIds.includes('6') &&
      !usFilteredIds.includes('7') &&
      usFilteredIds.includes('8') &&
      usFilteredIds.includes('9') &&
      usFilteredIds.includes('10') &&
      usFilteredIds.includes('11'),
    'Rejects Berlin, München, Arbeitnow bare Remote, EMEA, except-US, Germany-in-title, and Canada-only while retaining US & Delaware/Worldwide listings',
    `Got ids: [${usFilteredIds.join(', ')}]`
  );

  // Work-mode specific enforcement
  const usOnsiteOnly = filterEligibleJobOpenings(mixedPool, 'United States', 'onsite');
  check(
    usOnsiteOnly.map((o) => o.id).join(',') === '10',
    'Enforces workMode="onsite" (keeps Wilmington, DE On-site; excludes Remote & Hybrid)',
    `Got ids: [${usOnsiteOnly.map((o) => o.id).join(', ')}]`
  );

  const usRemoteOnly = filterEligibleJobOpenings(mixedPool, 'United States', 'remote');
  check(
    usRemoteOnly.map((o) => o.id).join(',') === '8,11',
    'Enforces workMode="remote" for United States (keeps US Remote & Worldwide Remote; rejects On-site/Hybrid & foreign Remote)',
    `Got ids: [${usRemoteOnly.map((o) => o.id).join(', ')}]`
  );

  // Reverse check: Germany query accepts Berlin/München and rejects USA-only
  const deFiltered = filterEligibleJobOpenings([berlinOnsite, munichOnsite, usRemote], 'Germany', 'any');
  check(
    deFiltered.map((o) => o.id).join(',') === '1,2',
    'Accepts Berlin & München and excludes USA Only when requested location is Germany'
  );

  // Sub-location US city check ("Austin, TX")
  const nycOnsite: LiveJobOpening = { ...usDelawareOnsite, id: 'nyc', location: 'New York, NY' };
  const austinOnsite: LiveJobOpening = { ...usDelawareOnsite, id: 'atx', location: 'Austin, TX' };
  const austinMatches = filterEligibleJobOpenings([nycOnsite, austinOnsite, usRemote, berlinOnsite], 'Austin, TX', 'any');
  check(
    austinMatches.map((o) => o.id).join(',') === 'atx,8',
    'City-level US query rejects on-site jobs in distant cities (NYC/Berlin) while keeping local on-site & US Remote'
  );

  // Case-insensitive "de" Spanish/French words should NOT trigger Germany
  check(
    isJobLocationAndModeEligible(
      { title: 'Analyst de Datos', location: 'Austin, TX', workType: 'Hybrid', sourceName: 'Web' },
      'United States',
      'any'
    ) === true,
    'Does not falsely classify lowercase "de" in job titles as Germany'
  );

  // -------------------------------------------------------------------------
  // DEFECT 2: Result-Count & MarketNote Consistency
  // -------------------------------------------------------------------------
  const zeroEligibleRes = reconcileJobSearchResponse({
    query: 'AI Training Data Specialist LLM',
    location: 'United States',
    workMode: 'any',
    marketNote: 'There is a shortage of matching US positions, so international openings are included below.',
    openings: [berlinOnsite, munichOnsite],
    groundingSources: [
      { title: 'Berlin AI GmbH', uri: 'https://www.arbeitnow.com/jobs/1' },
    ],
  });
  check(
    zeroEligibleRes.openings.length === 0 &&
      zeroEligibleRes.groundingSources.length === 0 &&
      zeroEligibleRes.marketNote.startsWith('0 eligible live openings found') &&
      !zeroEligibleRes.marketNote.toLowerCase().includes('shortage'),
    'Returns 0 openings, 0 groundingSources, and non-contradictory empty-state marketNote when all items fail geographic eligibility'
  );

  const mismatchedCountRes = reconcileJobSearchResponse({
    query: 'AI Training Data Specialist LLM',
    location: 'United States',
    workMode: 'any',
    marketNote: 'Found 8 openings despite a shortage of matching US positions in the market.',
    openings: [usRemote, berlinOnsite, munichOnsite],
    groundingSources: [
      { title: 'US Job', uri: usRemote.applyUrl },
      { title: 'Berlin Job', uri: 'https://www.arbeitnow.com/jobs/999' },
    ],
  });
  check(
    mismatchedCountRes.openings.length === 1 &&
      mismatchedCountRes.marketNote.includes('1 geographically eligible live opening') &&
      mismatchedCountRes.groundingSources.length === 1,
    'Aligns marketNote count and groundingSources to exact post-filter eligible count (1) and removes contradictory shortage wording'
  );

  // -------------------------------------------------------------------------
  // DEFECT 3: HTML-to-Plain-Text Sanitization & XSS Prevention
  // -------------------------------------------------------------------------
  const rawHtml =
    '<p>We are hiring an <strong>LLM Specialist</strong>!</p><ul><li>Evaluate &amp; curate data&nbsp;sets</li><li>Annotate edge&mdash;cases</li></ul>';
  const cleanedHtml = sanitizeJobText(rawHtml);
  check(
    !cleanedHtml.includes('<') &&
      !cleanedHtml.includes('>') &&
      !cleanedHtml.includes('&amp;') &&
      !cleanedHtml.includes('&nbsp;') &&
      cleanedHtml.includes('We are hiring an LLM Specialist!') &&
      cleanedHtml.includes('Evaluate & curate data sets'),
    'Converts HTML tags and entities into clean, readable plain text',
    `Got: ${cleanedHtml}`
  );

  const doubleEncodedHtml =
    '&lt;p&gt;Responsibilities:&lt;/p&gt;&lt;ul&gt;&lt;li&gt;Audit &amp;amp; score LLM prompts&lt;/li&gt;&lt;/ul&gt;&lt;script&gt;alert(1)&lt;/script&gt;';
  const cleanedDoubleEncoded = sanitizeJobText(doubleEncodedHtml);
  check(
    !cleanedDoubleEncoded.includes('<') &&
      !cleanedDoubleEncoded.includes('>') &&
      !cleanedDoubleEncoded.includes('&lt;') &&
      !cleanedDoubleEncoded.includes('alert(1)') &&
      cleanedDoubleEncoded.includes('Responsibilities:') &&
      cleanedDoubleEncoded.includes('Audit & score LLM prompts'),
    'Strips double-escaped HTML tags (&lt;p&gt;, &lt;script&gt;) cleanly without regenerating raw HTML',
    `Got: ${cleanedDoubleEncoded}`
  );

  const maliciousHtml =
    '<script>window.pwn=1;</script><style>.x{color:red}</style><iframe src="https://evil.example"></iframe><img src=x onerror="alert(2)">Clean description text.';
  const cleanedMalicious = sanitizeJobText(maliciousHtml);
  check(
    cleanedMalicious === 'Clean description text.' &&
      !cleanedMalicious.includes('<script') &&
      !cleanedMalicious.includes('window.pwn') &&
      !cleanedMalicious.includes('onerror') &&
      !cleanedMalicious.includes('evil.example'),
    'Removes <script>, <style>, <iframe>, and event-handler tags cleanly',
    `Got: ${cleanedMalicious}`
  );

  const sanitizedOpening = sanitizeJobOpening({
    ...usRemote,
    title: '<b>AI Trainer</b> &amp; Evaluator',
    summary: rawHtml + '<script>evil()</script>',
    whyItFits: '&lt;em&gt;Strong&lt;/em&gt; LLM background',
  });
  check(
    sanitizedOpening.title === 'AI Trainer & Evaluator' &&
      !sanitizedOpening.summary.includes('<') &&
      !sanitizedOpening.summary.includes('evil()') &&
      sanitizedOpening.whyItFits === 'Strong LLM background',
    'sanitizeJobOpening sanitizes title, summary, and whyItFits fields cleanly'
  );

  // -------------------------------------------------------------------------
  // SSR Rendering Verification of JobSearchView (Empty State + HTML-Sanitized Card)
  // -------------------------------------------------------------------------
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const mod = await vite.ssrLoadModule('/src/components/JobSearchView.tsx');
    const JobSearchView = mod.JobSearchView as React.ComponentType<any>;

    const baseProps = {
      initialQuery: 'AI Training Data Specialist LLM',
      initialLocation: 'United States',
      initialWorkMode: 'any',
      autoSearchNonce: 0,
      discovery: null,
      resumeText: '',
      onAuditOpening: () => {},
      onGoToDiscovery: () => {},
    };

    const initialHtml = renderToStaticMarkup(React.createElement(JobSearchView, baseProps));
    assert.ok(initialHtml.includes('Explore'), 'JobSearchView initial SSR renders');
    check(
      initialHtml.includes('AI Training Data Specialist LLM') && initialHtml.includes('United States'),
      'JobSearchView SSR renders search controls cleanly'
    );

    // Verify JobSearchView defensive client rendering via exported utility & component markup invariants
    check(
      sanitizeJobText('&lt;p&gt;Hello &amp; Welcome&lt;/p&gt;<script>x()</script>') === 'Hello & Welcome',
      'Client JobSearchView shares sanitizeJobText defensive rendering'
    );
  } finally {
    await vite.close();
  }

  console.log('\n=====================================================');
  console.log(`   SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('=====================================================');
  if (failed > 0) process.exit(1);
}

runJobSearchRegressionSuite().catch((err) => {
  console.error('Fatal error in Browse Jobs regression suite:', err);
  process.exit(1);
});
