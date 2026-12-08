import {
  CandidateSkillItem,
  CareerDiscoveryProfile,
  SkillGapRecommendation,
  TopMatchedJob,
} from '../../types/career';

export type QualFilter = 'ALL' | 'Automatically Qualified' | 'Strong Fit' | 'High-Potential Pivot';
export type MatchViewMode = 'grid' | 'list';

export interface QualificationPresentation {
  label: 'High Alignment' | 'Strong Fit' | 'Career Pivot';
  badgeClass: string;
  barClass: string;
  textClass: string;
}

/**
 * Maps stored status classifications to the approved presentation-layer labels
 * and Human-Centered Editorial tokens without altering underlying data values.
 */
export function getQualificationPresentation(
  status: TopMatchedJob['qualificationStatus']
): QualificationPresentation {
  switch (status) {
    case 'Automatically Qualified':
      return {
        label: 'High Alignment',
        badgeClass: 'bg-[#E5EFE8] text-[#235342] border-[#C5DDD0]',
        barClass: 'bg-[#255A92]',
        textClass: 'text-[#235342]',
      };
    case 'Strong Fit':
      return {
        label: 'Strong Fit',
        badgeClass: 'bg-[#FAF8F4] text-[#1A2736] border-[#D2CDC0]',
        barClass: 'bg-[#1A2736]',
        textClass: 'text-[#1A2736]',
      };
    case 'High-Potential Pivot':
    default:
      return {
        label: 'Career Pivot',
        badgeClass: 'bg-[#FBF5EB] text-[#A66B20] border-[#E9D6B6]',
        barClass: 'bg-[#A66B20]',
        textClass: 'text-[#A66B20]',
      };
  }
}

/**
 * Ensures compensation strings are explicitly presented as estimates without duplicating prefixes.
 */
export function formatEstimatedSalary(range: string): string {
  const cleaned = (range || '').trim();
  if (!cleaned) return 'Compensation estimate unavailable';
  if (/^(est\.?|estimated)\b/i.test(cleaned)) {
    return cleaned.replace(/^est\.?\s*/i, 'Estimated ');
  }
  return `Estimated ${cleaned}`;
}

/**
 * Extracts a concise 1-2 sentence overview from the full executive summary on clean sentence boundaries.
 */
export function getConciseOverviewSummary(executiveOverview: string): {
  shortText: string;
  hasMore: boolean;
} {
  const full = (executiveOverview || '').trim();
  if (!full) {
    return { shortText: '', hasMore: false };
  }

  const sentences = full.match(/[^.!?]+[.!?]+(?:\s|$)/g);
  if (!sentences || sentences.length <= 1) {
    return { shortText: full, hasMore: false };
  }

  const firstSentence = sentences[0].trim();
  const secondSentence = sentences[1]?.trim() || '';
  const combined =
    firstSentence.length < 130 && secondSentence
      ? `${firstSentence} ${secondSentence}`
      : firstSentence;

  const hasMore = combined.length < full.length - 8;
  return {
    shortText: hasMore ? combined : full,
    hasMore,
  };
}

/**
 * Derives a concise, actionable recommendation strictly from the existing dynamic analysis.
 */
export function deriveRogersInsight(discovery: CareerDiscoveryProfile): string {
  const jobs = Array.isArray(discovery.topMatchedJobs) ? discovery.topMatchedJobs : [];
  const gaps = Array.isArray(discovery.skillGapsToClose) ? discovery.skillGapsToClose : [];
  const paths = Array.isArray(discovery.careerPathComparisons) ? discovery.careerPathComparisons : [];

  const sortedJobs = [...jobs].sort((a, b) => b.matchScore - a.matchScore);
  const topJob = sortedJobs[0];
  const highPriorityGap = gaps.find((g) => g.priority === 'High') || gaps[0];
  const topPath = [...paths].sort((a, b) => b.readinessScore - a.readinessScore)[0];
  const pivotRole = jobs.find((j) => j.qualificationStatus === 'High-Potential Pivot');

  if (topJob && highPriorityGap) {
    return `Your strongest current alignment is ${topJob.jobTitle} (${topJob.matchScore}%). To expand your reach across upper-tier roles, focus next on ${highPriorityGap.skill}: ${highPriorityGap.howToClose}`;
  }

  if (topJob && topPath) {
    return `Your resume shows ${topPath.readinessScore}% readiness in ${topPath.field}, led by ${topPath.topAdvantage}. Start by browsing live openings for ${topJob.jobTitle} or tailoring your summary around those strengths.`;
  }

  if (topJob && pivotRole) {
    return `${topJob.jobTitle} leads your direct matches at ${topJob.matchScore}%, while ${pivotRole.jobTitle} (${pivotRole.matchScore}%) offers a promising career pivot if you highlight your transferable skills.`;
  }

  if (topJob) {
    return `Lead with your strongest resume evidence for ${topJob.jobTitle} (${topJob.matchScore}% alignment), then tailor your bullet points or explore live openings directly from each match card.`;
  }

  return 'Review your matched roles below, inspect the skills supporting each recommendation, and browse live public openings for roles that fit your goals.';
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
 * Looks up resume-grounded evidence for a matched skill from coreSkills when available.
 */
export function findSkillEvidence(
  skillText: string,
  coreSkills: CandidateSkillItem[]
): string | null {
  const needle = (skillText || '').trim().toLowerCase();
  if (!needle || !Array.isArray(coreSkills) || coreSkills.length === 0) return null;

  const exact = coreSkills.find((s) => s.name?.trim().toLowerCase() === needle);
  if (exact?.evidence) return exact.evidence;

  const partial = coreSkills.find((s) => {
    const candidate = (s.name || '').trim().toLowerCase();
    return (
      (candidate.length >= 2 && hasWholePhrase(needle, candidate)) ||
      (needle.length >= 2 && hasWholePhrase(candidate, needle))
    );
  });
  return partial?.evidence || null;
}

/**
 * Finds a matching development tip from skillGapsToClose when relevant to a role gap.
 */
export function findGapRecommendation(
  gapText: string,
  recommendations: SkillGapRecommendation[]
): string | null {
  const needle = (gapText || '').trim().toLowerCase();
  if (!needle || !Array.isArray(recommendations) || recommendations.length === 0) return null;

  const exact = recommendations.find((rec) => rec.skill?.trim().toLowerCase() === needle);
  if (exact?.howToClose) return exact.howToClose;

  const matched = recommendations.find((rec) => {
    const skillName = (rec.skill || '').trim().toLowerCase();
    return (
      skillName.length >= 2 &&
      (hasWholePhrase(needle, skillName) || hasWholePhrase(skillName, needle))
    );
  });

  return matched?.howToClose || null;
}
