import {
  CandidateSkillItem,
  CareerDiscoveryProfile,
  CareerPathComparison,
  SkillGapRecommendation,
  TopMatchedJob,
  TransferableStrength,
} from '../../types/career';
import { formatEstimatedSalary } from './discoveryHelpers';

export type PathCategoryKey = 'direct' | 'transferable' | 'transition';

export interface PathCategoryMeta {
  key: PathCategoryKey;
  categoryLabel:
    | 'Direct Career Alignment'
    | 'Transferable Career Opportunity'
    | 'Career Transition Opportunity';
  shortLabel: 'Direct Alignment' | 'Transferable' | 'Career Transition';
  badgeClass: string;
  barClass: string;
  readinessLabel: CareerPathComparison['readinessLabel'];
}

export interface CareerPathContext {
  path: CareerPathComparison;
  category: PathCategoryMeta;
  currentOpportunities: TopMatchedJob[];
  nextStepOpportunities: TopMatchedJob[];
  longerTermOpportunities: TopMatchedJob[];
  allMatchedRoles: TopMatchedJob[];
  relevantTransferableStrengths: TransferableStrength[];
  relevantCoreSkills: CandidateSkillItem[];
  developmentActions: SkillGapRecommendation[];
  compensationNote: string | null;
}

/**
 * Maps existing readinessLabel values into clear exploration categories
 * without altering underlying scores or classifications.
 */
export function getPathCategoryMeta(
  readinessLabel: CareerPathComparison['readinessLabel']
): PathCategoryMeta {
  switch (readinessLabel) {
    case 'Ready Now':
      return {
        key: 'direct',
        categoryLabel: 'Direct Career Alignment',
        shortLabel: 'Direct Alignment',
        badgeClass: 'bg-[#E5EFE8] text-[#235342] border-[#C5DDD0]',
        barClass: 'bg-[#255A92]',
        readinessLabel,
      };
    case 'Strong Contender':
      return {
        key: 'transferable',
        categoryLabel: 'Transferable Career Opportunity',
        shortLabel: 'Transferable',
        badgeClass: 'bg-[#FAF8F4] text-[#1A2736] border-[#D2CDC0]',
        barClass: 'bg-[#1A2736]',
        readinessLabel,
      };
    case 'Bridgeable Pivot':
    case 'Longer-Term Stretch':
    default:
      return {
        key: 'transition',
        categoryLabel: 'Career Transition Opportunity',
        shortLabel: 'Career Transition',
        badgeClass: 'bg-[#FBF5EB] text-[#A66B20] border-[#E9D6B6]',
        barClass: 'bg-[#A66B20]',
        readinessLabel,
      };
  }
}

const STOP_WORDS = new Set([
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
  'general',
  'management',
  'engineering',
  'development',
  'services',
]);

function extractSignificantTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function fieldsOverlap(fieldA: string, fieldB: string): boolean {
  const a = fieldA.trim().toLowerCase();
  const b = fieldB.trim().toLowerCase();
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const tokensA = extractSignificantTokens(a);
  const tokensB = new Set(extractSignificantTokens(b));
  return tokensA.some((t) => tokensB.has(t));
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWholePhrase(haystack: string, phrase: string): boolean {
  const cleanPhrase = phrase.trim().toLowerCase();
  if (!cleanPhrase || cleanPhrase.length < 2) return false;
  const regex = new RegExp(`(^|[^a-z0-9+#])${escapeRegExp(cleanPhrase)}($|[^a-z0-9+#])`, 'i');
  return regex.test(haystack);
}

/**
 * Derives an evidence-based exploration context for a career path strictly from
 * existing CareerDiscoveryProfile fields without inventing milestones or estimates.
 */
export function buildCareerPathContext(
  path: CareerPathComparison,
  discovery: CareerDiscoveryProfile
): CareerPathContext {
  const category = getPathCategoryMeta(path.readinessLabel);
  const topMatchedJobs = Array.isArray(discovery.topMatchedJobs) ? discovery.topMatchedJobs : [];
  const transferableStrengths = Array.isArray(discovery.transferableStrengths) ? discovery.transferableStrengths : [];
  const coreSkills = Array.isArray(discovery.coreSkills) ? discovery.coreSkills : [];
  const skillGapsToClose = Array.isArray(discovery.skillGapsToClose) ? discovery.skillGapsToClose : [];

  const allMatchedRoles = topMatchedJobs.filter((job) => {
    const jobField = (job.field || '').trim();
    if (jobField && jobField.toLowerCase() !== 'general') {
      return fieldsOverlap(path.field, jobField);
    }
    return fieldsOverlap(path.field, job.jobTitle || '');
  });

  const currentOpportunities = allMatchedRoles.filter(
    (j) => j.qualificationStatus === 'Automatically Qualified'
  );
  const nextStepOpportunities = allMatchedRoles.filter(
    (j) => j.qualificationStatus === 'Strong Fit'
  );
  const longerTermOpportunities = allMatchedRoles.filter(
    (j) => j.qualificationStatus === 'High-Potential Pivot'
  );

  const relevantTransferableStrengths = transferableStrengths.filter((item) =>
    Array.isArray(item.applicableFields) &&
    item.applicableFields.some((f) => fieldsOverlap(path.field, f))
  );

  // Match core skills mentioned in path summary/advantage or in the matched roles for this path
  const roleSkillStrings = new Set(
    allMatchedRoles.flatMap((r) =>
      (Array.isArray(r.matchingSkills) ? r.matchingSkills : []).map((s) => s.toLowerCase())
    )
  );
  const pathTextLower = `${path.field || ''} ${path.summary || ''} ${path.topAdvantage || ''}`.toLowerCase();

  const relevantCoreSkills = coreSkills.filter((skill) => {
    const sk = (skill.name || '').trim().toLowerCase();
    if (!sk) return false;
    if (hasWholePhrase(pathTextLower, sk)) return true;
    for (const roleSkill of roleSkillStrings) {
      if (roleSkill === sk || hasWholePhrase(roleSkill, sk) || hasWholePhrase(sk, roleSkill)) {
        return true;
      }
    }
    return false;
  });

  // Match development guidance relevant to this path's primaryGap or matched roles' gaps
  const gapTextLower = `${path.primaryGap || ''} ${allMatchedRoles
    .flatMap((r) => (Array.isArray(r.gapsToWatch) ? r.gapsToWatch : []))
    .join(' ')}`.toLowerCase();

  const developmentActions = skillGapsToClose.filter((gap) => {
    const skillName = (gap.skill || '').trim().toLowerCase();
    if (!skillName) return false;
    if (hasWholePhrase(gapTextLower, skillName)) return true;
    const gapTokens = extractSignificantTokens(skillName);
    return gapTokens.some((token) => hasWholePhrase(gapTextLower, token));
  });

  // Only surface compensation estimates when backed by matched roles for this path
  const rolesWithSalary = allMatchedRoles.filter(
    (r) => r.estimatedSalaryRange && r.estimatedSalaryRange.trim().length > 0
  );
  let compensationNote: string | null = null;
  if (rolesWithSalary.length === 1) {
    compensationNote = `${formatEstimatedSalary(rolesWithSalary[0].estimatedSalaryRange)} (${rolesWithSalary[0].jobTitle})`;
  } else if (rolesWithSalary.length > 1) {
    const highest = [...rolesWithSalary].sort((a, b) => b.matchScore - a.matchScore)[0];
    compensationNote = `${formatEstimatedSalary(highest.estimatedSalaryRange)} (from ${rolesWithSalary.length} matched roles in this track)`;
  }

  return {
    path,
    category,
    currentOpportunities,
    nextStepOpportunities,
    longerTermOpportunities,
    allMatchedRoles,
    relevantTransferableStrengths,
    relevantCoreSkills,
    developmentActions,
    compensationNote,
  };
}

/**
 * Generates a concise, grounded recommendation strictly from existing path and skill data.
 */
export function derivePathRecommendation(discovery: CareerDiscoveryProfile): string {
  const pathList = Array.isArray(discovery.careerPathComparisons)
    ? discovery.careerPathComparisons
    : [];
  const strengths = Array.isArray(discovery.transferableStrengths)
    ? discovery.transferableStrengths
    : [];

  const paths = [...pathList].sort(
    (a, b) => b.readinessScore - a.readinessScore
  );
  if (paths.length === 0) {
    return 'Select Customize Fields above to compare additional career tracks against your resume.';
  }

  const strongest = paths[0];
  const transition = paths.find(
    (p) =>
      p.field !== strongest.field &&
      (p.readinessLabel === 'Bridgeable Pivot' ||
        p.readinessLabel === 'Longer-Term Stretch' ||
        p.readinessLabel === 'Strong Contender')
  );
  const topStrength = strengths[0];

  if (transition) {
    return `${strongest.field} (${strongest.readinessScore}% readiness) offers your clearest immediate alignment through ${strongest.topAdvantage}. If you want to broaden your options toward ${transition.field} (${transition.readinessScore}%), addressing ${transition.primaryGap} is the most direct bridge.`;
  }

  if (topStrength) {
    const fields = Array.isArray(topStrength.applicableFields) ? topStrength.applicableFields : [];
    return `${strongest.field} leads your evaluated tracks at ${strongest.readinessScore}% readiness. Your transferable strength in ${topStrength.strength} translates well across ${fields.join(', ') || 'multiple tracks'} while you build ${strongest.primaryGap}.`;
  }

  return `${strongest.field} leads your career path comparison at ${strongest.readinessScore}% readiness, backed by ${strongest.topAdvantage}. Strengthening ${strongest.primaryGap} can widen your options further.`;
}
