export type RequirementStatus = 'PASS' | 'CONDITIONAL' | 'BLOCKED' | 'MISSING_INFORMATION';

export type RecruiterRecommendation = 'ADVANCE' | 'REVIEW' | 'REJECT';

export type HiringManagerRecommendation = 'STRONG_HIRE' | 'HIRE' | 'LEANING_HIRE' | 'LEANING_NO' | 'STRONG_NO';

export type FitTier = 'STRONG_MATCH' | 'COMPETITIVE_MATCH' | 'DEVELOPING_MATCH' | 'SIGNIFICANT_GAPS';

export interface CareerPreferences {
  targetSalary: number;
  minSalary: number;
  currency: string;
  compensationFlexibility: 'strict' | 'moderate' | 'highly_flexible' | 'equity_leaning';
  workLocationPreference: 'remote_only' | 'hybrid' | 'onsite' | 'flexible';
  targetLocations: string;
  careerGoals: string[];
  currentLevel: string;
}

export interface MandatoryRequirement {
  id: string;
  requirement: string;
  category: 'Core Tech' | 'Experience' | 'Architecture & Cloud' | 'Domain Knowledge' | 'Education & Certs' | 'Leadership';
  status: RequirementStatus;
  evidence: string;
  analysis: string;
  mitigation: string;
}

export interface DimensionScore {
  score: number; // 0 - 100
  weight: number; // e.g. 0.30 or redistributed 0.353
  weightedScore: number;
  rationale: string;
  strengths: string[];
  gaps: string[];
  isExcluded?: boolean;
  status?: 'EVALUATED' | 'NOT_DISCLOSED';
}

export interface RecruiterScreening {
  recommendation: RecruiterRecommendation;
  verdictSummary: string;
  quickDisqualifiers: {
    check: string;
    passed: boolean;
    evidence: string;
  }[];
  keywordsMatched: string[];
  keywordsMissing: string[];
  yearsExperienceFound: string;
  yearsExperienceRequired: string;
  compensationAssessment: string;
  screenerNotes: string;
}

export interface InterviewProbe {
  topic: string;
  sampleQuestion: string;
  expectedDepth: string;
  redFlags: string;
}

export interface HiringManagerAssessment {
  recommendation: HiringManagerRecommendation;
  verdictSummary: string;
  technicalCompetenceDepth: string;
  architecturalScopeAndImpact: string;
  autonomyAndLeadership: string;
  teamAndCultureFit: string;
  interviewProbes: InterviewProbe[];
  growthPotential: string;
}

export interface KeyStrength {
  title: string;
  evidence: string;
  strategicValue: string;
}

export interface QualificationGap {
  gap: string;
  severity: 'CRITICAL' | 'MODERATE' | 'LOW';
  impactOnRole: string;
  mitigationStrategy: string;
}

export interface ApplicationAdvice {
  resumeAdjustments: string[];
  interviewTalkingPoints: string[];
  salaryNegotiationStrategy: string;
  portfolioOrArtifactSuggestions: string[];
}

export interface CareerIntelligenceReport {
  id: string;
  generatedAt: string;
  jobTitle: string;
  companyName: string;
  candidateName?: string;
  
  // Fit Score
  totalWeightedScore: number; // 0 - 100
  fitTier: FitTier;
  tierRationale: string;
  isProvisionalScore?: boolean;
  provisionalReason?: string;
  compensationDisclosed: boolean;
  jobSalaryRangeProvided?: string;
  
  // Dimensions
  dimensions: {
    technicalCompetency: DimensionScore;
    demonstratedScopeAndImpact: DimensionScore;
    transferableSkills: DimensionScore;
    compensationAlignment: DimensionScore;
    careerAdvancement: DimensionScore;
  };

  // Requirements Analysis
  mandatoryRequirements: MandatoryRequirement[];
  requirementsSummary: {
    passed: number;
    conditional: number;
    blocked: number;
    missingInfo: number;
    total: number;
  };

  // Assessments
  recruiterScreening: RecruiterScreening;
  hiringManagerAssessment: HiringManagerAssessment;

  // Strengths & Gaps
  keyStrengths: KeyStrength[];
  qualificationGaps: QualificationGap[];

  // Advice
  applicationAdvice: ApplicationAdvice;
  executiveSummary: string;

  // Evidence grounding notes
  evidenceGroundingNote: string;
}

export interface AnalysisInputPayload {
  resumeText: string;
  jobDescriptionText: string;
  jobTitle?: string;
  companyName?: string;
  manualJobSalaryRange?: string;
  preferences: CareerPreferences;
}

