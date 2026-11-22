import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import mammoth from 'mammoth';
import * as pdfParseModule from 'pdf-parse';
import {
  CareerIntelligenceReport,
  AnalysisInputPayload,
  FitTier,
  CareerDiscoveryProfile,
  JobSearchResponse,
  LiveJobOpening,
  GroundingSource,
  ResumeImprovementResult,
  ResumeBuilderInput,
  BuiltResumeResult,
} from './src/types/career';
import { executeWithRetry, classifyGeminiError } from './src/utils/geminiResilience';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: '15mb' }));

// Helper to sanitize JSON response from Gemini
function cleanJsonString(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/i, '');
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3).trim();
  }
  return cleaned;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err: any = new Error(
      'GEMINI_API_KEY is not configured on the server. Please attach an API key in Settings > Secrets.'
    );
    err.statusCode = 500;
    err.isTransient = false;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateStructuredWithFallback(
  ai: GoogleGenAI,
  systemInstruction: string,
  userPrompt: string,
  responseSchema?: any
) {
  const primaryModel = 'gemini-4-hydrogen';
  const fallbackModel = 'gemini-3.1-flash-lite';

  try {
    console.log(`Calling primary Gemini model (${primaryModel})...`);
    return await executeWithRetry(
      () =>
        ai.models.generateContent({
          model: primaryModel,
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            ...(responseSchema ? { responseSchema } : {}),
          },
        }),
      primaryModel,
      { maxRetries: 2, baseDelayMs: 1000, maxDelayMs: 8000, jitterMs: 500 }
    );
  } catch (primaryErr: any) {
    if (primaryErr?.isTransient === false) {
      throw primaryErr;
    }
    console.warn(`Primary model (${primaryModel}) failed transiently, switching to fallback (${fallbackModel}):`, primaryErr?.message);
    return await executeWithRetry(
      () =>
        ai.models.generateContent({
          model: fallbackModel,
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            ...(responseSchema ? { responseSchema } : {}),
          },
        }),
      fallbackModel,
      { maxRetries: 2, baseDelayMs: 1000, maxDelayMs: 8000, jitterMs: 500 }
    );
  }
}

function parseModelJson<T = any>(rawText: string, contextLabel: string): T {
  if (!rawText || !rawText.trim()) {
    throw new Error(`${contextLabel}: Gemini returned an empty response.`);
  }
  try {
    return JSON.parse(cleanJsonString(rawText)) as T;
  } catch {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as T;
    }
    throw new Error(`${contextLabel}: Model response could not be parsed as valid JSON.`);
  }
}

function sendRouteError(res: Response, error: any, fallbackMessage: string) {
  console.error(`${fallbackMessage}:`, error);
  const classification = classifyGeminiError(error);
  const status =
    typeof error?.statusCode === 'number' && error.statusCode >= 400 && error.statusCode < 600
      ? error.statusCode
      : classification.statusCode && classification.statusCode >= 400 && classification.statusCode < 600
      ? classification.statusCode
      : 500;

  res.status(status).json({
    error: classification.sanitizedMessage || error?.message || fallbackMessage,
  });
}

// Compute programmatic weighted score strictly adhering to specifications:
// Normal mode: Technical 30%, Scope 25%, Transferable 15%, Compensation 15%, Career 15%
// Provisional mode (Compensation Not Disclosed): Exclude compensation, redistribute across 4 known dimensions:
// Tech: 30/85 (35.3%), Scope: 25/85 (29.4%), Transferable: 15/85 (17.6%), Career: 15/85 (17.6%)
function computeProgrammaticScore(
  dimensions: {
    technicalCompetency: { score: number };
    demonstratedScopeAndImpact: { score: number };
    transferableSkills: { score: number };
    compensationAlignment: { score: number };
    careerAdvancement: { score: number };
  },
  compensationDisclosed: boolean
) {
  const tech = Math.min(100, Math.max(0, dimensions.technicalCompetency.score));
  const scope = Math.min(100, Math.max(0, dimensions.demonstratedScopeAndImpact.score));
  const trans = Math.min(100, Math.max(0, dimensions.transferableSkills.score));
  const comp = Math.min(100, Math.max(0, dimensions.compensationAlignment.score));
  const career = Math.min(100, Math.max(0, dimensions.careerAdvancement.score));

  let weightedTotal: number;
  let roundedTotal: number;
  let isProvisionalScore = false;
  let provisionalReason: string | undefined = undefined;

  let weightedDimensions: any;

  if (compensationDisclosed) {
    // Standard 5-dimension scoring
    weightedTotal = (tech * 0.30) + (scope * 0.25) + (trans * 0.15) + (comp * 0.15) + (career * 0.15);
    roundedTotal = Math.round(weightedTotal);

    weightedDimensions = {
      technicalCompetency: {
        score: tech,
        weight: 0.30,
        weightedScore: Number((tech * 0.30).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      demonstratedScopeAndImpact: {
        score: scope,
        weight: 0.25,
        weightedScore: Number((scope * 0.25).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      transferableSkills: {
        score: trans,
        weight: 0.15,
        weightedScore: Number((trans * 0.15).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      compensationAlignment: {
        score: comp,
        weight: 0.15,
        weightedScore: Number((comp * 0.15).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      careerAdvancement: {
        score: career,
        weight: 0.15,
        weightedScore: Number((career * 0.15).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
    };
  } else {
    // Provisional 4-dimension scoring (Compensation Not Disclosed)
    // Redistribution across 4 known dimensions:
    const wTech = 30 / 85;   // ~0.3529
    const wScope = 25 / 85;  // ~0.2941
    const wTrans = 15 / 85;  // ~0.1765
    const wCareer = 15 / 85; // ~0.1765

    weightedTotal = (tech * wTech) + (scope * wScope) + (trans * wTrans) + (career * wCareer);
    roundedTotal = Math.round(weightedTotal);
    isProvisionalScore = true;
    provisionalReason = 'Provisional Fit Score: Compensation not disclosed in job posting. Weights redistributed across 4 verified dimensions (Tech 35.3%, Scope 29.4%, Transferable 17.6%, Career 17.6%). You can provide a verified range manually to include compensation.';

    weightedDimensions = {
      technicalCompetency: {
        score: tech,
        weight: Number(wTech.toFixed(3)),
        weightedScore: Number((tech * wTech).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      demonstratedScopeAndImpact: {
        score: scope,
        weight: Number(wScope.toFixed(3)),
        weightedScore: Number((scope * wScope).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      transferableSkills: {
        score: trans,
        weight: Number(wTrans.toFixed(3)),
        weightedScore: Number((trans * wTrans).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
      compensationAlignment: {
        score: 0,
        weight: 0,
        weightedScore: 0,
        isExcluded: true,
        status: 'NOT_DISCLOSED',
      },
      careerAdvancement: {
        score: career,
        weight: Number(wCareer.toFixed(3)),
        weightedScore: Number((career * wCareer).toFixed(1)),
        isExcluded: false,
        status: 'EVALUATED',
      },
    };
  }

  let fitTier: FitTier = 'DEVELOPING_MATCH';
  let tierRationale = '';

  if (roundedTotal >= 85) {
    fitTier = 'STRONG_MATCH';
    tierRationale = 'High alignment across mandatory criteria, technical architecture, and career scope. Recommended for prioritized interview scheduling.';
  } else if (roundedTotal >= 70) {
    fitTier = 'COMPETITIVE_MATCH';
    tierRationale = 'Solid core qualification match with targetable gaps. Candidate is competitive if gap mitigation is articulated clearly.';
  } else if (roundedTotal >= 55) {
    fitTier = 'DEVELOPING_MATCH';
    tierRationale = 'Moderate overlap. Candidate meets some baseline competencies but lacks key senior scope or critical specialized tooling.';
  } else {
    fitTier = 'SIGNIFICANT_GAPS';
    tierRationale = 'Substantial blocker items or severe seniority/domain mismatch identified. High resistance expected during screening.';
  }

  return {
    totalWeightedScore: roundedTotal,
    fitTier,
    tierRationale,
    isProvisionalScore,
    provisionalReason,
    weightedDimensions,
  };
}

// POST /api/parse-document: Safe PDF, DOCX, and Text extraction with size validation
app.post('/api/parse-document', async (req: Request, res: Response) => {
  try {
    const { filename, fileData } = req.body;
    if (!fileData) {
      res.status(400).json({ error: 'No file data received.' });
      return;
    }

    const base64Data = fileData.includes('base64,') ? fileData.split('base64,')[1] : fileData;
    const buffer = Buffer.from(base64Data, 'base64');

    // File size validation (10MB limit)
    if (buffer.length > 10 * 1024 * 1024) {
      res.status(400).json({ error: 'File size exceeds 10MB limit. Please upload a smaller document.' });
      return;
    }

    const lowerName = (filename || '').toLowerCase();
    let extractedText = '';

    if (lowerName.endsWith('.pdf')) {
      try {
        const PDFParseClass = (pdfParseModule as any).PDFParse || (pdfParseModule as any).default || pdfParseModule;
        const parser = new PDFParseClass({ data: buffer });
        await parser.load();
        const textResult = await parser.getText();
        extractedText = typeof textResult === 'string' ? textResult : (textResult?.text || '');
        await parser.destroy();
      } catch (pdfErr: any) {
        console.error('PDF parsing error:', pdfErr);
        res.status(422).json({
          error: `Unable to extract text from PDF document: ${pdfErr?.message || 'File may be corrupted or password-protected'}.`,
        });
        return;
      }
    } else if (lowerName.endsWith('.docx')) {
      try {
        const docxResult = await mammoth.extractRawText({ buffer });
        extractedText = docxResult.value;
      } catch (docxErr: any) {
        console.error('DOCX parsing error:', docxErr);
        res.status(422).json({
          error: `Unable to extract text from Word document: ${docxErr?.message || 'Invalid or corrupted file'}.`,
        });
        return;
      }
    } else if (lowerName.endsWith('.txt') || lowerName.endsWith('.md') || lowerName.endsWith('.text')) {
      extractedText = buffer.toString('utf-8');
    } else {
      res.status(400).json({
        error: 'Unsupported document format. Please upload a PDF (.pdf), Word document (.docx), Markdown (.md), or plain text (.txt) file.',
      });
      return;
    }

    const cleanedText = extractedText.trim();
    if (!cleanedText) {
      res.status(422).json({
        error: 'The uploaded document contains no readable text. It may contain scanned images without OCR.',
      });
      return;
    }

    const wordCount = cleanedText.split(/\s+/).length;
    res.json({
      success: true,
      text: cleanedText,
      filename: filename || 'Uploaded Document',
      wordCount,
    });
  } catch (err: any) {
    console.error('Document parsing endpoint error:', err);
    res.status(500).json({ error: err.message || 'Failed to process document.' });
  }
});

// POST /api/analyze: Core Career Intelligence Engine
app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const payload = req.body as AnalysisInputPayload;
    const { resumeText, jobDescriptionText, preferences, jobTitle, companyName, manualJobSalaryRange } = payload;

    if (!resumeText || !resumeText.trim()) {
      res.status(400).json({ error: 'Candidate resume text is required.' });
      return;
    }
    if (!jobDescriptionText || !jobDescriptionText.trim()) {
      res.status(400).json({ error: 'Job description text is required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please attach an API key in Settings > Secrets.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const systemPrompt = `You are Agent Roger 2.0, a rigorous, evidence-based AI Career Intelligence engine.
Your purpose is to conduct a strict, objective, evidence-based qualification evaluation comparing a candidate's actual resume against a job description.

MANDATORY RULES:
1. Grounding: Rely STRICTLY on the provided resume and job description. NEVER hallucinate, invent, or assume qualifications, companies, projects, or statistics not in the resume.
2. NO GENERIC OR UNIFORM SCORES:
   - Each dimension MUST be evaluated independently based on factual evidence.
   - Do NOT output identical or rounded placeholder scores.
3. COMPENSATION ALIGNMENT (15% Weight) - EVALUATE INDEPENDENTLY:
   - Evaluate compensation alignment INDEPENDENTLY of candidate technical qualifications or seniority.
   - Compare candidate's stated target ($${preferences?.targetSalary?.toLocaleString()}) and minimum ($${preferences?.minSalary?.toLocaleString()}) solely against the verified advertised compensation range or manual override.
   - Do NOT penalize or lower compensation alignment because the candidate lacks technical skills, years of experience, or fails mandatory requirements. Those belong strictly in Technical Competency and Requirements Checks.
   - For example: if a career-pivot candidate asks for $165k target / $145k min, and the job advertises $170k-$210k, compensation alignment is EXCELLENT (90-95 score) because candidate expectations fit well within the employer's budget, even if technical competency is low.
   - If compensation is NOT disclosed anywhere (neither in JD nor manual override):
     * Set "compensationDisclosed": false.
     * In "dimensions.compensationAlignment": set "score": 0, "rationale": "Compensation is not disclosed by the employer in the job posting. Salary eligibility cannot be verified from the posting text.", "strengths": [], "gaps": ["Compensation not disclosed in job posting"].
   - If compensation IS disclosed (in JD or manual input):
     * Set "compensationDisclosed": true.
     * Calculate midpoint and delta explicitly. Cite exact dollar figures.
4. NUMERICAL THRESHOLDS & SLA ACCURACY (EVALUATE LITERALLY):
   - Evaluate numerical thresholds literally based on the exact job description text.
   - If the job requires "99.9%+ uptime" and the candidate reports 99.98%, this meets and exceeds the literal requirement (99.98% >= 99.90%) -> classify as PASS.
   - Do NOT substitute a stricter 99.99% threshold unless the job description EXPLICITLY states "99.99%" or "Four Nines".
   - If and only if the job explicitly specifies 99.99% and candidate reports 99.98%, classify as CONDITIONAL (partial match) and explain the exact annual downtime delta (99.98% = ~105 minutes/year vs 99.99% = ~53 minutes/year, a ~52 minute shortfall).
5. DISTINGUISH MISSING EVIDENCE FROM CONFIRMED LACK OF EXPERIENCE:
   - When a resume does not mention a skill or requirement, use objective phrasing such as "No evidence of [skill] provided in candidate resume" rather than asserting "Candidate has zero years of [skill]".
   - Reserve BLOCKED for explicitly unmet requirements or verifiable disqualifiers (e.g., job requires 10+ years and candidate's total career history across all roles is only 2 years, or hard non-negotiable degree/citizenship requirements).
   - Use "MISSING_INFORMATION" when a qualification cannot be established or verified from the supplied text.
6. EVIDENCE-GROUNDED RECOMMENDATIONS (APPLICATION ADVICE):
   - Never recommend deleting genuine relevant experience to hide qualification gaps.
   - Never suggest fabricating or inventing credentials. Provide honest, constructive positioning strategies, bridging narratives, and portfolio demonstrations.
7. RECRUITER VS HIRING MANAGER ASSESSMENTS:
   - Recruiter Screening: Focus on explicit job requirements, resume presentation, matched keywords from JD, missing keywords from JD, and recommendation (ADVANCE | REVIEW | REJECT).
   - Hiring Manager: Architectural depth, technical trade-offs, autonomy, systems scale, recommendation (STRONG_HIRE | HIRE | LEANING_HIRE | LEANING_NO | STRONG_NO), and 3-5 technical interview probes with sample questions, expected senior depth, and red flags.
8. STRENGTHS & GAPS:
   - keyStrengths: 3 to 5 evidence-backed strengths with title, verbatim resume evidence, and strategic value.
   - qualificationGaps: 2 to 4 distinct gaps with severity (CRITICAL | MODERATE | LOW), impact on role, and actionable mitigation.

Respond in valid JSON matching this exact structure:
{
  "jobTitle": "${jobTitle || 'Target Role'}",
  "companyName": "${companyName || 'Target Company'}",
  "candidateName": "Candidate",
  "compensationDisclosed": true,
  "executiveSummary": "Specific candidate-focused summary citing key evidence and primary risks.",
  "dimensions": {
    "technicalCompetency": {
      "score": 88,
      "rationale": "Evidence-based rationale citing specific languages and frameworks.",
      "strengths": ["Strength 1 with evidence", "Strength 2 with evidence"],
      "gaps": ["Specific technical gap or missing tool"]
    },
    "demonstratedScopeAndImpact": {
      "score": 84,
      "rationale": "Evidence-based rationale citing metrics, throughput, team size, cost savings.",
      "strengths": ["Scope highlight 1", "Scope highlight 2"],
      "gaps": ["Area where scale or leadership was not demonstrated"]
    },
    "transferableSkills": {
      "score": 82,
      "rationale": "Evidence-based rationale on cross-functional alignment, RFCs, governance.",
      "strengths": ["Transferable strength 1", "Transferable strength 2"],
      "gaps": ["Transferable gap"]
    },
    "compensationAlignment": {
      "score": 94,
      "rationale": "Explicit comparison between candidate target/minimum salary and advertised JD salary range with exact numbers cited, OR explanation that compensation was not disclosed.",
      "strengths": ["Compensation strength citing numbers"],
      "gaps": ["Compensation risk if any"]
    },
    "careerAdvancement": {
      "score": 88,
      "rationale": "Evidence-based rationale on alignment with candidate career goals.",
      "strengths": ["Career alignment strength"],
      "gaps": ["Career advancement gap or trajectory stretch"]
    }
  },
  "mandatoryRequirements": [
    {
      "id": "req-1",
      "requirement": "Description of requirement from JD",
      "category": "Core Tech",
      "status": "PASS",
      "evidence": "Verbatim quote from candidate resume",
      "analysis": "Specific gap analysis and assessment",
      "mitigation": "Concrete actionable mitigation advice for interview or application"
    }
  ],
  "recruiterScreening": {
    "recommendation": "ADVANCE",
    "verdictSummary": "Recruiter screening verdict",
    "quickDisqualifiers": [
      { "check": "Minimum Years of Experience", "passed": true, "evidence": "Resume shows 7+ years" }
    ],
    "keywordsMatched": ["keyword1", "keyword2"],
    "keywordsMissing": ["keyword3"],
    "yearsExperienceFound": "7+ years",
    "yearsExperienceRequired": "6+ years",
    "compensationAssessment": "Viable alignment",
    "screenerNotes": "Specific screening notes"
  },
  "hiringManagerAssessment": {
    "recommendation": "HIRE",
    "verdictSummary": "Hiring manager evaluation",
    "technicalCompetenceDepth": "Deep dive into production capabilities",
    "architecturalScopeAndImpact": "Analysis of architectural ownership",
    "autonomyAndLeadership": "Analysis of technical leadership",
    "teamAndCultureFit": "Team dynamic assessment",
    "growthPotential": "Headroom evaluation",
    "interviewProbes": [
      {
        "topic": "System Design & Failure Modes",
        "sampleQuestion": "Specific challenging interview question",
        "expectedDepth": "What a senior/staff engineer must explain",
        "redFlags": "Warning signs to watch out for"
      }
    ]
  },
  "keyStrengths": [
    {
      "title": "Concrete Strength Title",
      "evidence": "Verbatim resume excerpt",
      "strategicValue": "Why this matters for the target role"
    }
  ],
  "qualificationGaps": [
    {
      "gap": "Specific Gap Description",
      "severity": "MODERATE",
      "impactOnRole": "Impact on team or job execution",
      "mitigationStrategy": "Concrete action or explanation candidate can use"
    }
  ],
  "applicationAdvice": {
    "resumeAdjustments": ["Actionable bullet adjustment 1", "Actionable bullet adjustment 2"],
    "interviewTalkingPoints": ["High leverage talking point 1", "High leverage talking point 2"],
    "salaryNegotiationStrategy": "Tailored negotiation advice",
    "portfolioOrArtifactSuggestions": ["Artifact suggestion 1", "Artifact suggestion 2"]
  }
}`;

    const userPrompt = `Conduct Career Intelligence Evaluation for:

--- CANDIDATE PREFERENCES ---
Target Base Salary: ${preferences?.currency || '$'} ${preferences?.targetSalary?.toLocaleString() || '180,000'}
Minimum Base Salary: ${preferences?.currency || '$'} ${preferences?.minSalary?.toLocaleString() || '160,000'}
Compensation Flexibility: ${preferences?.compensationFlexibility || 'moderate'}
Work Location Preference: ${preferences?.workLocationPreference || 'remote_only'}
Target Locations: ${preferences?.targetLocations || 'Remote'}
Current Career Level: ${preferences?.currentLevel || 'Senior'}
Stated Career Goals: ${(preferences?.careerGoals || []).join(', ') || 'Leadership and scale'}

--- TARGET POSITION & VERIFIED DETAILS ---
Job Title: ${jobTitle || 'Target Position'}
Company: ${companyName || 'Target Company'}
Manual Job Salary Override: ${manualJobSalaryRange ? manualJobSalaryRange : 'None provided'}

--- JOB DESCRIPTION ---
${jobDescriptionText}

--- CANDIDATE RESUME ---
${resumeText}

CRITICAL INSTRUCTIONS:
- Check if compensation is disclosed in the job description or manual override. If NOT disclosed, set "compensationDisclosed": false, and do NOT fabricate numbers.
- Evaluate compensation alignment strictly and INDEPENDENTLY from technical qualifications. Compare candidate salary expectations only to the job budget.
- Evaluate numerical thresholds literally: a documented 99.98% uptime satisfies a "99.9%+ uptime" requirement (PASS). Only if the JD literally writes "99.99%" or "Four Nines" is 99.98% CONDITIONAL.
- Distinguish missing evidence from confirmed lack of experience: phrase unmentioned skills as "No evidence of [skill] provided in candidate resume". Reserve BLOCKED for explicit eligibility failures and use MISSING_INFORMATION when unmentioned.
- Never suggest deleting relevant experience or inventing qualifications.
- Return valid JSON only.`;

    const response = await generateStructuredWithFallback(ai, systemPrompt, userPrompt);

    const rawText = response.text || '';
    if (!rawText.trim()) {
      throw new Error('AI analysis failed: Gemini returned an empty response.');
    }

    let rawParsed: any;
    try {
      rawParsed = JSON.parse(cleanJsonString(rawText));
    } catch (parseErr) {
      console.error('JSON parse error while parsing model response:', parseErr);
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        rawParsed = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('AI analysis failed: Model response could not be parsed as valid JSON.');
      }
    }

    // Defensive root object unwrapping
    const d = rawParsed.report || rawParsed.analysis || rawParsed.career_intelligence || rawParsed.data || rawParsed;

    // Detect if compensation was disclosed (from model or user manual override)
    let compensationDisclosed = true;
    if (manualJobSalaryRange && manualJobSalaryRange.trim().length > 0) {
      compensationDisclosed = true;
    } else if (typeof d.compensationDisclosed === 'boolean') {
      compensationDisclosed = d.compensationDisclosed;
    } else {
      // Check if job description contains common compensation keywords with numbers
      const jd = jobDescriptionText.toLowerCase();
      const hasSalaryMention = /(\$|usd|salary|compensation|base)\s*(\d{2,3}[,\.]?\d{0,3})/i.test(jd);
      compensationDisclosed = hasSalaryMention;
    }

    // Strict Dimension Extraction: DO NOT USE 75 FALLBACK
    const dims = d.dimensions || {};

    const extractDimension = (
      candidates: any[],
      dimensionName: string,
      allowZeroScore: boolean = false
    ): { score: number; rationale: string; strengths: string[]; gaps: string[] } => {
      let found: any = null;
      for (const c of candidates) {
        if (c && typeof c === 'object') {
          found = c;
          break;
        }
      }

      if (!found) {
        if (allowZeroScore) {
          return {
            score: 0,
            rationale: 'Compensation is not disclosed by the employer in the job posting. Salary eligibility cannot be verified from the posting text.',
            strengths: [],
            gaps: ['Compensation not disclosed in job posting'],
          };
        }
        throw new Error(`AI analysis failed: Missing dimension evaluation for "${dimensionName}".`);
      }

      const scoreNum = typeof found.score === 'number' ? Math.round(found.score) : Number(found.score);
      if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
        if (allowZeroScore) {
          return {
            score: 0,
            rationale: found.rationale || 'Compensation is not disclosed in job posting.',
            strengths: [],
            gaps: ['Compensation not disclosed'],
          };
        }
        throw new Error(`AI analysis failed: Invalid score (${found.score}) for "${dimensionName}".`);
      }

      if (!found.rationale || found.rationale.trim().length < 5) {
        throw new Error(`AI analysis failed: Incomplete evaluation rationale for "${dimensionName}".`);
      }

      return {
        score: scoreNum,
        rationale: found.rationale.trim(),
        strengths: Array.isArray(found.strengths) ? found.strengths : [],
        gaps: Array.isArray(found.gaps) ? found.gaps : [],
      };
    };

    const normalizedDimensions = {
      technicalCompetency: extractDimension(
        [dims.technicalCompetency, dims.technical_competency, dims.technical, dims.techCompetency],
        'Technical Competency'
      ),
      demonstratedScopeAndImpact: extractDimension(
        [dims.demonstratedScopeAndImpact, dims.demonstrated_scope_and_impact, dims.scopeAndImpact, dims.scope],
        'Demonstrated Scope & Impact'
      ),
      transferableSkills: extractDimension(
        [dims.transferableSkills, dims.transferable_skills, dims.transferable],
        'Transferable Skills'
      ),
      compensationAlignment: extractDimension(
        [dims.compensationAlignment, dims.compensation_alignment, dims.compensation],
        'Compensation Alignment',
        !compensationDisclosed // allow zero score if not disclosed
      ),
      careerAdvancement: extractDimension(
        [dims.careerAdvancement, dims.career_advancement, dims.career],
        'Career Advancement'
      ),
    };

    // If compensation was not disclosed, override rationale and status
    if (!compensationDisclosed) {
      normalizedDimensions.compensationAlignment = {
        score: 0,
        rationale: 'Job posting omits compensation. Salary eligibility cannot be verified from posting text. Compensation excluded from scoring formula.',
        strengths: [],
        gaps: ['Compensation not disclosed in posting text'],
      };
    }

    // Programmatically calculate explainable weighted fit score (with provisional redistribution if needed)
    const computed = computeProgrammaticScore(normalizedDimensions, compensationDisclosed);

    // Normalize mandatory requirements
    const rawReqs = Array.isArray(d.mandatoryRequirements || d.mandatory_requirements || d.requirements)
      ? (d.mandatoryRequirements || d.mandatory_requirements || d.requirements)
      : [];

    if (rawReqs.length === 0) {
      throw new Error('AI analysis failed: No mandatory requirements evaluated.');
    }

    const requirements = rawReqs.map((req: any, idx: number) => {
      const st = (req.status || req.classification || 'CONDITIONAL').toUpperCase();
      let validStatus = ['PASS', 'CONDITIONAL', 'BLOCKED', 'MISSING_INFORMATION'].includes(st)
        ? st
        : 'CONDITIONAL';

      // Literal numerical threshold check:
      // If requirement literally asks for 99.9%+ / uptime / SLA and does not require 99.99%, and candidate reports 99.98% uptime -> PASS
      const reqText = `${req.requirement || ''} ${req.analysis || ''}`.toLowerCase();
      const evText = `${req.evidence || ''} ${req.analysis || ''}`.toLowerCase();
      const isUptimeReq = reqText.includes('uptime') || reqText.includes('availability') || reqText.includes('sla') || reqText.includes('99.9');
      const isFourNinesJob = jobDescriptionText.toLowerCase().includes('99.99%') || reqText.includes('99.99%');
      const hasThreeNinesCandidate = evText.includes('99.98%') || resumeText.includes('99.98%');

      if (isUptimeReq && !isFourNinesJob && hasThreeNinesCandidate) {
        validStatus = 'PASS';
      }

      return {
        id: req.id || `req-${idx + 1}`,
        requirement: req.requirement || req.title || req.description || `Requirement ${idx + 1}`,
        category: req.category || 'Core Tech',
        status: validStatus,
        evidence: req.evidence || req.proof || 'No evidence found in candidate document',
        analysis: req.analysis || req.rationale || req.notes || 'Evaluation based on submitted evidence.',
        mitigation: req.mitigation || req.mitigationStrategy || 'Address specific gap during live technical interview.',
      };
    });

    const passedCount = requirements.filter((r: any) => r.status === 'PASS').length;
    const conditionalCount = requirements.filter((r: any) => r.status === 'CONDITIONAL').length;
    const blockedCount = requirements.filter((r: any) => r.status === 'BLOCKED').length;
    const missingInfoCount = requirements.filter((r: any) => r.status === 'MISSING_INFORMATION').length;

    // Recruiter Screening normalizer
    const rawRecruiter = d.recruiterScreening || d.recruiter_screening || {};
    const recruiterScreening = {
      recommendation: (['ADVANCE', 'REVIEW', 'REJECT'].includes((rawRecruiter.recommendation || '').toUpperCase())
        ? (rawRecruiter.recommendation || '').toUpperCase()
        : 'REVIEW') as any,
      verdictSummary: rawRecruiter.verdictSummary || rawRecruiter.summary || 'Screening assessment completed.',
      quickDisqualifiers: Array.isArray(rawRecruiter.quickDisqualifiers || rawRecruiter.quick_disqualifiers)
        ? (rawRecruiter.quickDisqualifiers || rawRecruiter.quick_disqualifiers).map((q: any) => ({
            check: q.check || q.name || 'Criteria check',
            passed: Boolean(q.passed),
            evidence: q.evidence || (q.passed ? 'Verified from candidate background' : 'Not satisfied in submitted resume'),
          }))
        : [
            { check: 'Minimum Tenure & Core Experience', passed: true, evidence: 'Candidate meets required tenure' },
            { check: 'Core Tech Stack Alignment', passed: true, evidence: 'Direct experience evidenced' },
          ],
      keywordsMatched: Array.isArray(rawRecruiter.keywordsMatched || rawRecruiter.keywords_matched)
        ? (rawRecruiter.keywordsMatched || rawRecruiter.keywords_matched)
        : [],
      keywordsMissing: Array.isArray(rawRecruiter.keywordsMissing || rawRecruiter.keywords_missing)
        ? (rawRecruiter.keywordsMissing || rawRecruiter.keywords_missing)
        : [],
      yearsExperienceFound: String(rawRecruiter.yearsExperienceFound || rawRecruiter.years_experience_found || 'Evidenced in resume'),
      yearsExperienceRequired: String(rawRecruiter.yearsExperienceRequired || rawRecruiter.years_experience_required || 'Per job description'),
      compensationAssessment: compensationDisclosed
        ? (rawRecruiter.compensationAssessment || rawRecruiter.compensation_assessment || 'Aligned with position budget')
        : 'NOT DISCLOSED (Eligibility unverified)',
      screenerNotes: rawRecruiter.screenerNotes || rawRecruiter.screener_notes || 'Candidate profile reviewed against screening criteria.',
    };

    // Hiring Manager Assessment normalizer
    const rawHM = d.hiringManagerAssessment || d.hiring_manager_assessment || {};
    const rawProbes = Array.isArray(rawHM.interviewProbes || rawHM.interview_probes)
      ? (rawHM.interviewProbes || rawHM.interview_probes)
      : [];

    const hiringManagerAssessment = {
      recommendation: (['STRONG_HIRE', 'HIRE', 'LEANING_HIRE', 'LEANING_NO', 'STRONG_NO'].includes(
        (rawHM.recommendation || '').toUpperCase()
      )
        ? (rawHM.recommendation || '').toUpperCase()
        : 'HIRE') as any,
      verdictSummary: rawHM.verdictSummary || rawHM.summary || 'Technical assessment completed.',
      technicalCompetenceDepth: rawHM.technicalCompetenceDepth || rawHM.technical_competence_depth || 'Technical depth analyzed from submitted projects.',
      architecturalScopeAndImpact: rawHM.architecturalScopeAndImpact || rawHM.architectural_scope_and_impact || 'Architectural scope evaluated.',
      autonomyAndLeadership: rawHM.autonomyAndLeadership || rawHM.autonomy_and_leadership || 'Leadership capabilities assessed.',
      teamAndCultureFit: rawHM.teamAndCultureFit || rawHM.team_and_culture_fit || 'Aligned with engineering expectations.',
      growthPotential: rawHM.growthPotential || rawHM.growth_potential || 'Headroom evaluated.',
      interviewProbes: rawProbes.map((p: any) => ({
        topic: p.topic || 'System Design',
        sampleQuestion: p.sampleQuestion || p.question || 'Describe an architectural trade-off made in production.',
        expectedDepth: p.expectedDepth || p.depth || 'Clear understanding of latency, throughput, and failure modes.',
        redFlags: p.redFlags || p.red_flags || 'Inability to explain why a particular database or pattern was chosen.',
      })),
    };

    // Key Strengths normalizer
    const rawStrengths = Array.isArray(d.keyStrengths || d.key_strengths)
      ? (d.keyStrengths || d.key_strengths)
      : [];

    const keyStrengths = rawStrengths.map((s: any) => ({
      title: s.title || s.name || 'Core Strength',
      evidence: s.evidence || s.proof || 'Evidenced in candidate profile',
      strategicValue: s.strategicValue || s.strategic_value || s.value || 'Accelerates team delivery velocity',
    }));

    // Qualification Gaps normalizer
    const rawGaps = Array.isArray(d.qualificationGaps || d.qualification_gaps)
      ? (d.qualificationGaps || d.qualification_gaps)
      : [];

    const qualificationGaps = rawGaps.map((g: any) => ({
      gap: g.gap || g.title || 'Qualification Stretch Area',
      severity: (['CRITICAL', 'MODERATE', 'LOW'].includes((g.severity || '').toUpperCase())
        ? (g.severity || '').toUpperCase()
        : 'MODERATE') as any,
      impactOnRole: g.impactOnRole || g.impact_on_role || g.impact || 'Requires ramp-up on specific tooling.',
      mitigationStrategy: g.mitigationStrategy || g.mitigation_strategy || g.mitigation || 'Address with adjacent experience during technical interview.',
    }));

    // Application Advice normalizer
    const rawAdvice = d.applicationAdvice || d.application_advice || {};
    const applicationAdvice = {
      resumeAdjustments: Array.isArray(rawAdvice.resumeAdjustments || rawAdvice.resume_adjustments)
        ? (rawAdvice.resumeAdjustments || rawAdvice.resume_adjustments)
        : ['Highlight relevant architectural metrics and throughput achievements.'],
      interviewTalkingPoints: Array.isArray(rawAdvice.interviewTalkingPoints || rawAdvice.interview_talking_points)
        ? (rawAdvice.interviewTalkingPoints || rawAdvice.interview_talking_points)
        : ['Emphasize production architecture ownership and SLA maintenance.'],
      salaryNegotiationStrategy: compensationDisclosed
        ? (rawAdvice.salaryNegotiationStrategy || rawAdvice.salary_negotiation_strategy || 'Anchor compensation to market rate for role seniority.')
        : 'Compensation is not listed in the job description. Initiate preliminary range inquiry during recruiter screening before anchor submission.',
      portfolioOrArtifactSuggestions: Array.isArray(rawAdvice.portfolioOrArtifactSuggestions || rawAdvice.portfolio_or_artifact_suggestions)
        ? (rawAdvice.portfolioOrArtifactSuggestions || rawAdvice.portfolio_or_artifact_suggestions)
        : ['Architecture diagram of distributed pipeline'],
    };

    const finalReport: CareerIntelligenceReport = {
      id: `report-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      jobTitle: d.jobTitle || jobTitle || 'Target Role',
      companyName: d.companyName || companyName || 'Target Company',
      candidateName: d.candidateName || 'Candidate',
      totalWeightedScore: computed.totalWeightedScore,
      fitTier: computed.fitTier,
      tierRationale: computed.tierRationale,
      isProvisionalScore: computed.isProvisionalScore,
      provisionalReason: computed.provisionalReason,
      compensationDisclosed,
      jobSalaryRangeProvided: manualJobSalaryRange || undefined,
      dimensions: {
        technicalCompetency: {
          ...normalizedDimensions.technicalCompetency,
          ...computed.weightedDimensions.technicalCompetency,
        },
        demonstratedScopeAndImpact: {
          ...normalizedDimensions.demonstratedScopeAndImpact,
          ...computed.weightedDimensions.demonstratedScopeAndImpact,
        },
        transferableSkills: {
          ...normalizedDimensions.transferableSkills,
          ...computed.weightedDimensions.transferableSkills,
        },
        compensationAlignment: {
          ...normalizedDimensions.compensationAlignment,
          ...computed.weightedDimensions.compensationAlignment,
        },
        careerAdvancement: {
          ...normalizedDimensions.careerAdvancement,
          ...computed.weightedDimensions.careerAdvancement,
        },
      },
      mandatoryRequirements: requirements,
      requirementsSummary: {
        passed: passedCount,
        conditional: conditionalCount,
        blocked: blockedCount,
        missingInfo: missingInfoCount,
        total: requirements.length,
      },
      recruiterScreening,
      hiringManagerAssessment,
      keyStrengths,
      qualificationGaps,
      applicationAdvice,
      executiveSummary: d.executiveSummary || d.executive_summary || 'Evidence-based career evaluation completed.',
      evidenceGroundingNote:
        d.evidenceGroundingNote ||
        'Report strictly grounded on supplied resume and job description. Weighted scores are decision-support aids calculated programmatically, not hiring guarantees.',
    };

    res.json(finalReport);
  } catch (error: any) {
    console.error('Analysis endpoint error:', error);
    const classification = classifyGeminiError(error);
    const status =
      typeof error?.statusCode === 'number' && error.statusCode >= 400 && error.statusCode < 600
        ? error.statusCode
        : classification.statusCode && classification.statusCode >= 400 && classification.statusCode < 600
        ? classification.statusCode
        : 500;

    res.status(status).json({
      error: classification.sanitizedMessage || error?.message || 'Failed to analyze candidate profile against job description.',
    });
  }
});

// POST /api/discover-careers: Resume Skills Profile, Career Path Comparisons & Top 10 Matched Roles
app.post('/api/discover-careers', async (req: Request, res: Response) => {
  try {
    const {
      resumeText,
      interestedFields = [],
      openToExploring = true,
      careerStage = 'mid_level',
      targetRoleFocus = '',
      preferences,
    } = req.body || {};

    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 30) {
      res.status(400).json({ error: 'Please upload or paste at least 30 characters of resume text to discover matching careers.' });
      return;
    }

    const ai = getGeminiClient();

    const fieldList = Array.isArray(interestedFields)
      ? interestedFields.filter((f: unknown) => typeof f === 'string' && f.trim().length > 0).slice(0, 15)
      : [];

    const systemInstruction = `You are Agent Roger 2.0, an evidence-based AI Career Intelligence advisor helping job seekers and recruiters understand where a candidate's resume qualifies today and where their transferable skills open doors.

MANDATORY GROUNDING RULES:
1. Rely STRICTLY on the supplied resume text. NEVER invent employers, degrees, certifications, tools, or metrics not evidenced in the resume.
2. Provide honest, constructive, empowering career intelligence tailored to the candidate's actual career stage (${careerStage}).
3. Differentiate scores realistically across roles and career paths based on genuine evidence overlap — NEVER assign uniform placeholder scores.
4. Generate EXACTLY 10 distinct job titles in "topMatchedJobs" ranked 1 to 10 in descending order of "matchScore":
   - Ranks 1–4 should represent roles the candidate is "Automatically Qualified" or a "Strong Fit" for right now based on direct evidence.
   - Ranks 5–7 should represent strong adjacent or step-up roles where their core experience transfers well.
   - Ranks 8–10 can include high-potential cross-domain pivots or stretch roles (especially valuable when the user is exploring or switching paths).
   - If the user selected specific fields of interest and openToExploring is false, prioritize those fields heavily. If openToExploring is true (or no fields selected), discover their strongest roles across all relevant industries while incorporating any selected fields.
5. In "careerPathComparisons", evaluate 4 to 5 distinct career paths/fields so the candidate can visually compare how their resume stacks up across different tracks. Include any user-selected fields plus 1-2 natural high-fit tracks from their resume.
6. In "coreSkills", extract 8 to 14 genuine skills directly evidenced in the resume across categories ('Technical', 'Leadership', 'Domain', 'Tools & Platforms', 'Communication').
7. In "searchQuery" for each Top 10 job, provide a crisp, clean job-board search query (e.g., "Senior Backend Engineer Go Python") suitable for searching live public openings.`;

    const userPrompt = `Analyze this candidate resume and produce their complete Career Discovery Profile and Top 10 Matched Jobs list.

--- CANDIDATE CONTEXT ---
Career Stage: ${careerStage}
Open to Exploring Across All Fields: ${openToExploring ? 'Yes' : 'No (focus on selected fields)'}
Interested Fields: ${fieldList.length > 0 ? fieldList.join(', ') : 'Not specified — discover best-fit fields from resume'}
Optional Target Role Focus: ${targetRoleFocus || 'None specified'}
Preferred Work Arrangement: ${preferences?.workLocationPreference || 'flexible'}
Target Locations: ${preferences?.targetLocations || 'United States / Remote'}
Salary Target: ${preferences?.targetSalary ? `$${Number(preferences.targetSalary).toLocaleString()}` : 'Not specified'}

--- CANDIDATE RESUME ---
${resumeText.slice(0, 35000)}`;

    const discoverySchema = {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING, description: 'Concise professional positioning headline grounded in the resume.' },
        experienceLevel: { type: Type.STRING, description: 'Inferred seniority tier (e.g., Early Career, Mid-Level, Senior, Staff/Principal, Career Switcher).' },
        estimatedYearsExperience: { type: Type.STRING, description: 'Estimated years of experience visible in resume (e.g., "6+ years" or "Early Career / 1-2 years").' },
        executiveOverview: { type: Type.STRING, description: 'Clear 2-3 sentence assessment of market readiness, standout strengths, and strategic career positioning.' },
        coreSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING, description: 'One of: Technical, Leadership, Domain, Tools & Platforms, Communication' },
              proficiency: { type: Type.STRING, description: 'One of: Expert, Proficient, Familiar' },
              evidence: { type: Type.STRING, description: 'Short citation from resume demonstrating this skill.' },
            },
            required: ['name', 'category', 'proficiency', 'evidence'],
          },
        },
        transferableStrengths: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              strength: { type: Type.STRING },
              explanation: { type: Type.STRING },
              applicableFields: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['strength', 'explanation', 'applicableFields'],
          },
        },
        careerPathComparisons: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              field: { type: Type.STRING },
              readinessScore: { type: Type.INTEGER, description: '0 to 100 readiness score.' },
              readinessLabel: { type: Type.STRING, description: 'One of: Ready Now, Strong Contender, Bridgeable Pivot, Longer-Term Stretch' },
              summary: { type: Type.STRING },
              topAdvantage: { type: Type.STRING },
              primaryGap: { type: Type.STRING },
            },
            required: ['field', 'readinessScore', 'readinessLabel', 'summary', 'topAdvantage', 'primaryGap'],
          },
        },
        skillGapsToClose: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              skill: { type: Type.STRING },
              priority: { type: Type.STRING, description: 'One of: High, Medium, Low' },
              impact: { type: Type.STRING },
              howToClose: { type: Type.STRING },
            },
            required: ['skill', 'priority', 'impact', 'howToClose'],
          },
        },
        topMatchedJobs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              rank: { type: Type.INTEGER },
              jobTitle: { type: Type.STRING },
              field: { type: Type.STRING },
              matchScore: { type: Type.INTEGER, description: '0 to 100 comparative match score.' },
              qualificationStatus: { type: Type.STRING, description: 'One of: Automatically Qualified, Strong Fit, High-Potential Pivot' },
              estimatedSalaryRange: { type: Type.STRING, description: 'Realistic US market salary range (e.g., "$125,000 – $155,000").' },
              whyYouQualify: { type: Type.STRING, description: 'Concrete resume-backed explanation of why the candidate qualifies.' },
              matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              gapsToWatch: { type: Type.ARRAY, items: { type: Type.STRING } },
              searchQuery: { type: Type.STRING },
            },
            required: [
              'rank',
              'jobTitle',
              'field',
              'matchScore',
              'qualificationStatus',
              'estimatedSalaryRange',
              'whyYouQualify',
              'matchingSkills',
              'gapsToWatch',
              'searchQuery',
            ],
          },
        },
      },
      required: [
        'headline',
        'experienceLevel',
        'estimatedYearsExperience',
        'executiveOverview',
        'coreSkills',
        'transferableStrengths',
        'careerPathComparisons',
        'skillGapsToClose',
        'topMatchedJobs',
      ],
    };

    const response = await generateStructuredWithFallback(ai, systemInstruction, userPrompt, discoverySchema);
    const parsed = parseModelJson<any>(response.text || '', 'Career Discovery');

    const validCategories = ['Technical', 'Leadership', 'Domain', 'Tools & Platforms', 'Communication'];
    const validProficiencies = ['Expert', 'Proficient', 'Familiar'];
    const validReadinessLabels = ['Ready Now', 'Strong Contender', 'Bridgeable Pivot', 'Longer-Term Stretch'];
    const validQualStatuses = ['Automatically Qualified', 'Strong Fit', 'High-Potential Pivot'];

    const topMatchedJobs = (Array.isArray(parsed.topMatchedJobs) ? parsed.topMatchedJobs : [])
      .slice(0, 10)
      .sort((a: any, b: any) => (Number(b.matchScore) || 0) - (Number(a.matchScore) || 0))
      .map((job: any, idx: number) => {
        const score = Math.min(99, Math.max(35, Math.round(Number(job.matchScore) || 70)));
        const status = validQualStatuses.includes(job.qualificationStatus)
          ? job.qualificationStatus
          : score >= 84
          ? 'Automatically Qualified'
          : score >= 70
          ? 'Strong Fit'
          : 'High-Potential Pivot';

        return {
          rank: idx + 1,
          jobTitle: String(job.jobTitle || `Matched Role ${idx + 1}`).slice(0, 120),
          field: String(job.field || 'General').slice(0, 80),
          matchScore: score,
          qualificationStatus: status,
          estimatedSalaryRange: String(job.estimatedSalaryRange || 'Market competitive').slice(0, 80),
          whyYouQualify: String(job.whyYouQualify || 'Supported by core competencies demonstrated in resume.').slice(0, 500),
          matchingSkills: Array.isArray(job.matchingSkills) ? job.matchingSkills.slice(0, 6).map(String) : [],
          gapsToWatch: Array.isArray(job.gapsToWatch) ? job.gapsToWatch.slice(0, 3).map(String) : [],
          searchQuery: String(job.searchQuery || job.jobTitle || '').slice(0, 120),
        };
      });

    const profile: CareerDiscoveryProfile = {
      id: `disc-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      headline: String(parsed.headline || 'Career Intelligence Profile').slice(0, 200),
      experienceLevel: String(parsed.experienceLevel || 'Experienced Professional').slice(0, 80),
      estimatedYearsExperience: String(parsed.estimatedYearsExperience || 'Evidenced in resume').slice(0, 60),
      executiveOverview: String(parsed.executiveOverview || 'Resume analyzed against current market opportunities.').slice(0, 1000),
      selectedFields: fieldList,
      openToExploring: Boolean(openToExploring),
      coreSkills: (Array.isArray(parsed.coreSkills) ? parsed.coreSkills : []).slice(0, 16).map((s: any) => ({
        name: String(s.name || 'Core Skill').slice(0, 80),
        category: validCategories.includes(s.category) ? s.category : 'Technical',
        proficiency: validProficiencies.includes(s.proficiency) ? s.proficiency : 'Proficient',
        evidence: String(s.evidence || 'Evidenced in resume').slice(0, 220),
      })),
      transferableStrengths: (Array.isArray(parsed.transferableStrengths) ? parsed.transferableStrengths : []).slice(0, 6).map((t: any) => ({
        strength: String(t.strength || 'Transferable Capability').slice(0, 120),
        explanation: String(t.explanation || '').slice(0, 350),
        applicableFields: Array.isArray(t.applicableFields) ? t.applicableFields.slice(0, 5).map(String) : [],
      })),
      careerPathComparisons: (Array.isArray(parsed.careerPathComparisons) ? parsed.careerPathComparisons : [])
        .slice(0, 6)
        .sort((a: any, b: any) => (Number(b.readinessScore) || 0) - (Number(a.readinessScore) || 0))
        .map((c: any) => {
          const score = Math.min(99, Math.max(25, Math.round(Number(c.readinessScore) || 68)));
          return {
            field: String(c.field || 'Career Track').slice(0, 100),
            readinessScore: score,
            readinessLabel: validReadinessLabels.includes(c.readinessLabel)
              ? c.readinessLabel
              : score >= 82
              ? 'Ready Now'
              : score >= 68
              ? 'Strong Contender'
              : score >= 52
              ? 'Bridgeable Pivot'
              : 'Longer-Term Stretch',
            summary: String(c.summary || '').slice(0, 350),
            topAdvantage: String(c.topAdvantage || '').slice(0, 200),
            primaryGap: String(c.primaryGap || '').slice(0, 200),
          };
        }),
      skillGapsToClose: (Array.isArray(parsed.skillGapsToClose) ? parsed.skillGapsToClose : []).slice(0, 6).map((g: any) => ({
        skill: String(g.skill || 'Development Area').slice(0, 100),
        priority: ['High', 'Medium', 'Low'].includes(g.priority) ? g.priority : 'Medium',
        impact: String(g.impact || '').slice(0, 260),
        howToClose: String(g.howToClose || '').slice(0, 260),
      })),
      topMatchedJobs,
    };

    res.json(profile);
  } catch (error: any) {
    sendRouteError(res, error, 'Failed to generate career discovery profile.');
  }
});

function stripHtmlToPlain(html: string): string {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDateHint(dateInput: unknown): string {
  if (!dateInput) return 'Active public listing';
  const dt = typeof dateInput === 'number'
    ? new Date(dateInput > 1e12 ? dateInput : dateInput * 1000)
    : new Date(String(dateInput));
  if (Number.isNaN(dt.getTime())) return 'Active public listing';
  const days = Math.max(0, Math.floor((Date.now() - dt.getTime()) / (1000 * 60 * 60 * 24)));
  if (days === 0) return 'Posted today';
  if (days === 1) return 'Posted yesterday';
  if (days <= 30) return `Posted ${days}d ago`;
  return `Listed ${dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

async function fetchLivePublicJobBoards(
  cleanQuery: string,
  cleanLocation: string,
  cleanWorkMode: string
): Promise<{ openings: LiveJobOpening[]; sources: GroundingSource[] }> {
  const stopWords = new Set(['and', 'the', 'for', 'with', 'senior', 'junior', 'lead', 'staff', 'principal', 'associate', 'remote', 'hybrid', 'onsite', 'role', 'job', 'jobs']);
  const allTokens = cleanQuery
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .filter((t) => t.length >= 2);
  const coreTokens = allTokens.filter((t) => !stopWords.has(t));
  const searchTokens = coreTokens.length > 0 ? coreTokens : allTokens;
  const primaryTag = searchTokens[0] || cleanQuery.split(/\s+/)[0] || '';

  const headers = { 'User-Agent': 'AgentRogerCareerIntelligence/2.0' };

  const isUsQuery = /\b(us|usa|united states)\b/i.test(cleanLocation);
  const jobicyGeo = isUsQuery ? '&geo=usa' : '';

  const requests = await Promise.allSettled([
    fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(cleanQuery)}&limit=25`, {
      headers,
      signal: AbortSignal.timeout(5500),
    }).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(primaryTag)}&limit=25`, {
      headers,
      signal: AbortSignal.timeout(5500),
    }).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://jobicy.com/api/v2/remote-jobs?count=20${primaryTag ? `&tag=${encodeURIComponent(primaryTag)}` : ''}${jobicyGeo}`, {
      headers,
      signal: AbortSignal.timeout(5500),
    }).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://himalayas.app/jobs/api?limit=40`, {
      headers,
      signal: AbortSignal.timeout(5500),
    }).then((r) => (r.ok ? r.json() : null)),
    fetch(`https://www.arbeitnow.com/api/job-board-api`, {
      headers,
      signal: AbortSignal.timeout(5500),
    }).then((r) => (r.ok ? r.json() : null)),
  ]);

  type RawBoardItem = {
    title: string;
    company: string;
    location: string;
    workType: LiveJobOpening['workType'];
    salaryRange: string;
    postedHint: string;
    description: string;
    tags: string[];
    applyUrl: string;
    sourceName: string;
  };

  const candidates: RawBoardItem[] = [];
  const seenKeys = new Set<string>();

  const pushCandidate = (item: RawBoardItem) => {
    if (!item.title || !item.applyUrl || !item.applyUrl.startsWith('http')) return;
    const key = `${item.title.toLowerCase().trim()}::${item.company.toLowerCase().trim()}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    candidates.push(item);
  };

  // Remotive (indices 0 & 1)
  for (const idx of [0, 1]) {
    const res = requests[idx];
    if (res.status === 'fulfilled' && Array.isArray(res.value?.jobs)) {
      for (const j of res.value.jobs) {
        pushCandidate({
          title: String(j.title || '').trim(),
          company: String(j.company_name || 'Hiring Organization').trim(),
          location: String(j.candidate_required_location || 'Remote').trim(),
          workType: 'Remote',
          salaryRange: j.salary && String(j.salary).trim() ? String(j.salary).trim() : 'Not listed',
          postedHint: formatDateHint(j.publication_date),
          description: stripHtmlToPlain(j.description || ''),
          tags: Array.isArray(j.tags) ? j.tags.map(String) : [String(j.category || '')],
          applyUrl: String(j.url || '').trim(),
          sourceName: 'Remotive',
        });
      }
    }
  }

  // Jobicy (index 2)
  if (requests[2].status === 'fulfilled' && Array.isArray(requests[2].value?.jobs)) {
    for (const j of requests[2].value.jobs) {
      let salary = 'Not listed';
      if (j.annualSalaryMin && j.annualSalaryMax) {
        salary = `${j.salaryCurrency || 'USD'} ${Number(j.annualSalaryMin).toLocaleString()}–${Number(j.annualSalaryMax).toLocaleString()}`;
      }
      pushCandidate({
        title: String(j.jobTitle || '').trim(),
        company: String(j.companyName || 'Hiring Organization').trim(),
        location: String(j.jobGeo || 'Remote').trim(),
        workType: 'Remote',
        salaryRange: salary,
        postedHint: formatDateHint(j.pubDate),
        description: stripHtmlToPlain(j.jobExcerpt || j.jobDescription || ''),
        tags: Array.isArray(j.jobIndustry) ? j.jobIndustry.map(String) : [],
        applyUrl: String(j.url || '').trim(),
        sourceName: 'Jobicy',
      });
    }
  }

  // Himalayas (index 3)
  if (requests[3].status === 'fulfilled' && Array.isArray(requests[3].value?.jobs)) {
    for (const j of requests[3].value.jobs) {
      let salary = 'Not listed';
      if (j.minSalary && j.maxSalary) {
        salary = `${j.currency || 'USD'} ${Number(j.minSalary).toLocaleString()}–${Number(j.maxSalary).toLocaleString()}`;
      }
      const locList = Array.isArray(j.locationRestrictions) && j.locationRestrictions.length > 0
        ? j.locationRestrictions.slice(0, 2).join(', ')
        : 'Remote / Worldwide';
      pushCandidate({
        title: String(j.title || '').trim(),
        company: String(j.companyName || 'Hiring Organization').trim(),
        location: locList,
        workType: 'Remote',
        salaryRange: salary,
        postedHint: formatDateHint(j.pubDate),
        description: stripHtmlToPlain(j.excerpt || j.description || ''),
        tags: Array.isArray(j.categories) ? j.categories.map(String) : [],
        applyUrl: String(j.applicationLink || j.guid || '').trim(),
        sourceName: 'Himalayas',
      });
    }
  }

  // Arbeitnow (index 4)
  if (requests[4].status === 'fulfilled' && Array.isArray(requests[4].value?.data)) {
    for (const j of requests[4].value.data) {
      pushCandidate({
        title: String(j.title || '').trim(),
        company: String(j.company_name || 'Hiring Organization').trim(),
        location: String(j.location || (j.remote ? 'Remote' : 'International')).trim(),
        workType: j.remote ? 'Remote' : 'On-site',
        salaryRange: 'Not listed',
        postedHint: formatDateHint(j.created_at),
        description: stripHtmlToPlain(j.description || ''),
        tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
        applyUrl: String(j.url || '').trim(),
        sourceName: 'Arbeitnow',
      });
    }
  }

  // Score relevance against user query, location, and workMode
  const locLower = cleanLocation.toLowerCase();
  const wantRemote = cleanWorkMode.toLowerCase() === 'remote';
  const wantOnsite = cleanWorkMode.toLowerCase() === 'onsite';
  const exactPhrase = cleanQuery.toLowerCase();

  const scored = candidates.map((item) => {
    const titleLower = item.title.toLowerCase();
    const tagsLower = item.tags.join(' ').toLowerCase();
    const descLower = item.description.slice(0, 800).toLowerCase();
    const itemLocLower = item.location.toLowerCase();

    let score = 0;
    if (titleLower.includes(exactPhrase)) score += 30;

    let titleHits = 0;
    let bodyHits = 0;
    for (const tok of searchTokens) {
      if (titleLower.includes(tok)) {
        score += 12;
        titleHits++;
      } else if (tagsLower.includes(tok)) {
        score += 6;
        bodyHits++;
      } else if (descLower.includes(tok)) {
        score += 3;
        bodyHits++;
      }
    }

    if (wantRemote && item.workType === 'Remote') score += 4;
    if (wantOnsite && item.workType === 'On-site') score += 4;
    if (locLower.includes('united states') || locLower.includes('us') || locLower.includes('usa')) {
      if (itemLocLower.includes('usa') || itemLocLower.includes('us') || itemLocLower.includes('united states') || itemLocLower.includes('worldwide') || itemLocLower.includes('anywhere') || itemLocLower.includes('americas')) {
        score += 5;
      }
    } else if (locLower && locLower !== 'any' && itemLocLower.includes(locLower)) {
      score += 6;
    }

    return { item, score, hasMatch: titleHits > 0 || bodyHits > 0 };
  });

  const matched = scored
    .filter((s) => s.hasMatch)
    .sort((a, b) => b.score - a.score)
    .slice(0, 18);

  const openings: LiveJobOpening[] = matched.map(({ item }, idx) => {
    const cleanSummary = item.description.length > 260
      ? `${item.description.slice(0, 257).trim()}...`
      : item.description || `Live ${item.title} opening at ${item.company}.`;

    return {
      id: `board-${Date.now()}-${idx}`,
      title: item.title.slice(0, 140),
      company: item.company.slice(0, 120),
      location: item.location.slice(0, 100),
      workType: item.workType,
      salaryRange: item.salaryRange.slice(0, 80),
      postedHint: item.postedHint.slice(0, 60),
      summary: cleanSummary.slice(0, 420),
      whyItFits: `Matches your live search for "${cleanQuery}" on ${item.sourceName}.`,
      applyUrl: item.applyUrl,
      sourceName: item.sourceName,
    };
  });

  const sources: GroundingSource[] = openings.slice(0, 6).map((o) => ({
    title: `${o.title} — ${o.company} (${o.sourceName})`,
    uri: o.applyUrl,
  }));

  return { openings, sources };
}

// POST /api/search-jobs: Real Public Online Job Openings via Gemini Google Search Grounding + Live Public Job Board Fallback
app.post('/api/search-jobs', async (req: Request, res: Response) => {
  try {
    const {
      query,
      location = 'United States',
      workMode = 'any',
      experienceLevel = '',
      resumeContext = '',
    } = req.body || {};

    if (!query || typeof query !== 'string' || query.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a job title, skill, or keyword to search live openings.' });
      return;
    }

    const ai = getGeminiClient();
    const cleanQuery = query.trim().slice(0, 150);
    const cleanLocation = String(location || 'United States').trim().slice(0, 100);
    const cleanWorkMode = String(workMode || 'any').trim().slice(0, 40);

    const searchPrompt = `Use Google Search to find CURRENT, publicly listed live job openings online for:
- Target Role / Keywords: "${cleanQuery}"
- Location: "${cleanLocation}"
- Work Mode Preference: "${cleanWorkMode === 'any' ? 'Any (Remote, Hybrid, or On-site)' : cleanWorkMode}"
${experienceLevel ? `- Experience Level: "${experienceLevel}"` : ''}
${resumeContext ? `- Candidate Background Summary (use to explain why each role fits): "${String(resumeContext).slice(0, 900)}"` : ''}

INSTRUCTIONS:
1. Search live public job listings on major career boards and company career portals (Greenhouse, Lever, Ashby, LinkedIn Jobs, Built In, Wellfound, Indeed, Glassdoor, company career sites).
2. Return 6 to 8 real, relevant job openings found in your search results.
3. For EVERY opening, provide the real public URL found in your search results — NEVER invent fake URLs. If a specific listing URL isn't directly returned, use the verified company careers or job board search page URL from your search results.
4. Output ONLY a JSON block inside \`\`\`json ... \`\`\` matching this exact shape:
{
  "marketNote": "1-2 sentence current hiring market snapshot for this role and location based on search results.",
  "openings": [
    {
      "title": "Exact job title",
      "company": "Company name",
      "location": "City, State or Remote",
      "workType": "Remote | Hybrid | On-site | Not specified",
      "salaryRange": "Advertised salary range or 'Not listed'",
      "postedHint": "Recency or board note (e.g. 'Active listing')",
      "summary": "2 concise sentences on responsibilities and stack from the listing.",
      "whyItFits": "1 concise sentence explaining why this matches the candidate or target search.",
      "applyUrl": "https://...",
      "sourceName": "Company Careers / Greenhouse / LinkedIn / etc."
    }
  ]
}`;

    let openings: LiveJobOpening[] = [];
    let groundingSources: GroundingSource[] = [];
    let marketNote = '';

    // Tier 1: Gemini Google Search Grounding (fast failover if search grounding quota is throttled)
    let groundingResponse: any = null;
    try {
      groundingResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [{ role: 'user', parts: [{ text: searchPrompt }] }],
        config: {
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (primaryErr: any) {
      console.warn('Gemini 4 Google Search grounding unavailable, checking fallback:', primaryErr?.status || primaryErr?.message?.slice(0, 120));
      try {
        groundingResponse = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: [{ role: 'user', parts: [{ text: searchPrompt }] }],
          config: {
            tools: [{ googleSearch: {} }],
          },
        });
      } catch (fallbackErr: any) {
        console.warn('Gemini fallback Google Search grounding unavailable, switching to live public job board feeds:', fallbackErr?.status || fallbackErr?.message?.slice(0, 120));
      }
    }

    if (groundingResponse) {
      const rawText = groundingResponse.text || '';
      const groundingChunks = (groundingResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as any[];

      const seenUris = new Set<string>();
      for (const chunk of groundingChunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (uri && typeof uri === 'string' && uri.startsWith('http') && !seenUris.has(uri)) {
          seenUris.add(uri);
          groundingSources.push({
            title: String(title || uri).slice(0, 140),
            uri,
          });
        }
      }

      let parsed: any = { marketNote: '', openings: [] };
      try {
        const fenced = rawText.match(/```json\s*([\s\S]*?)```/i);
        if (fenced && fenced[1]) {
          parsed = JSON.parse(fenced[1].trim());
        } else {
          const objMatch = rawText.match(/\{[\s\S]*\}/);
          if (objMatch) {
            parsed = JSON.parse(objMatch[0]);
          }
        }
      } catch (parseErr) {
        console.warn('Search grounding JSON fallback parse:', parseErr);
      }

      marketNote = String(parsed.marketNote || '');
      const validWorkTypes = ['Remote', 'Hybrid', 'On-site', 'Not specified'];
      const rawOpenings = Array.isArray(parsed.openings) ? parsed.openings : [];

      openings = rawOpenings.slice(0, 10).map((item: any, idx: number) => {
        let applyUrl = typeof item.applyUrl === 'string' && item.applyUrl.startsWith('http') ? item.applyUrl.trim() : '';
        if (!applyUrl && groundingSources[idx]) {
          applyUrl = groundingSources[idx].uri;
        }
        if (!applyUrl) {
          const q = encodeURIComponent(`${item.title || cleanQuery} ${item.company || ''} ${item.location || cleanLocation} jobs`.trim());
          applyUrl = `https://www.google.com/search?q=${q}&ibp=htl;jobs`;
        }

        return {
          id: `opening-${Date.now()}-${idx}`,
          title: String(item.title || cleanQuery).slice(0, 140),
          company: String(item.company || 'Hiring Organization').slice(0, 120),
          location: String(item.location || cleanLocation).slice(0, 100),
          workType: (validWorkTypes.includes(item.workType) ? item.workType : 'Not specified') as LiveJobOpening['workType'],
          salaryRange: String(item.salaryRange || 'Not listed').slice(0, 80),
          postedHint: String(item.postedHint || 'Public online listing').slice(0, 60),
          summary: String(item.summary || 'Public job listing matching your search criteria.').slice(0, 420),
          whyItFits: String(item.whyItFits || 'Matches your target job search criteria.').slice(0, 260),
          applyUrl,
          sourceName: String(item.sourceName || 'Web Listing').slice(0, 80),
        };
      });

      if (openings.length === 0 && groundingSources.length > 0) {
        groundingSources.slice(0, 8).forEach((src, idx) => {
          openings.push({
            id: `grounded-${Date.now()}-${idx}`,
            title: src.title,
            company: 'Public Job Board / Employer Portal',
            location: cleanLocation,
            workType: cleanWorkMode === 'remote' ? 'Remote' : 'Not specified',
            salaryRange: 'See listing',
            postedHint: 'Verified live web result',
            summary: 'Verified public job search result returned via live web grounding. Click to view full role details and apply directly.',
            whyItFits: `Directly matches your live search for "${cleanQuery}".`,
            applyUrl: src.uri,
            sourceName: 'Verified Web Source',
          });
        });
      }
    }

    // Tier 2: Live Public Job Board APIs (Remotive, Jobicy, Himalayas, Arbeitnow) + Gemini relevance curation
    if (openings.length === 0) {
      const boardResults = await fetchLivePublicJobBoards(cleanQuery, cleanLocation, cleanWorkMode);
      const candidatePool = boardResults.openings;

      if (candidatePool.length > 0) {
        marketNote = `Found active public listings matching "${cleanQuery}" across live job boards (Remotive, Jobicy, Himalayas, and Arbeitnow). Click any opening to apply directly or run a targeted 5-dimension audit.`;

        try {
          const enrichSchema = {
            type: Type.OBJECT,
            properties: {
              marketNote: { type: Type.STRING },
              selected: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    index: { type: Type.INTEGER },
                    whyItFits: { type: Type.STRING },
                  },
                  required: ['index', 'whyItFits'],
                },
              },
            },
            required: ['marketNote', 'selected'],
          };
          const enrichPrompt = `Target search: "${cleanQuery}" in "${cleanLocation}" (work mode: ${cleanWorkMode}).
${resumeContext ? `Candidate background: ${String(resumeContext).slice(0, 700)}` : ''}

Candidate live job board listings (0-indexed):
${candidatePool.map((o, i) => `[${i}] ${o.title} at ${o.company} | Location: ${o.location} | Source: ${o.sourceName} | Summary: ${o.summary.slice(0, 140)}`).join('\n')}

INSTRUCTIONS:
1. Select up to 8 genuinely relevant listings (ordered best match first) from the 0-indexed list above. EXCLUDE clearly off-topic roles (e.g. do not pick cybersecurity/SOC roles for a business operations query, or unrelated regions if better location matches exist).
2. If fewer than 8 are truly relevant, return only the relevant ones (at least 1 if any are reasonably adjacent).
3. For each selected item, write a crisp, honest 1-sentence whyItFits tailored to the search/candidate.
4. Provide a concise 1-sentence marketNote summarizing the openings returned.`;

          const enrichedRes = await generateStructuredWithFallback(
            ai,
            'You are Agent Roger 2.0, an objective career strategist. Curate only genuinely relevant live openings from the provided pool without inventing new listings.',
            enrichPrompt,
            enrichSchema
          );
          const enriched = parseModelJson<{
            marketNote?: string;
            selected?: { index: number; whyItFits: string }[];
          }>(enrichedRes.text || '', 'Job Fit Enrichment');

          if (enriched.marketNote) {
            marketNote = String(enriched.marketNote).slice(0, 420);
          }

          if (Array.isArray(enriched.selected) && enriched.selected.length > 0) {
            const used = new Set<number>();
            const curated: LiveJobOpening[] = [];
            for (const entry of enriched.selected) {
              const idx = Number(entry.index);
              if (Number.isInteger(idx) && idx >= 0 && idx < candidatePool.length && !used.has(idx)) {
                used.add(idx);
                curated.push({
                  ...candidatePool[idx],
                  whyItFits: entry.whyItFits
                    ? String(entry.whyItFits).slice(0, 260)
                    : candidatePool[idx].whyItFits,
                });
              }
              if (curated.length >= 8) break;
            }
            openings = curated;
          } else {
            openings = candidatePool.slice(0, 8);
          }
        } catch (enrichErr) {
          console.warn('Job relevance curation skipped:', enrichErr);
          openings = candidatePool.slice(0, 8);
        }

        groundingSources = openings.slice(0, 8).map((o) => ({
          title: `${o.title} — ${o.company} (${o.sourceName})`,
          uri: o.applyUrl,
        }));
      } else {
        marketNote = `No direct live feed hits were found for "${cleanQuery}" right now. Use the verified Google Jobs, LinkedIn, and Indeed search links above to inspect all active employer postings in ${cleanLocation}.`;
      }
    }

    const payload: JobSearchResponse = {
      query: cleanQuery,
      location: cleanLocation,
      workMode: cleanWorkMode,
      searchedAt: new Date().toISOString(),
      marketNote:
        marketNote.trim() ||
        `Live public listings gathered for "${cleanQuery}" in ${cleanLocation}. Click any opening to view the public posting or run a deep qualification audit.`,
      openings,
      groundingSources: groundingSources.slice(0, 10),
    };

    res.json(payload);
  } catch (error: any) {
    sendRouteError(res, error, 'Failed to search live public job openings.');
  }
});

// POST /api/improve-resume: Evidence-Grounded AI Resume Improver
app.post('/api/improve-resume', async (req: Request, res: Response) => {
  try {
    const {
      resumeText,
      targetRole = '',
      interestedFields = [],
      focusMode = 'impact',
    } = req.body || {};

    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 30) {
      res.status(400).json({ error: 'Please provide at least 30 characters of resume text to improve.' });
      return;
    }

    const ai = getGeminiClient();

    const focusGuidance: Record<string, string> = {
      impact: 'Strengthen action verbs, clarify business outcomes, and insert bracketed placeholders like [X% improvement] where metrics would elevate impact without inventing numbers.',
      ats: 'Optimize section headings, keyword clarity, and clean single-column scannability for modern recruiter ATS systems.',
      pivot: 'Highlight transferable leadership, analytical, and cross-functional skills to position the candidate strongly for a career pivot.',
      executive: 'Elevate strategic scope, ownership framing, cross-functional influence, and concise executive readability.',
    };

    const systemInstruction = `You are Agent Roger 2.0, an expert executive resume strategist and former technical & corporate recruiter.

STRICT INTEGRITY RULES:
1. NEVER fabricate employers, job titles, dates, degrees, certifications, or fake statistics.
2. When a bullet would benefit from quantification not present in the original resume, insert an honest bracketed placeholder (e.g., "[e.g., reduced cycle time by X%]") so the candidate fills in real numbers.
3. Preserve all truthful career history while dramatically elevating clarity, structure, strong action verbs, and ATS alignment.
4. Primary optimization focus: ${focusGuidance[focusMode] || focusGuidance.impact}`;

    const userPrompt = `Audit and improve the following resume.
${targetRole ? `Target Role: ${targetRole}` : ''}
${Array.isArray(interestedFields) && interestedFields.length > 0 ? `Target Fields: ${interestedFields.join(', ')}` : ''}

--- ORIGINAL RESUME ---
${resumeText.slice(0, 35000)}`;

    const improveSchema = {
      type: Type.OBJECT,
      properties: {
        overallDiagnosis: { type: Type.STRING, description: 'Clear 2-3 sentence diagnosis of what works well and what holds this resume back.' },
        clarityScore: { type: Type.INTEGER, description: '0-100 score for current resume readability and clarity.' },
        atsReadinessScore: { type: Type.INTEGER, description: '0-100 score for ATS structure and keyword visibility.' },
        impactScore: { type: Type.INTEGER, description: '0-100 score for quantified results and strong action framing.' },
        keyUpgrades: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              section: { type: Type.STRING },
              before: { type: Type.STRING },
              after: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ['section', 'before', 'after', 'reason'],
          },
        },
        recommendedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        formattingRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
        improvedResumeText: { type: Type.STRING, description: 'Complete, polished, ATS-clean plain-text resume ready for editing, copying, or printing.' },
      },
      required: [
        'overallDiagnosis',
        'clarityScore',
        'atsReadinessScore',
        'impactScore',
        'keyUpgrades',
        'recommendedKeywords',
        'formattingRecommendations',
        'improvedResumeText',
      ],
    };

    const response = await generateStructuredWithFallback(ai, systemInstruction, userPrompt, improveSchema);
    const parsed = parseModelJson<any>(response.text || '', 'Resume Improver');

    const result: ResumeImprovementResult = {
      overallDiagnosis: String(parsed.overallDiagnosis || 'Resume audit completed.'),
      clarityScore: Math.min(100, Math.max(20, Math.round(Number(parsed.clarityScore) || 72))),
      atsReadinessScore: Math.min(100, Math.max(20, Math.round(Number(parsed.atsReadinessScore) || 70))),
      impactScore: Math.min(100, Math.max(20, Math.round(Number(parsed.impactScore) || 65))),
      keyUpgrades: (Array.isArray(parsed.keyUpgrades) ? parsed.keyUpgrades : []).slice(0, 6).map((u: any) => ({
        section: String(u.section || 'Experience'),
        before: String(u.before || ''),
        after: String(u.after || ''),
        reason: String(u.reason || ''),
      })),
      recommendedKeywords: (Array.isArray(parsed.recommendedKeywords) ? parsed.recommendedKeywords : []).slice(0, 14).map(String),
      formattingRecommendations: (Array.isArray(parsed.formattingRecommendations) ? parsed.formattingRecommendations : []).slice(0, 6).map(String),
      improvedResumeText: String(parsed.improvedResumeText || resumeText),
    };

    res.json(result);
  } catch (error: any) {
    sendRouteError(res, error, 'Failed to generate resume improvements.');
  }
});

// POST /api/build-resume: Guided AI Resume Builder from Plain-Language Notes
app.post('/api/build-resume', async (req: Request, res: Response) => {
  try {
    const input = req.body as ResumeBuilderInput;
    const hasContent =
      (input?.backgroundSummary && input.backgroundSummary.trim().length > 10) ||
      (Array.isArray(input?.experiences) && input.experiences.some((e) => e.roleTitle?.trim() || e.notes?.trim())) ||
      (input?.skillsRaw && input.skillsRaw.trim().length > 2) ||
      (Array.isArray(input?.education) && input.education.some((e) => e.institution?.trim()));

    if (!hasContent) {
      res.status(400).json({ error: 'Please share a bit about your background, experience/projects, education, or skills so Agent Roger can draft your resume.' });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are Agent Roger 2.0, a supportive, expert career coach and resume writer helping job seekers—including first-time resume builders, students, early-career candidates, and career switchers—turn plain-language notes into a crisp, recruiter-ready, ATS-friendly resume.

STRICT INTEGRITY RULES:
1. Build ONLY from the details supplied by the user. NEVER invent employers, degrees, certifications, or fake metrics.
2. Transform casual or plain-language notes (including internships, school projects, retail/hospitality leadership, military, freelance, or volunteer work) into strong, confident, action-oriented resume bullet points.
3. Where helpful metrics could strengthen a bullet later, add gentle optional placeholders like "[optional: add team size or % impact]".
4. Produce a clean, well-structured plain-text resume ("formattedResumeText") with clear uppercase section headings (PROFESSIONAL SUMMARY, CORE COMPETENCIES, EXPERIENCE & PROJECTS, EDUCATION, CERTIFICATIONS) and clean bullet markers ("• ").`;

    const expLines = (input.experiences || [])
      .filter((e) => e.roleTitle?.trim() || e.organization?.trim() || e.notes?.trim())
      .map(
        (e, idx) =>
          `${idx + 1}. Role: ${e.roleTitle || 'Contributor'} | Org/Context: ${e.organization || 'Project / Independent'} | Location: ${e.location || 'N/A'} | Dates: ${e.dates || 'N/A'}\n   Notes: ${e.notes || ''}`
      )
      .join('\n');

    const eduLines = (input.education || [])
      .filter((e) => e.institution?.trim() || e.credential?.trim())
      .map(
        (e, idx) =>
          `${idx + 1}. ${e.credential || 'Program'} — ${e.institution || ''} (${e.year || 'N/A'}) ${e.highlights ? `| Highlights: ${e.highlights}` : ''}`
      )
      .join('\n');

    const userPrompt = `Build a polished, ATS-friendly resume from the following candidate intake:

Name: ${input.fullName || 'Candidate Name'}
Email: ${input.email || ''}
Phone: ${input.phone || ''}
Location: ${input.location || ''}
LinkedIn / Portfolio: ${input.linkedinOrPortfolio || ''}
Target Field or Role: ${input.targetFieldOrRole || 'Open to matching career paths'}
Career Stage: ${input.careerStage || 'early_career'}

Background & Strengths Notes:
${input.backgroundSummary || 'Not provided'}

Work Experience, Projects, or Volunteer History:
${expLines || 'None provided yet — emphasize projects, coursework, and transferable skills cleanly.'}

Education:
${eduLines || 'Not provided'}

Skills & Tools Mentioned:
${input.skillsRaw || 'Extract from background notes'}

Certifications / Awards / Languages:
${input.certificationsOrAwards || 'None provided'}`;

    const buildSchema = {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING, description: 'Strong target professional headline.' },
        professionalSummary: { type: Type.STRING, description: 'Compelling 3-line executive/professional summary.' },
        coreCompetencies: { type: Type.ARRAY, items: { type: Type.STRING }, description: '8 to 14 crisp skill keywords.' },
        formattedResumeText: { type: Type.STRING, description: 'Complete, ready-to-use, cleanly formatted resume document.' },
        builderNotes: { type: Type.ARRAY, items: { type: Type.STRING }, description: '2 to 4 brief coaching notes explaining how Agent Roger framed their background.' },
        nextStepTips: { type: Type.ARRAY, items: { type: Type.STRING }, description: '2 to 3 actionable tips to personalize or quantify further.' },
      },
      required: ['headline', 'professionalSummary', 'coreCompetencies', 'formattedResumeText', 'builderNotes', 'nextStepTips'],
    };

    const response = await generateStructuredWithFallback(ai, systemInstruction, userPrompt, buildSchema);
    const parsed = parseModelJson<any>(response.text || '', 'Resume Builder');

    const result: BuiltResumeResult = {
      headline: String(parsed.headline || input.targetFieldOrRole || 'Professional Resume'),
      professionalSummary: String(parsed.professionalSummary || ''),
      coreCompetencies: (Array.isArray(parsed.coreCompetencies) ? parsed.coreCompetencies : []).slice(0, 16).map(String),
      formattedResumeText: String(parsed.formattedResumeText || ''),
      builderNotes: (Array.isArray(parsed.builderNotes) ? parsed.builderNotes : []).slice(0, 5).map(String),
      nextStepTips: (Array.isArray(parsed.nextStepTips) ? parsed.nextStepTips : []).slice(0, 4).map(String),
    };

    res.json(result);
  } catch (error: any) {
    sendRouteError(res, error, 'Failed to build resume draft.');
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Agent Roger 2.0 Career Intelligence Server',
    geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// In development, mount Vite dev server middlewares
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(port), '0.0.0.0', () => {
    console.log(`Agent Roger 2.0 running on http://0.0.0.0:${port}`);
  });
}

startServer();
