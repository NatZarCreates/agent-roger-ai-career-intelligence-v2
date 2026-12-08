# Agent Roger 2.0 — AI Career Intelligence

[![TypeScript](https://img.shields.io/badge/TypeScript-7.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-cyan.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![Google Gemini API](https://img.shields.io/badge/Gemini_API-@google/genai-4285F4.svg)](https://ai.google.dev/)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-green.svg)](https://opensource.org/licenses/Apache-2.0)

> **Evidence-based AI career intelligence workspace** helping candidates discover aligned career paths, search geographically eligible live job openings, refine or build truthful resumes, and evaluate target postings through dual Recruiter/Hiring Manager perspectives and a programmatic weighted fit model.

**Author:** Natalie Zarillo  
**License:** [Apache License 2.0](LICENSE)

---

## Table of Contents

1. [Project Overview & Problem Statement](#project-overview--problem-statement)
2. [Current Features](#current-features)
3. [Technical Architecture & AI Workflow](#technical-architecture--ai-workflow)
4. [Evidence-Grounded Scoring Methodology](#evidence-grounded-scoring-methodology)
5. [Installation & Configuration](#installation--configuration)
6. [Environment Variables](#environment-variables)
7. [Automated Validation Results](#automated-validation-results)
8. [Known Limitations & Dependency Security Advisories](#known-limitations--dependency-security-advisories)
9. [Development Methodology](#development-methodology)

---

## Project Overview & Problem Statement

Modern job seekers navigate fragmented, opaque hiring workflows:

- **Black-box match scores** inflate keyword density without explaining *why* a candidate qualifies or where real experience gaps exist.
- **Generic AI resume tools** frequently fabricate metrics, invent credentials, or overwrite authentic career history.
- **Unfiltered job aggregators** mix off-region roles, stale listings, and unformatted HTML markup into search results.
- **Disconnected career tools** force candidates to jump across separate apps for skill discovery, job search, resume editing, and role-specific fit audits.

**Agent Roger 2.0** unifies these workflows inside an editorial, human-centered workspace (`Human-Centered Editorial` / `Editorial Career Compass` design system with a slate-navy and cobalt-blue interface). Every AI output is anchored to verbatim candidate evidence, paired with deterministic server-side scoring and filtering rules, and protected by optional client-side PII anonymization before transmission.

---

## Current Features

### 1. Editorial Overview & Guest/Account Workspace
- **Immediate Free Trial Mode:** Explore every tool immediately as a guest with built-in realistic presets (`Staff AI Platform Engineer`, `Principal Cloud Solutions Architect`, `Senior MLOps & Distributed Systems Engineer`).
- **Cloud Workspace Persistence (Optional Google Sign-In):** Authenticated users with verified email addresses can save Career Discovery profiles, Resume Studio drafts, and Target Job Audit dossiers to Firebase Firestore under strict per-user owner isolation (`firestore.rules` and `security_spec.md`).

### 2. Career Discovery (`Career Matches`, `Career Paths`, `Skills & Growth`)
- **Multi-Format Resume Ingestion:** Upload `.pdf`, `.docx`, `.txt`, or `.md` files (parsed server-side via `pdf-parse` and `mammoth` with size validation) or paste resume text directly.
- **Client-Side Privacy Anonymization:** Toggleable redaction (`src/utils/resumeAnonymizer.ts`) strips candidate names, email addresses, phone numbers, LinkedIn/GitHub URLs, personal websites, and street addresses before sending text to the backend while preserving employers, job titles, skills, credentials, and metrics.
- **Career Matches:** Ranks top 10 role recommendations (`Automatically Qualified`, `Strong Fit`, `High-Potential Pivot`) with evidence-backed rationales, matching skills, gaps to watch, and one-click handoff to Live Job Search.
- **Career Paths:** Editorial career atlas comparing readiness scores (`Ready Now`, `Strong Contender`, `Bridgeable Pivot`, `Longer-Term Stretch`), primary advantages, and gaps across career directions.
- **Skills & Growth:** Extracts categorized candidate skills (`Expert`, `Proficient`, `Familiar`), transferable strengths, and prioritized gap-closure actions.

### 3. Live Job Search (`Browse Jobs`)
- **Two-Tier Search Pipeline:**
  - *Tier 1:* Gemini Google Search grounding (`googleSearch` tool) for live employer career portals and major boards.
  - *Tier 2:* Live public job board aggregation (`Remotive`, `Jobicy`, `Himalayas`, `Arbeitnow`) combined with Gemini relevance curation.
- **Deterministic Geographic & Work-Mode Enforcement (`src/utils/jobSearchUtils.ts`):** Checks provider geographic capabilities (for example, automatically skipping Europe-centric `Arbeitnow` on non-European searches and skipping remote-only boards for strictly on-site queries) and filters all results deterministically so off-region listings never pad results.
- **Result-Count & Empty-State Consistency:** Synchronizes `openings.length`, `marketNote`, and `groundingSources`, displaying a clear empty state alongside direct `Google Jobs`, `LinkedIn`, and `Indeed` search links when zero eligible positions qualify.
- **Sanitized Plain-Text Descriptions:** Multi-pass server and client sanitization strips raw and double-escaped HTML/script/style markup into readable plain text.
- **One-Click Role Audit Handoff:** Launch a full 5-dimension Target Job Audit directly from any live listing.

### 4. Resume Studio
- **Improve Existing Resume:** Supports four optimization focus modes (`Impact`, `ATS`, `Pivot`, `Executive`) paired with deterministic diagnostic scores (`Clarity`, `ATS Readiness`, `Impact Framing`) and side-by-side bullet upgrades using honest `[X%]` placeholders rather than invented numbers.
- **Build From Scratch:** Guided intake converts plain-language background, project, volunteer, coursework, and work notes into a structured, printer-ready resume without fabricating employers or metrics.
- **Structured Document Preview & Export:** Renders a clean `PrintableResumeSheet` with copy, `.txt` download, and print/PDF output, plus direct handoff into Career Discovery.

### 5. Target Job Audit & Exportable Dossier
- **Mandatory Requirements Matrix:** Classifies explicit posting criteria as `PASS`, `CONDITIONAL`, `BLOCKED`, or `MISSING_INFORMATION` with verbatim resume evidence and interview mitigation guidance.
- **Dual-Perspective Assessments:**
  - *Recruiter Screening:* Disqualifier checks, matched/missing keywords, tenure comparison, and `ADVANCE` / `REVIEW` / `REJECT` verdict.
  - *Hiring Manager Assessment:* Architectural scope, autonomy, `STRONG_HIRE`–`STRONG_NO` recommendation, and targeted interview probes with expected depth and red flags.
- **Dossier Export:** Export complete audit reports via Clipboard Markdown, `.md` download, `.json` download, or Print/PDF.

> **Screenshots:** Live UI screenshots are not bundled in the public repository (`src/assets/images/` contains editorial photography used inside the app). Run the application locally at `http://localhost:3000` to inspect every workspace interactively.

---

## Technical Architecture & AI Workflow

```text
Agent Roger 2.0
├── Frontend (React 19 + TypeScript + Vite 8 + Tailwind CSS v4)
│   ├── src/App.tsx                         # Workspace state, preset/audit orchestration, view routing
│   ├── src/contexts/AuthContext.tsx        # Firebase Auth (Google Sign-In) & Firestore CRUD sync
│   ├── src/utils/resumeAnonymizer.ts       # Client-side PII redaction prior to API submission
│   ├── src/utils/jobSearchUtils.ts         # Shared HTML sanitization, geo/work-mode filter & count reconciliation
│   └── src/components/
│       ├── DashboardOverview.tsx           # Editorial home & workflow entry points
│       ├── CareerDiscoveryView.tsx         # Career Matches, Career Paths, Skills & Growth
│       ├── JobSearchView.tsx               # Live Job Search & external board handoff
│       ├── ResumeStudioView.tsx            # Resume Improver & Guided Builder workspaces
│       ├── InputSection.tsx                # Target Job Audit inputs & salary override
│       ├── FitScoreCard.tsx                # Weighted fit score & provisional scoring banner
│       ├── DimensionBreakdown.tsx          # 5-dimension weights, scores & rationales
│       ├── RequirementsMatrix.tsx          # Mandatory requirements matrix
│       ├── DualPerspectiveAssessments.tsx  # Recruiter & Hiring Manager views
│       ├── StrengthsAndGaps.tsx            # Evidence-grounded strengths & severity gaps
│       ├── ApplicationAdviceCard.tsx       # Tactical application & negotiation playbook
│       └── ExportModal.tsx                 # Markdown, JSON & Print/PDF dossier export
│
├── Backend (Node.js + Express 4.21 + tsx)
│   └── server.ts
│       ├── GET  /api/health                # Server status & GEMINI_API_KEY configuration check
│       ├── POST /api/parse-document        # PDF (pdf-parse) & DOCX (mammoth) text extraction
│       ├── POST /api/analyze               # 5-dimension evaluation + programmatic weighted scoring
│       ├── POST /api/discover-careers      # Career profile, skills, paths & top 10 role matches
│       ├── POST /api/search-jobs           # Tier 1 Gemini search grounding -> Tier 2 live boards + geo filter
│       ├── POST /api/improve-resume        # Deterministic diagnostics + AI bullet/structure upgrades
│       └── POST /api/build-resume          # Guided structured resume generation from user notes
│
└── Security & Persistence
    ├── firebase-blueprint.json             # Firestore collection schemas & field limits
    ├── firestore.rules                     # Owner-only PII isolation, email verification & schema validation
    └── firestore.rules.test.ts             # Rules unit tests (verified against security_spec.md)
```

### AI Orchestration & Resilience Pipeline
- **Server-Side Inference Only:** All `@google/genai` calls execute inside `server.ts` using `GEMINI_API_KEY`; no model API keys are exposed to the browser bundle.
- **Model Strategy & Fallback (`generateStructuredWithFallback`):**
  - Primary model: `gemini-4-hydrogen` with structured JSON output (`responseMimeType: 'application/json'`, schema constraints, and `seed: 42`).
  - Automatic transient error handling (`src/utils/geminiResilience.ts`): classifies HTTP `429`/`503`/network errors, honors `Retry-After` headers, applies exponential backoff with jitter (`maxRetries: 2`), and fails over to `gemini-3.1-flash-lite` on exhausted transient failures while failing fast on non-retryable `400`/`401`/`403` errors.
- **Hybrid Deterministic + AI Guardrails:**
  - Weighted fit totals and provisional weight redistributions are computed programmatically in `computeProgrammaticScore` (`server.ts`), never delegated solely to LLM arithmetic.
  - Resume Studio `Clarity`, `ATS Readiness`, and `Impact Framing` scores are computed deterministically by `src/utils/resumeDiagnostic.ts` so privacy anonymization never penalizes resume diagnostics.
  - Live Job Search combines AI curation with deterministic geographic/work-mode filtering, provider coverage gating, HTML-to-plain-text sanitization, and response count reconciliation (`src/utils/jobSearchUtils.ts`).

---

## Evidence-Grounded Scoring Methodology

### 1. Five-Dimension Weighted Fit Model (Standard Mode)
When employer compensation is disclosed in the job posting or supplied via manual compensation override, `computeProgrammaticScore` calculates:

| Dimension | Weight | Evaluation Focus |
|:---|:---:|:---|
| **Technical Competency** | **30%** | Core languages, frameworks, systems architecture, and required tooling backed by resume evidence. |
| **Demonstrated Scope & Impact** | **25%** | Measurable outcomes, scale, throughput, reliability SLAs, cost savings, and team/org scope. |
| **Transferable Skills** | **15%** | Cross-functional leadership, architecture governance, documentation, and adjacent domain readiness. |
| **Compensation Alignment** | **15%** | Strict comparison between candidate target/minimum compensation and disclosed employer range—evaluated **independently** of technical or seniority gaps. |
| **Career Advancement** | **15%** | Alignment with stated target level, growth trajectory, and role goals. |

$$\text{Total Fit Score} = \text{round}\big(0.30T + 0.25S + 0.15R + 0.15C + 0.15A\big)$$

### 2. Provisional Scoring Mode (Compensation Not Disclosed)
When a posting omits salary data and no manual override is provided, Agent Roger never fabricates market pay. Compensation is marked `NOT_DISCLOSED` (`isExcluded: true`), and weights are redistributed proportionally across the four verifiable dimensions:

- **Technical Competency:** $30 / 85 \approx 35.3\%$
- **Demonstrated Scope & Impact:** $25 / 85 \approx 29.4\%$
- **Transferable Skills:** $15 / 85 \approx 17.6\%$
- **Career Advancement:** $15 / 85 \approx 17.6\%$

### 3. Literal Thresholds & Evidence Discipline
- **Literal SLA Evaluation:** Numeric criteria are checked literally against job text (for example, documented `99.98%` uptime satisfies a `99.9%+` requirement as `PASS`, whereas a `99.99%` requirement marks `99.98%` as `CONDITIONAL` with the exact ~52-minute/year delta explained).
- **Non-Punitive Missing-Evidence Phrasing:** Unmentioned skills are reported as *"No evidence of [skill] provided in candidate resume"* rather than assuming zero experience.
- **Deterministic Resume Studio Diagnostics (`src/utils/resumeDiagnostic.ts`):** Evaluates `Clarity`, `ATS Readiness`, and `Impact Framing` from structural sections, action verbs, passive-phrase ratio, quantification frequency, and readability while explicitly recognizing anonymized headers (`Candidate A`, `[Email]`, `[Phone]`, `[LinkedIn URL]`).

---

## Installation & Configuration

### Prerequisites
- **Node.js** `20.x` or higher and **Bun** `1.4.5+` (workspace lockfile is `bun.lock`)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)
- *(Optional)* A **Firebase** project with Authentication (Google provider) and Firestore if enabling saved account workspaces beyond Guest Free Trial mode

### Setup Steps
1. **Install dependencies (frozen lockfile)**
   ```bash
   bun install --frozen-lockfile
   ```
   *(Or `npm install` when running locally with npm.)*
2. **Create a local environment file**
   ```bash
   cp .env.example .env
   ```
   Populate `GEMINI_API_KEY` (and optional `APP_URL`) in `.env`. Never commit `.env` to version control.
3. **Verify Firebase client configuration (optional for local trial)**
   - The client initializes Firebase from `firebase-applet-config.json` (`src/firebase.ts`). If deploying to your own Firebase project, update `firebase-applet-config.json` with your Firebase Web App config and deploy `firestore.rules`.
4. **Run in development**
   ```bash
   npm run dev
   ```
   The Express + Vite full-stack server listens on `http://localhost:3000`.
5. **Build and run in production**
   ```bash
   npm run build
   npm start
   ```

### Useful Scripts
| Script | Purpose |
|:---|:---|
| `npm run dev` | Start full-stack Express + Vite middleware server on port `3000` |
| `npm run build` | Build production client bundle to `dist/` via Vite |
| `npm start` | Run server via `tsx server.ts` |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npx eslint .` | Run ESLint across project TypeScript/React/rules files |
| `npm test` | Run Anonymizer + Gemini Resilience suites |
| `npm run test:jobs` | Run Browse Jobs geographic filtering, consistency & HTML sanitization suite |
| `npm run test:regression` | Run end-to-end PDF parsing & scoring regression suite (requires running server on port `3000`) |
| `npm run test:all` | Run all four automated test suites sequentially |

---

## Environment Variables

| Variable | Required | Side | Description |
|:---|:---:|:---:|:---|
| `GEMINI_API_KEY` | Yes | Server | Google Gemini API key used exclusively in `server.ts` for AI analysis, discovery, search grounding, and resume studio endpoints. |
| `APP_URL` | No | Server/Hosting | Public hosted service URL (injected by Google AI Studio / Cloud Run at runtime). |
| `PORT` | No | Server | HTTP port for Express server (defaults to `3000`). |
| `NODE_ENV` | No | Server | Set to `production` to serve static `dist/` assets instead of Vite dev middleware. |
| `DISABLE_HMR` | No | Server | Set to `'true'` to disable Vite HMR middleware in iframe/preview environments. |

---

## Automated Validation Results

All seven manual user acceptance testing (UAT) areas and all automated validation checks passed on the final release build:

| Validation Suite / Check | Result | Coverage |
|:---|:---:|:---|
| **Anonymizer Suite** (`test-anonymizer-suite.ts`) | **22 / 22 passed** | Email, phone, LinkedIn/GitHub, address & name redaction, technical evidence preservation, live server anonymized audit |
| **Resilience & Error Handling Suite** (`test-resilience-suite.ts`) | **18 / 18 passed** | `400`/`401`/`403`/`429`/`503` classification, `Retry-After`, exponential backoff, primary-to-fallback failover, live integration |
| **Browse Jobs Regression Suite** (`test-job-search-suite.ts`) | **19 / 19 passed** | Provider capability gating, US/DE/city/work-mode geo eligibility, count/`marketNote` reconciliation, raw/double-escaped HTML & XSS sanitization, SSR check |
| **Comprehensive Regression Suite** (`test-regression-suite.ts`) | **21 / 21 passed** | PDF extraction, Strong/Stretch/Mismatch presets, independent compensation alignment, literal `99.9%+` SLA checks, provisional weight redistribution, manual salary override |
| **Combined Automated Test Total** | **80 / 80 passed** | **0 failures across all 4 suites** |
| **TypeScript Check** (`tsc --noEmit`) | **Passed** | `0` type errors |
| **ESLint Check** (`npx eslint .`) | **Passed** | `0` lint errors |
| **Production Build** (`vite build`) | **Passed** | Clean production bundle generated in `dist/` |
| **Live Browse Jobs UAT Verification** | **Verified** | Confirmed `0` German/Arbeitnow leaks for US `"AI Training Data Specialist LLM"` search, consistent `0`-result `marketNote`, `5/5` US-eligible remote results for `"Software Engineer"`, and clean plain-text descriptions |

---

## Known Limitations & Dependency Security Advisories

### Known Limitations
- **Public Job Board Coverage & Quotas:** Live public feeds (`Remotive`, `Jobicy`, `Himalayas`, `Arbeitnow`) vary in regional inventory and enforce upstream timeouts/rate limits. When no geographically eligible feed items match a niche query, Agent Roger returns `0` structured results rather than relaxing geographic constraints and directs users to the `Google Jobs`, `LinkedIn`, and `Indeed` search links.
- **Regex-Based Client Anonymizer:** `anonymizeResume` covers common contact, URL, address, and header name patterns; candidates with non-standard resume layouts should review the editable preview before submitting.
- **Upstream Model Availability:** AI capabilities require a valid `GEMINI_API_KEY` and upstream Gemini service availability (transient spikes are mitigated via retry/backoff and model fallback).
- **CI Lockfile & Secret Boundaries:** GitHub Actions CI (`.github/workflows/ci.yml`) installs pinned dependencies via `bun install --frozen-lockfile` using `bun.lock` and executes offline static/unit checks (`tsc --noEmit`, `eslint`, `vite build`, `test:jobs`), while live AI/server suites require a running local server and `GEMINI_API_KEY`.

### Residual Dependency Security Advisories (`bun audit`: 12 Transitive Advisories — 1 Critical, 9 High, 2 Low)
All 12 reported advisories are transitive dependencies pinned in `bun.lock`; none were found reachable or release-blocking in Agent Roger 2.0's runtime:

| Package (Installed) | Advisories & Severity | Dependency Chain | Reachability & Assessment |
|:---|:---|:---|:---|
| `cross-spawn@7.0.6` | **3** (`GHSA-ghv9-86vm-4v8m` critical; `GHSA-m6qr-m48x-3xhh`, `GHSA-w3gc-668g-rf8f` high) | `eslint > cross-spawn` | **Not reachable in runtime:** ESLint dev/lint tooling only; Windows-specific batch/command spawning. |
| `minimatch@11.0.9` | **1** (`GHSA-3924-r96c-gp9w` low) | `eslint > @eslint/config-array > minimatch`, `@firebase/eslint-plugin-security-rules > ... > minimatch` | **Not reachable in runtime:** Lint/rules-testing tooling only. |
| `@grpc/grpc-js@1.9.16` | **2** (`GHSA-m9gg-hp2v-232j` high; `GHSA-f596-whhp-79r4` low) | `firebase > @firebase/firestore-compat > @firebase/firestore > @grpc/grpc-js` | **Not reachable:** Affects Node.js gRPC server/client paths; Agent Roger runs Firebase Web SDK solely in the browser. |
| `websocket-driver@0.8.0` | **5** (`GHSA-7487-9gcw-9w8w`, `GHSA-v674-7268-hvqh`, `GHSA-j7r2-xppq-m353`, `GHSA-mxfr-rg9v-vp3c`, `GHSA-pgmr-8h6h-x8vv` high) | `firebase > @firebase/database-compat > @firebase/database > faye-websocket > websocket-driver` | **Not reachable:** Firebase Realtime Database WebSocket dependency; Agent Roger uses Cloud Firestore and Firebase Auth only. |
| `ws@8.22.0` | **1** (`GHSA-37g9-w4hg-h9qr` high) | `@google/genai > ws` | **Not reachable:** WebSocket DoS via automatic pong frames; Agent Roger uses standard HTTPS `ai.models.generateContent` calls rather than Gemini Live WebSocket sessions. |

---

## Development Methodology

Agent Roger 2.0 was built using a **human-directed, AI-assisted engineering methodology**:

- **Human Direction & Product Ownership:** Natalie Zarillo defined the product vision, ethical evidence-grounding rules, Human-Centered Editorial and Career Compass visual direction, acceptance criteria, and seven manual UAT test areas across all core workflows.
- **AI-Assisted Implementation & Verification:** AI coding and reasoning workflows accelerated modular TypeScript/React implementation, structured Gemini prompt engineering, security rule modeling, and automated regression suite creation, with every change verified against deterministic unit suites, live API smoke checks, TypeScript/ESLint gates, and manual UAT sign-off.
