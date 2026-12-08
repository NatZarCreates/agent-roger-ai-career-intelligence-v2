import {
  CandidateSkillItem,
  CareerDiscoveryProfile,
  CareerPathComparison,
  SkillGapRecommendation,
  TopMatchedJob,
  TransferableStrength,
} from '../../types/career';

export type SkillSourceContext =
  | 'professional'
  | 'academic'
  | 'project'
  | 'transferable'
  | 'unspecified';

export interface SkillEvidenceClassification {
  sourceContext: SkillSourceContext;
  sourceLabel: string;
  proficiencyNote: string;
  isAcademicOrFamiliar: boolean;
  isTransferableAligned: boolean;
}

export interface EnrichedSkillItem {
  id: string;
  skill: CandidateSkillItem;
  classification: SkillEvidenceClassification;
  matchedRoles: TopMatchedJob[];
}

export interface EnrichedGrowthOpportunity {
  gap: SkillGapRecommendation;
  relatedRoles: TopMatchedJob[];
  relatedPaths: CareerPathComparison[];
}

export interface SkillToCareerAlignmentRow {
  path: CareerPathComparison;
  directSkills: CandidateSkillItem[];
  additionalMatchedRoleSkills: string[];
  transferableStrengths: TransferableStrength[];
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'or',
  'the',
  'for',
  'of',
  'in',
  'to',
  'with',
  'at',
  'by',
  'on',
  'as',
  'is',
  'be',
  'it',
  'from',
  'using',
  'experience',
  'skills',
  'skill',
  'knowledge',
  'general',
  'management',
  'engineering',
  'development',
  'services',
]);

const TOKEN_CHAR_CLASS = 'a-z0-9+#.';

function safeArray<T>(value: T[] | null | undefined): T[] {
  return Array.isArray(value) ? value : [];
}

function safeString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tokenize(text: unknown): string[] {
  return safeString(text)
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((w) => w.length >= 1 && !STOP_WORDS.has(w));
}

function matchesWholeSkillPhrase(needleRaw: unknown, haystackRaw: unknown): boolean {
  const needle = safeString(needleRaw).trim().toLowerCase();
  const hay = safeString(haystackRaw).trim().toLowerCase();
  if (!needle || !hay) return false;
  if (needle === hay) return true;

  const pattern = new RegExp(
    `(?:^|[^${TOKEN_CHAR_CLASS}])${escapeRegex(needle)}(?=$|[^${TOKEN_CHAR_CLASS}])`,
    'i'
  );
  return pattern.test(hay);
}

function textMatchesField(fieldA: unknown, fieldB: unknown): boolean {
  const a = safeString(fieldA).trim().toLowerCase();
  const b = safeString(fieldB).trim().toLowerCase();
  if (!a || !b) return false;
  if (matchesWholeSkillPhrase(a, b) || matchesWholeSkillPhrase(b, a)) return true;

  const tokensA = tokenize(a).filter((w) => w.length >= 2);
  const tokensB = new Set(tokenize(b).filter((w) => w.length >= 2));
  return tokensA.some((t) => tokensB.has(t));
}

export function skillMatchesText(skillName: unknown, haystackText: unknown): boolean {
  const needle = safeString(skillName).trim().toLowerCase();
  const hay = safeString(haystackText).trim().toLowerCase();
  if (!needle || !hay) return false;

  if (matchesWholeSkillPhrase(needle, hay)) return true;

  const needleTokens = tokenize(needle).filter((w) => w.length >= 2);
  if (needleTokens.length < 2) return false;

  const hayTokens = new Set(tokenize(hay).filter((w) => w.length >= 2));
  const hits = needleTokens.filter((t) => hayTokens.has(t)).length;
  return hits >= Math.min(2, needleTokens.length);
}

const ACADEMIC_PATTERN =
  /\b(coursework|university|college|bachelor|master|phd|degree|thesis|academic|classroom|studied|student|school|curriculum|gpa|semester|bootcamp|certification program|lab work|academic project)\b/i;

const PROJECT_PATTERN =
  /\b(personal project|side project|hobby project|open[- ]source|github|hackathon|portfolio|self[- ]taught|capstone|prototype|independent project)\b/i;

const EXPLICIT_EMPLOYMENT_PATTERN =
  /\b(employer|workplace|employment|work experience|work history|worked at|internship|interned|full-time)\b/i;

const PROFESSIONAL_PATTERN =
  /\b(company|employer|client|clients|stakeholder|stakeholders|production|enterprise|managed team|supervised|workplace|work experience|employment|internship|interned|consultant|consulting|customer|customers|revenue|sla|kpi|deployed|deliverable|work history|worked at|role at|position at|commercial|corporate|full-time|part-time)\b/i;

const EXPLICIT_TRANSFERABLE_PATTERN =
  /\b(transferable|cross-domain|cross-industry|across industries|across teams|cross-functional)\b/i;

/**
 * Distinguishes professional, academic, personal project, and transferable context
 * ONLY when supported by explicit cues in the resume evidence string.
 * Leaves sourceContext as 'unspecified' when evidence does not specify context.
 */
export function classifySkillEvidenceContext(
  skill: CandidateSkillItem,
  transferableStrengths: TransferableStrength[] | null | undefined
): SkillEvidenceClassification {
  const evidence = safeString(skill?.evidence).trim();
  const proficiency = skill?.proficiency || 'Proficient';
  const skillName = safeString(skill?.name);

  const hasAcademic = ACADEMIC_PATTERN.test(evidence);
  const hasProject = PROJECT_PATTERN.test(evidence);
  const hasExplicitEmployment = EXPLICIT_EMPLOYMENT_PATTERN.test(evidence);
  const hasProfessional = PROFESSIONAL_PATTERN.test(evidence);
  const hasExplicitTransferable = EXPLICIT_TRANSFERABLE_PATTERN.test(evidence);

  const isTransferableAligned = safeArray(transferableStrengths).some((t) => {
    const combined = `${safeString(t?.strength)} ${safeString(t?.explanation)}`;
    return skillMatchesText(skillName, combined);
  });

  let sourceContext: SkillSourceContext = 'unspecified';
  let sourceLabel = '';

  if (hasAcademic && !hasExplicitEmployment) {
    sourceContext = 'academic';
    sourceLabel = 'Academic / Coursework';
  } else if (hasProject && !hasExplicitEmployment) {
    sourceContext = 'project';
    sourceLabel = 'Project Experience';
  } else if (hasProfessional) {
    sourceContext = 'professional';
    sourceLabel = 'Professional Experience';
  } else if (hasExplicitTransferable) {
    sourceContext = 'transferable';
    sourceLabel = 'Transferable Experience';
  }

  const isAcademicOrFamiliar =
    sourceContext === 'academic' || proficiency === 'Familiar';

  let proficiencyNote = `Resume-noted depth: ${proficiency}`;
  if (sourceContext === 'academic') {
    proficiencyNote =
      proficiency === 'Familiar'
        ? 'Academic / coursework familiarity'
        : 'Academic context (not equated to workplace tenure)';
  } else if (proficiency === 'Familiar') {
    proficiencyNote = 'Introductory / working familiarity noted in resume';
  }

  return {
    sourceContext,
    sourceLabel,
    proficiencyNote,
    isAcademicOrFamiliar,
    isTransferableAligned,
  };
}

/**
 * Enriches coreSkills with strictly derived evidence context and inferred role associations.
 */
export function buildEnrichedSkills(
  discovery: CareerDiscoveryProfile | null | undefined
): EnrichedSkillItem[] {
  const coreSkills = safeArray(discovery?.coreSkills);
  const transferableStrengths = safeArray(discovery?.transferableStrengths);
  const topMatchedJobs = safeArray(discovery?.topMatchedJobs);

  return coreSkills.map((skill, idx) => {
    const classification = classifySkillEvidenceContext(skill, transferableStrengths);
    const skillName = safeString(skill?.name);
    const matchedRoles = topMatchedJobs.filter((job) =>
      safeArray(job?.matchingSkills).some(
        (ms) => skillMatchesText(skillName, ms) || skillMatchesText(ms, skillName)
      )
    );

    return {
      id: `${safeString(skill?.category)}::${skillName}::${idx}`,
      skill,
      classification,
      matchedRoles,
    };
  });
}

/**
 * Links existing growth opportunities (skillGapsToClose) to matching roles and paths
 * strictly when token/phrase overlap exists in the analysis data.
 */
export function buildEnrichedGrowthOpportunities(
  discovery: CareerDiscoveryProfile | null | undefined
): EnrichedGrowthOpportunity[] {
  const gaps = safeArray(discovery?.skillGapsToClose);
  const topMatchedJobs = safeArray(discovery?.topMatchedJobs);
  const careerPaths = safeArray(discovery?.careerPathComparisons);

  return gaps.map((gap) => {
    const gapSkill = safeString(gap?.skill);
    const relatedRoles = topMatchedJobs.filter((job) =>
      safeArray(job?.gapsToWatch).some(
        (g) => skillMatchesText(gapSkill, g) || skillMatchesText(g, gapSkill)
      )
    );

    const relatedPaths = careerPaths.filter(
      (path) =>
        skillMatchesText(gapSkill, path?.primaryGap) ||
        skillMatchesText(path?.primaryGap, gapSkill)
    );

    return {
      gap,
      relatedRoles,
      relatedPaths,
    };
  });
}

/**
 * Maps resume-supported skills and transferable strengths to evaluated career paths
 * strictly from existing fields without fabricating relationships.
 */
export function buildSkillsToCareerAlignment(
  discovery: CareerDiscoveryProfile | null | undefined
): {
  rows: SkillToCareerAlignmentRow[];
  hasSufficientMapping: boolean;
} {
  const careerPaths = safeArray(discovery?.careerPathComparisons);
  const coreSkills = safeArray(discovery?.coreSkills);
  const transferable = safeArray(discovery?.transferableStrengths);
  const topMatchedJobs = safeArray(discovery?.topMatchedJobs);

  if (
    careerPaths.length === 0 ||
    (coreSkills.length === 0 && transferable.length === 0)
  ) {
    return { rows: [], hasSufficientMapping: false };
  }

  const rows: SkillToCareerAlignmentRow[] = careerPaths.map((path) => {
    const pathField = safeString(path?.field);
    const matchingJobs = topMatchedJobs.filter((job) => {
      const jf = safeString(job?.field).trim();
      if (jf && jf.toLowerCase() !== 'general') {
        return textMatchesField(pathField, jf);
      }
      return textMatchesField(pathField, job?.jobTitle);
    });

    const pathCorpus = `${pathField} ${safeString(path?.summary)} ${safeString(
      path?.topAdvantage
    )}`;
    const jobMatchedSkillStrings = Array.from(
      new Set(matchingJobs.flatMap((j) => safeArray(j?.matchingSkills).map(safeString).filter(Boolean)))
    );

    const directSkills = coreSkills.filter((skill) => {
      const skillName = safeString(skill?.name);
      if (skillMatchesText(skillName, pathCorpus)) return true;
      return jobMatchedSkillStrings.some(
        (js) => skillMatchesText(skillName, js) || skillMatchesText(js, skillName)
      );
    });

    const directSkillNames = directSkills.map((s) => safeString(s?.name));
    const additionalMatchedRoleSkills = jobMatchedSkillStrings.filter(
      (js) =>
        !directSkillNames.some(
          (dn) => skillMatchesText(dn, js) || skillMatchesText(js, dn)
        )
    );

    const transferableStrengths = transferable.filter((item) =>
      safeArray(item?.applicableFields).some((f) => textMatchesField(pathField, f))
    );

    return {
      path,
      directSkills,
      additionalMatchedRoleSkills,
      transferableStrengths,
    };
  });

  const pathsWithEvidence = rows.filter(
    (r) =>
      r.directSkills.length > 0 ||
      r.transferableStrengths.length > 0
  );

  return {
    rows,
    hasSufficientMapping: pathsWithEvidence.length > 0,
  };
}

/**
 * Produces a grounded development recommendation strictly from existing analysis fields.
 */
export function deriveSkillsInsight(
  discovery: CareerDiscoveryProfile | null | undefined
): string {
  const coreSkills = safeArray(discovery?.coreSkills);
  const transferableStrengths = safeArray(discovery?.transferableStrengths);
  const careerPaths = safeArray(discovery?.careerPathComparisons);
  const skillGaps = safeArray(discovery?.skillGapsToClose);

  const skillsCount = coreSkills.length;
  const transferableCount = transferableStrengths.length;
  const sortedPaths = [...careerPaths].sort(
    (a, b) => (Number(b?.readinessScore) || 0) - (Number(a?.readinessScore) || 0)
  );
  const topPath = sortedPaths[0];
  const topGap = skillGaps.find((g) => g?.priority === 'High') || skillGaps[0];
  const topTransferable = transferableStrengths[0];

  if (topGap && topPath) {
    return `Your resume documents ${skillsCount} core skills across your background, giving you ${topPath.readinessScore}% readiness for ${topPath.field}. Building ${topGap.skill} (${safeString(topGap.priority || 'Medium').toLowerCase()} priority) is the clearest next investment—${topGap.howToClose}`;
  }

  if (topTransferable && topGap) {
    return `Alongside ${skillsCount} resume-supported skills, your ${transferableCount} transferable strengths—led by ${topTransferable.strength}—extend your range across fields. Focusing next on ${topGap.skill} can reinforce future applications: ${topGap.howToClose}`;
  }

  if (topGap) {
    return `Your profile captures ${skillsCount} skills evidenced in your resume. Focusing next on ${topGap.skill} (${topGap.howToClose}) will strengthen alignment with target opportunities.`;
  }

  if (skillsCount > 0) {
    return `Your resume documents ${skillsCount} skills and ${transferableCount} transferable strengths. Expand any skill below to review the supporting resume evidence and associated career opportunities.`;
  }

  return 'Upload or expand your resume details to map specific resume-supported skills, transferable strengths, and targeted growth steps.';
}
