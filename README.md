# Agent Roger 2.0 — AI Career Intelligence

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-cyan.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![Google Gemini API](https://img.shields.io/badge/Gemini_API-@google/genai-4285F4.svg)](https://ai.google.dev/)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-green.svg)](https://opensource.org/licenses/Apache-2.0)

> **Evidence-based AI career intelligence engine** evaluating candidate qualifications against job descriptions through strict factual verification, dual Recruiter/Hiring Manager perspectives, and an explainable, programmatic weighted fit scoring system.

---

## 🌟 Overview

Job applications often suffer from opaque recruiter filters, generic resume-parsing tools that hallucinate missing qualifications, and misleading match scores that equate keyword density with hiring probability.

**Agent Roger 2.0** provides an objective, evidence-based decision-support platform designed for job seekers and engineering leaders. Built with a modern slate/navy aesthetic, Agent Roger extracts explicit mandatory requirements from job postings, checks claims directly against verbatim candidate evidence, computes an explainable 5-dimension weighted score, and delivers actionable, tailored career strategies.

---

## 🚀 Key Capabilities

### 1. Multi-Format Resume Ingestion
- **Document Support:** Upload `.pdf`, `.docx`, `.txt`, `.md`, or paste resume text directly.
- **Safe Text Extraction:** Powered by server-side `pdf-parse` and `mammoth` with 10MB payload size validation.
- **Editable Preview:** Inspect and fine-tune extracted resume text prior to running analysis.

### 2. Explainable 5-Dimension Weighted Fit Model
Scores are calculated programmatically on the server—never treated as a black-box hiring probability:

| Dimension | Standard Weight | Evaluation Focus |
|:---|:---:|:---|
| **Technical Competency** | **30%** | Programming languages, core frameworks, distributed systems, and domain tooling. |
| **Demonstrated Scope & Impact** | **25%** | Verifiable business scale, throughput metrics (QPS), cost savings, latency reductions, and team size. |
| **Transferable Skills** | **15%** | Cross-functional alignment, RFC standards, architecture governance, and adaptability. |
| **Compensation Alignment** | **15%** | Stated candidate target/minimum salary compared strictly against employer budget. |
| **Career Advancement** | **15%** | Alignment with stated trajectory goals (e.g. Staff leadership, cloud migration). |

### 3. Independent Compensation & Provisional Scoring
- **Independent Evaluation:** Compensation alignment is calculated strictly between candidate expectations and employer budget—never lowered due to technical gaps or lack of seniority.
- **Provisional Fit Score:** When a job posting omits salary data, Agent Roger does **not** hallucinate or fabricate market rates. Compensation is marked **`NOT DISCLOSED`**, and the score is computed by proportionally redistributing weights across the 4 verified dimensions:
  $$\text{Tech} = \frac{30}{85} \approx 35.3\% \quad \text{Scope} = \frac{25}{85} \approx 29.4\% \quad \text{Transferable} = \frac{15}{85} \approx 17.6\% \quad \text{Career} = \frac{15}{85} \approx 17.6\%$$
- **Manual Compensation Override:** Users can enter verified recruiter-provided salary ranges to calculate full 5-dimension scores on demand.

### 4. Literal Numerical Threshold & SLA Accuracy
- Evaluates numerical thresholds literally according to explicit job criteria.
- A documented 99.98% uptime satisfies a **`99.9%+ uptime`** requirement (**PASS**).
- If the posting explicitly specifies **`99.99% (Four Nines)`**, a 99.98% track record is classified as **`CONDITIONAL`**, highlighting the exact annual downtime difference (~105 minutes/year vs ~53 minutes/year, a 52-minute gap) with mitigation strategies.

### 5. Strict Qualification Grounding
- **Evidence-Based Phrasing:** Unmentioned skills are accurately described as *"No evidence of [skill] provided in candidate resume"* rather than asserting unproven negatives like *"Candidate has zero years of experience"*.
- **Classification Discipline:**
  - **`PASS`**: Verifiable direct evidence in resume satisfies or exceeds criteria.
  - **`CONDITIONAL`**: Partial match, adjacent domain experience, or minor shortfall with viable mitigation.
  - **`BLOCKED`**: Hard eligibility failures (e.g., requires 5+ years backend and candidate only has 1 year total work history).
  - **`MISSING_INFORMATION`**: Qualification cannot be determined from submitted materials.

### 6. Dual-Perspective Screenings
- **Recruiter Screening:** Fast disqualifier checks, ATS matched/missing keywords, tenure verification, and screening recommendations (`ADVANCE`, `REVIEW`, `REJECT`).
- **Hiring Manager Assessment:** Production depth, architectural trade-offs, engineering autonomy, and 3–5 targeted technical interview probes with sample questions, expected senior depth, and red flags.

### 7. Strategic Playbook & Multi-Format Export
- Actionable resume bullet optimizations (preserving authentic history without deleting relevant roles).
- High-leverage interview talking points and compensation negotiation scripts.
- Multi-format dossier export: **Copy Markdown**, **Download `.md`**, **Download `.json`**, or generate **Print/PDF** reports.

---

## 🛠️ Architecture & Tech Stack

```
Agent Roger 2.0
├── Client (Vite + React 19 + Tailwind CSS v4)
│   ├── Header & Preset Switcher
│   ├── Preferences Modal (Salary, Work Location, Flexibility)
│   ├── InputSection (PDF / DOCX Upload & Live Preview)
│   ├── FitScoreCard & Radial Gauge
│   ├── DimensionBreakdown (Programmatic Weights & Formula)
│   ├── RequirementsMatrix (PASS / CONDITIONAL / BLOCKED / MISSING_INFO)
│   ├── DualPerspectiveAssessments (Recruiter vs Hiring Manager)
│   ├── StrengthsAndGaps (Evidence-backed Strengths & Severity Gaps)
│   ├── ApplicationAdviceCard (Tactical Playbook)
│   └── ExportModal (Markdown, JSON, Print)
│
└── Server (Node.js + Express + tsx)
    ├── /api/parse-document (Safe PDF & DOCX text extraction via pdf-parse & mammoth)
    ├── /api/analyze (Server-side Gemini API invocation with prompt-grounded schema)
    └── /api/health (Service & API Key health check)
```

- **Runtime & Language:** Node.js (v20+), TypeScript 5.x
- **Frontend:** React 19, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React icons
- **Backend Server:** Express 4.21, `tsx` runtime
- **Document Parsers:** `pdf-parse`, `mammoth` (Word/DOCX)
- **AI Engine:** Google Gemini API (`gemini-3.1-flash-lite` primary with `gemini-3.8-flash` resilience fallback) via the modern `@google/genai` TypeScript SDK
- **Security:** Zero client-side API keys; all Gemini inference is executed server-side.

---

## 📦 Getting Started

### Prerequisites
- Node.js 20.x or higher
- npm 9.x or higher
- A Google Gemini API Key ([Google AI Studio](https://aistudio.google.com/))

### 1. Clone the Repository
```bash
git clone https://github.com/NatZarCreates/agent-roger-ai-career-intelligence-v2.git
cd agent-roger-ai-career-intelligence-v2
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy the example environment file and add your Gemini API key:
```bash
cp .env.example .env
```
Edit `.env`:
```env
GEMINI_API_KEY="your_actual_gemini_api_key_here"
PORT=3000
```

### 4. Start the Application
Start the full-stack Express + Vite development server:
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 🧪 Built-in Test Presets

Agent Roger 2.0 includes 3 realistic pre-configured scenarios accessible directly from the header:

1. **Staff AI Platform Engineer (Strong Match ~86–91 / 100)**
   - Candidate: Senior AI/Backend Engineer (Alex Mercer) with 7+ years in Go, Python, GKE, RAG, and Milvus.
   - Highlights high technical alignment and tests literal SLA thresholds.
2. **Principal Cloud Solutions Architect (Competitive Stretch ~65–72 / 100)**
   - Candidate: Senior Cloud Engineer (Jordan Vance) with AWS/GCP and Terraform experience.
   - Tests multi-cloud (Azure) gaps and C-suite architectural governance criteria.
3. **Senior MLOps & Distributed Systems (Pivot Mismatch with High Comp Alignment ~29–35 / 100)**
   - Candidate: Data Analyst (Taylor Morgan) with SQL/Tableau/Pandas applying to senior systems engineering.
   - **Crucial Test:** Candidate salary expectations ($165k target vs $170k–$210k role) receive a **95/100 Compensation Alignment score**, demonstrating that compensation is evaluated strictly independent of technical competency blockers.

---

## 🔒 Privacy & Data Ethics

- **Zero Persistent Application Storage:** Evaluated resumes and job postings are processed in-memory for the duration of the analysis request and are never stored in an application database or retained on persistent disk storage.
- **Client-Side Resume Anonymization:** Enables client-side redaction of candidate names, emails, phone numbers, LinkedIn/GitHub profiles, personal websites, and street addresses prior to transmission.
- **Decision-Support Boundary:** Scores indicate qualification alignment depth based on submitted evidence—they are not statistical hiring guarantees or automated employment decisions.
- **No Hallucinated Credentials:** The system never recommends fabricating qualifications or deleting legitimate work experience.

---

## 📄 License

This project is licensed under the [Apache License 2.0](LICENSE).
