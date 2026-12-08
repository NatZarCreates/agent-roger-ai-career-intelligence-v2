export type RequirementStatus = 'PASS' | 'CONDITIONAL' | 'BLOCKED' | 'MISSING_INFORMATION';

export type RecruiterRecommendation = 'ADVANCE' | 'REVIEW' | 'REJECT';

export type HiringManagerRecommendation = 'STRONG_HIRE' | 'HIRE' | 'LEANING_HIRE' | 'LEANING_NO' | 'STRONG_NO';

export type FitTier = 'STRONG_MATCH' | 'COMPETITIVE_MATCH' | 'DEVELOPING_MATCH' | 'SIGNIFICANT_GAPS';

export type CareerStage = 'early_career' | 'mid_level' | 'senior_lead' | 'executive' | 'career_switcher';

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

export interface UserCareerProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  interestedFields: string[];
  openToExploring: boolean;
  careerStage: CareerStage;
  targetRoleFocus: string;
  preferences: CareerPreferences;
  activeResumeText: string;
  activeResumeFilename: string;
  onboardingCompleted: boolean;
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

// --- Career Discovery & Top 10 Matched Jobs ---

export interface CandidateSkillItem {
  name: string;
  category: 'Technical' | 'Leadership' | 'Domain' | 'Tools & Platforms' | 'Communication';
  proficiency: 'Expert' | 'Proficient' | 'Familiar';
  evidence: string;
}

export interface TransferableStrength {
  strength: string;
  explanation: string;
  applicableFields: string[];
}

export interface CareerPathComparison {
  field: string;
  readinessScore: number; // 0 - 100
  readinessLabel: 'Ready Now' | 'Strong Contender' | 'Bridgeable Pivot' | 'Longer-Term Stretch';
  summary: string;
  topAdvantage: string;
  primaryGap: string;
}

export interface SkillGapRecommendation {
  skill: string;
  priority: 'High' | 'Medium' | 'Low';
  impact: string;
  howToClose: string;
}

export interface TopMatchedJob {
  rank: number; // 1..10
  jobTitle: string;
  field: string;
  matchScore: number; // 0 - 100
  qualificationStatus: 'Automatically Qualified' | 'Strong Fit' | 'High-Potential Pivot';
  estimatedSalaryRange: string;
  whyYouQualify: string;
  matchingSkills: string[];
  gapsToWatch: string[];
  searchQuery: string;
}

export interface CareerDiscoveryProfile {
  id: string;
  generatedAt: string;
  headline: string;
  experienceLevel: string;
  estimatedYearsExperience: string;
  executiveOverview: string;
  selectedFields: string[];
  openToExploring: boolean;
  coreSkills: CandidateSkillItem[];
  transferableStrengths: TransferableStrength[];
  careerPathComparisons: CareerPathComparison[];
  skillGapsToClose: SkillGapRecommendation[];
  topMatchedJobs: TopMatchedJob[];
}

// --- Live Public Job Search (Google Search Grounding) ---

export interface LiveJobOpening {
  id: string;
  title: string;
  company: string;
  location: string;
  workType: 'Remote' | 'Hybrid' | 'On-site' | 'Not specified';
  salaryRange: string;
  postedHint: string;
  summary: string;
  whyItFits: string;
  applyUrl: string;
  sourceName: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface JobSearchResponse {
  query: string;
  location: string;
  workMode: string;
  searchedAt: string;
  marketNote: string;
  openings: LiveJobOpening[];
  groundingSources: GroundingSource[];
}

// --- AI Resume Studio (Improver & Guided Builder) ---

export interface StructuredResumeExperience {
  roleTitle: string;
  company: string;
  location?: string;
  dates?: string;
  bullets: string[];
}

export interface StructuredResumeEducation {
  credential: string;
  institution: string;
  year?: string;
  details?: string;
}

export interface StructuredResumeSkillGroup {
  category: string;
  items: string[];
}

export interface StructuredResumeDocument {
  fullNameOrLabel: string;
  headline?: string;
  contactItems: string[];
  summary?: string;
  skillGroups: StructuredResumeSkillGroup[];
  experience: StructuredResumeExperience[];
  education: StructuredResumeEducation[];
  certifications?: string[];
}

export interface ResumeDiagnosticDetail {
  clarityNote: string;
  atsNote: string;
  impactNote: string;
  anonymizedHeaderRecognized: boolean;
}

export interface ResumeBulletRewrite {
  section: string;
  before: string;
  after: string;
  reason: string;
}

export interface ResumeImprovementResult {
  overallDiagnosis: string;
  clarityScore: number;
  atsReadinessScore: number;
  impactScore: number;
  diagnosticDetails?: ResumeDiagnosticDetail;
  keyUpgrades: ResumeBulletRewrite[];
  recommendedKeywords: string[];
  formattingRecommendations: string[];
  improvedResumeText: string;
  structuredResume?: StructuredResumeDocument;
}

export interface ResumeExperienceEntry {
  id: string;
  roleTitle: string;
  organization: string;
  location: string;
  dates: string;
  notes: string;
}

export interface ResumeEducationEntry {
  id: string;
  institution: string;
  credential: string;
  year: string;
  highlights: string;
}

export interface ResumeBuilderInput {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedinOrPortfolio: string;
  targetFieldOrRole: string;
  careerStage: CareerStage;
  backgroundSummary: string;
  experiences: ResumeExperienceEntry[];
  education: ResumeEducationEntry[];
  skillsRaw: string;
  certificationsOrAwards: string;
}

export interface BuiltResumeResult {
  headline: string;
  professionalSummary: string;
  coreCompetencies: string[];
  formattedResumeText: string;
  structuredResume?: StructuredResumeDocument;
  builderNotes: string[];
  nextStepTips: string[];
}

// --- Curated Career Fields ---

export const CAREER_FIELD_OPTIONS: { id: string; label: string; description: string }[] = [
  { id: 'Software & AI Engineering', label: 'Software & AI Engineering', description: 'Full-stack, backend, ML, platform, and systems engineering' },
  { id: 'Data & Analytics', label: 'Data & Analytics', description: 'Data science, BI analytics, data engineering, and insights' },
  { id: 'Product Management', label: 'Product Management', description: 'Product strategy, roadmaps, discovery, and technical PM' },
  { id: 'Cloud, DevOps & Security', label: 'Cloud, DevOps & Security', description: 'SRE, infrastructure, cybersecurity, and cloud architecture' },
  { id: 'UX, UI & Product Design', label: 'UX, UI & Product Design', description: 'User research, interaction design, design systems, and creative' },
  { id: 'Marketing & Growth', label: 'Marketing & Growth', description: 'Digital marketing, brand strategy, SEO, content, and demand gen' },
  { id: 'Sales & Business Development', label: 'Sales & Business Development', description: 'Account executive, partnerships, SDR, and revenue operations' },
  { id: 'Operations & Project Management', label: 'Operations & Project Management', description: 'Program management, supply chain, business ops, and chief of staff' },
  { id: 'Finance & Accounting', label: 'Finance & Accounting', description: 'FP&A, financial analysis, accounting, risk, and corporate finance' },
  { id: 'Customer Success & Support', label: 'Customer Success & Support', description: 'Client onboarding, solutions engineering, and account growth' },
  { id: 'Healthcare & Life Sciences', label: 'Healthcare & Life Sciences', description: 'Clinical ops, health tech, biotech, and care coordination' },
  { id: 'HR, Recruiting & People Ops', label: 'HR, Recruiting & People Ops', description: 'Talent acquisition, HRBP, L&D, and organizational culture' },
  { id: 'Consulting & Strategy', label: 'Consulting & Strategy', description: 'Management consulting, corporate strategy, and transformation' },
  { id: 'Education & Training', label: 'Education & Training', description: 'Instructional design, enablement, teaching, and edtech' },
  { id: 'Legal, Risk & Compliance', label: 'Legal, Risk & Compliance', description: 'Governance, regulatory compliance, privacy, and contracts' },
];

export const CAREER_STAGE_LABELS: Record<CareerStage, { label: string; hint: string }> = {
  early_career: { label: 'Early Career / Recent Grad', hint: '0–2 years · exploring strengths & entry-to-associate paths' },
  mid_level: { label: 'Mid-Level Professional', hint: '3–6 years · expanding ownership & stepping into senior roles' },
  senior_lead: { label: 'Senior / Lead / Manager', hint: '7–12 years · high impact, architecture, or team leadership' },
  executive: { label: 'Staff / Director / Executive', hint: '12+ years · org-wide strategy, principal scope, or VP+' },
  career_switcher: { label: 'Career Switcher / Cross-Domain', hint: 'Leveraging transferable skills into a new field or role' },
};
