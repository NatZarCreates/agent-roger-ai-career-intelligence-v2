import { ResumeDiagnosticDetail } from '../types/career';

export interface DeterministicDiagnosticScores {
  clarityScore: number;
  atsReadinessScore: number;
  impactScore: number;
  details: ResumeDiagnosticDetail;
}

const STRONG_ACTION_VERBS = new Set([
  'accelerated', 'achieved', 'administered', 'analyzed', 'architected', 'assessed',
  'audited', 'automated', 'benchmarked', 'built', 'cataloged', 'championed',
  'collaborated', 'consolidated', 'coordinated', 'created', 'curated', 'decreased',
  'defined', 'delivered', 'deployed', 'designed', 'developed', 'diagnosed',
  'directed', 'documented', 'drove', 'engineered', 'enhanced', 'established',
  'evaluated', 'executed', 'expanded', 'facilitated', 'formulated', 'founded',
  'generated', 'guided', 'identified', 'implemented', 'improved', 'increased',
  'initiated', 'innovated', 'integrated', 'launched', 'led', 'maintained',
  'managed', 'mentored', 'migrated', 'modeled', 'modernized', 'monitored',
  'negotiated', 'operated', 'optimized', 'orchestrated', 'organized', 'oversaw',
  'partnered', 'pioneered', 'planned', 'prepared', 'presented', 'prioritized',
  'produced', 'programmed', 'prototyped', 'published', 'quantified', 'rearchitected',
  'reduced', 'refined', 'remediated', 'resolved', 'revamped', 'reviewed',
  'scaled', 'scheduled', 'secured', 'shipped', 'simplified', 'solved',
  'spearheaded', 'standardized', 'streamlined', 'strengthened', 'structured',
  'supervised', 'supported', 'tested', 'trained', 'transformed', 'translated',
  'troubleshot', 'unified', 'upgraded', 'validated', 'verified', 'wrote',
]);

const PASSIVE_PHRASES = [
  'responsible for',
  'duties included',
  'duties include',
  'tasks included',
  'worked on',
  'helped with',
  'assisted with',
  'was tasked with',
  'handled various',
];

const STANDARD_SECTIONS: { key: string; regex: RegExp }[] = [
  { key: 'summary', regex: /\b(professional\s+summary|executive\s+summary|summary|profile|objective|about\s+me)\b/i },
  { key: 'skills', regex: /\b(technical\s+skills|skills|core\s+competencies|competencies|tools|technologies|tech\s+stack)\b/i },
  { key: 'experience', regex: /\b(professional\s+experience|work\s+experience|experience|employment\s+history|career\s+history|experience\s*&\s*projects)\b/i },
  { key: 'education', regex: /\b(education|academic\s+background|degrees|coursework)\b/i },
  { key: 'certifications', regex: /\b(certifications|licenses|awards|credentials|honors)\b/i },
  { key: 'projects', regex: /\b(projects|key\s+projects|portfolio)\b/i },
];

function extractBulletSegments(rawText: string): string[] {
  // Handle both multiline bullets (•, -, *) and condensed inline bullet separators (" * ")
  const normalized = rawText.replace(/\r\n/g, '\n');
  const segments: string[] = [];

  const lines = normalized.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Split condensed inline bullet separators if present (e.g. " * Evaluated ... * Applied ...")
    if (/\s\*\s+/.test(trimmed) || trimmed.startsWith('* ')) {
      const inlineParts = trimmed.split(/\s*(?:^|\s)\*\s+/).map((p) => p.trim()).filter(Boolean);
      for (const part of inlineParts) {
        if (part.split(/\s+/).length >= 4 && !/^(HEADLINE|SUMMARY|SKILLS|EXPERIENCE|EDUCATION)\b/i.test(part)) {
          segments.push(part);
        }
      }
      continue;
    }

    if (/^[•\-–▪‣]\s+/.test(trimmed)) {
      segments.push(trimmed.replace(/^[•\-–▪‣]\s+/, '').trim());
    }
  }

  // Fallback: if no bullet markers exist, split into sentence-like accomplishments
  if (segments.length === 0) {
    return normalized
      .split(/[.!?]\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length >= 6);
  }

  return segments;
}

export function computeDeterministicResumeDiagnostics(
  rawResumeText: string,
  targetRole: string = ''
): DeterministicDiagnosticScores {
  const cleanText = rawResumeText.replace(/\r\n/g, '\n').trim();
  const singleSpaced = cleanText.replace(/\s+/g, ' ').trim();
  const words = singleSpaced ? singleSpaced.split(/\s+/) : [];
  const wordCount = words.length;
  const nonEmptyLines = cleanText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Detect sections (works for both formatted resumes and condensed text)
  const detectedSections = new Set<string>();
  for (const sec of STANDARD_SECTIONS) {
    if (sec.regex.test(cleanText)) {
      detectedSections.add(sec.key);
    }
  }

  // Detect condensed single-blob anti-patterns ("--- SECTION:", inline " * ")
  const hasCondensedSeparators = /\s---\s+[A-Z]/.test(cleanText) || /\s\*\s+[A-Z]/.test(cleanText);
  const bullets = extractBulletSegments(cleanText);

  // Detect contact info OR privacy-anonymized contact placeholders
  const hasRealEmail = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(cleanText);
  const hasRedactedEmail = /\[(?:email|redacted_email|email\s*address|contact)\]/i.test(cleanText);
  const hasRealPhone = /(?:\+?\d[\d\s().-]{7,}\d)/.test(cleanText);
  const hasRedactedPhone = /\[(?:phone|redacted_phone|phone\s*number)\]/i.test(cleanText);
  const hasProfileLink = /(linkedin\.com|github\.com|portfolio)/i.test(cleanText) || /\[(?:linkedin(?:\s+url)?|portfolio|redacted_url|github)\]/i.test(cleanText);
  const hasCandidateAnonLabel = /\b(candidate\s*[a-z0-9]?|\[name\]|\[candidate\s*name\]|\[redacted\])\b/i.test(cleanText);
  const anonymizedHeaderRecognized = hasRedactedEmail || hasRedactedPhone || hasCandidateAnonLabel || /\[linkedin/i.test(cleanText);

  // Dates & timeline parseability
  const dateMatches =
    cleanText.match(
      /\b(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4}|(?:19|20)\d{2}\s*[–—-]\s*(?:present|current|(?:19|20)\d{2})|(?:0?[1-9]|1[0-2])\/(?:19|20)?\d{2})\b/gi
    ) || [];

  // =========================================================================
  // 1. CLARITY SCORE (readability, structure, conciseness)
  // =========================================================================
  let clarity = 36;

  // Section coverage (+20 max)
  clarity += Math.min(20, detectedSections.size * 5);

  // Structured bullet usage (+16 max)
  if (bullets.length >= 6) clarity += 16;
  else if (bullets.length >= 3) clarity += 11;
  else if (bullets.length >= 1) clarity += 6;

  // Word count balance (+14 max)
  if (wordCount >= 220 && wordCount <= 950) clarity += 14;
  else if (wordCount >= 140 && wordCount <= 1250) clarity += 10;
  else if (wordCount >= 60) clarity += 5;

  // Bullet / sentence conciseness (+10 max)
  const avgWordsPerSegment =
    bullets.length > 0
      ? bullets.reduce((sum, b) => sum + b.split(/\s+/).length, 0) / bullets.length
      : 28;
  if (avgWordsPerSegment >= 9 && avgWordsPerSegment <= 28) clarity += 10;
  else if (avgWordsPerSegment <= 38) clarity += 6;
  else clarity += 2;

  // Line-break scannability vs wall of text (+6 or -6)
  if (nonEmptyLines.length >= 12 && !hasCondensedSeparators) {
    clarity += 6;
  } else if (hasCondensedSeparators || nonEmptyLines.length <= 4) {
    clarity -= 6;
  }

  const clarityScore = Math.min(98, Math.max(25, Math.round(clarity)));

  // =========================================================================
  // 2. ATS READINESS SCORE (sections, contact/anonymized parity, dates, keywords)
  // =========================================================================
  let ats = 32;

  // Standard ATS headings (+24 max: 6 pts per core section up to 4)
  const coreSectionsCount = ['summary', 'skills', 'experience', 'education'].filter((s) =>
    detectedSections.has(s)
  ).length;
  ats += coreSectionsCount * 6;
  if (detectedSections.has('certifications') || detectedSections.has('projects')) ats += 4;

  // Header & contact completeness (+12 max) — redacted placeholders receive equal credit
  if (hasRealEmail || hasRedactedEmail) ats += 4;
  if (hasRealPhone || hasRedactedPhone) ats += 4;
  if (hasProfileLink || hasCandidateAnonLabel || nonEmptyLines[0]?.includes('|')) ats += 4;

  // Parseable date timeline (+10 max)
  if (dateMatches.length >= 2) ats += 10;
  else if (dateMatches.length === 1) ats += 6;

  // Keyword / technical & domain term richness (+14 max)
  const technicalTerms = new Set(
    (
      cleanText.match(
        /\b(?:python|sql|r|excel|power\s*query|tableau|power\s*bi|aws|gcp|azure|kubernetes|docker|react|typescript|javascript|java|go|llm|ai|ml|machine\s*learning|nlp|asr|elo|iso|soc\s*2|hipaa|gdpr|qa|api|ci\/cd|git|agile|scrum|jira|salesforce|figma|analytics|evaluation|validation|annotation|rubrics?|compliance|governance)\b/gi
      ) || []
    ).map((t) => t.toLowerCase())
  );
  if (technicalTerms.size >= 10) ats += 14;
  else if (technicalTerms.size >= 6) ats += 11;
  else if (technicalTerms.size >= 3) ats += 7;
  else if (wordCount >= 120) ats += 4;

  // Target role keyword alignment bonus (+4 max if provided)
  if (targetRole.trim().length >= 3) {
    const roleWords = targetRole
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2);
    const matchedRoleWords = roleWords.filter((w) => singleSpaced.toLowerCase().includes(w));
    if (roleWords.length > 0) {
      ats += Math.round((matchedRoleWords.length / roleWords.length) * 4);
    }
  }

  // Condensed formatting check (mild transparent penalty only if separators are inline)
  if (hasCondensedSeparators) {
    ats -= 5;
  } else if (nonEmptyLines.length >= 12) {
    ats += 4;
  }

  const atsReadinessScore = Math.min(98, Math.max(25, Math.round(ats)));

  // =========================================================================
  // 3. IMPACT FRAMING SCORE (action verbs, real metrics, scope/quality deliverables)
  // =========================================================================
  let impact = 32;

  // Action-verb starts across bullets (+22 max)
  let actionStartCount = 0;
  let strongVerbAnywhereCount = 0;
  let passiveCount = 0;

  for (const b of bullets) {
    const cleanedBullet = b.replace(/^[^a-zA-Z]+/, '').toLowerCase();
    const firstWord = cleanedBullet.split(/\s+/)[0] || '';
    if (STRONG_ACTION_VERBS.has(firstWord)) {
      actionStartCount += 1;
    }
    const bulletWords = cleanedBullet.split(/\s+/);
    if (bulletWords.some((w) => STRONG_ACTION_VERBS.has(w))) {
      strongVerbAnywhereCount += 1;
    }
    if (PASSIVE_PHRASES.some((p) => cleanedBullet.includes(p))) {
      passiveCount += 1;
    }
  }

  const bulletBase = Math.max(1, bullets.length);
  const actionRatio = actionStartCount / bulletBase;
  const anyVerbRatio = strongVerbAnywhereCount / bulletBase;
  impact += Math.round(actionRatio * 16 + anyVerbRatio * 6);

  // Real numeric metrics (excluding [X%] placeholders) (+22 max)
  const textWithoutPlaceholders = cleanText.replace(/\[[^\]]*\]/g, ' ');
  const realMetricMatches =
    textWithoutPlaceholders.match(
      /(?:\$\s*\d[\d,]*(?:\.\d+)?[kmb]?|\b\d+(?:\.\d+)?\s*%|\b\d{1,3}(?:,\d{3})+|\b\d+\+|\b\d+(?:\.\d+)?x\b|\b\d+\s+(?:projects?|models?|engineers?|team|staff|hires?|clients?|customers?|users?|datasets?|evaluators?|languages?|years?|weeks?|days?|hours?)\b)/gi
    ) || [];

  // Scope & quality outcome indicators (rubrics, SLA, accuracy, inter-annotator, compliance, cost, latency, quality) (+14 max)
  const outcomeTerms = new Set(
    (
      cleanText.match(
        /\b(?:accuracy|precision|consistency|reliability|efficiency|quality|throughput|latency|uptime|sla|revenue|cost|growth|satisfaction|retention|safety|alignment|compliance|failure\s+modes?|taxonom(?:y|ies)|rubrics?|benchmark(?:ing|ed)?|inter-annotator|hallucinations?|pipeline|production)\b/gi
      ) || []
    ).map((t) => t.toLowerCase())
  );

  // Score real metrics fairly
  if (realMetricMatches.length >= 6) impact += 22;
  else if (realMetricMatches.length >= 3) impact += 17;
  else if (realMetricMatches.length >= 1) impact += 12;
  else impact += 4;

  // Score qualitative outcome & scope depth
  if (outcomeTerms.size >= 6) impact += 14;
  else if (outcomeTerms.size >= 3) impact += 10;
  else if (outcomeTerms.size >= 1) impact += 6;

  // Check for placeholder count (e.g. [X%]): do not crash score to 46, just cap metric headroom cleanly
  const placeholderMetrics = (cleanText.match(/\[[^\]]*(?:x%|x\+|optional|%)[^\]]*\]/gi) || []).length;

  // Penalize passive job-duty phrasing
  impact -= Math.min(12, passiveCount * 4);

  const impactScore = Math.min(98, Math.max(25, Math.round(impact)));

  // Transparent 1-line explanations
  const clarityNote = hasCondensedSeparators
    ? 'Strong content, though condensed line separators reduce visual scannability.'
    : bullets.length >= 5 && coreSectionsCount >= 3
    ? `Clear ${detectedSections.size}-section layout with ${bullets.length} structured bullet points.`
    : `Recognized ${detectedSections.size} sections and ${wordCount} words; cleaner section breaks and bullets will sharpen readability.`;

  const atsNote = anonymizedHeaderRecognized
    ? `${coreSectionsCount}/4 core ATS sections found; privacy-redacted contact placeholders were accepted without penalty.`
    : `${coreSectionsCount}/4 core ATS sections found with ${technicalTerms.size} recognized domain/tool keywords.`;

  const impactNote =
    realMetricMatches.length >= 3
      ? `${actionStartCount}/${bulletBase} bullets open with action verbs backed by ${realMetricMatches.length} concrete metrics.`
      : placeholderMetrics > 0
      ? `${actionStartCount}/${bulletBase} action-verb bullets with strong scope; replacing ${placeholderMetrics} placeholder(s) with real numbers will raise this score.`
      : `${actionStartCount}/${bulletBase} action-verb bullets and ${outcomeTerms.size} outcome indicators; adding %, $, or volume numbers will boost impact.`;

  return {
    clarityScore,
    atsReadinessScore,
    impactScore,
    details: {
      clarityNote,
      atsNote,
      impactNote,
      anonymizedHeaderRecognized,
    },
  };
}
