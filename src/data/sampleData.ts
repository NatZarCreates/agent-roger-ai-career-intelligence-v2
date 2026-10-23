import { CareerPreferences } from '../types/career';

export interface SamplePreset {
  id: string;
  name: string;
  badge: string;
  expectedScore: string;
  description: string;
  candidateName: string;
  jobTitle: string;
  companyName: string;
  preferences: CareerPreferences;
  resumeText: string;
  jobDescriptionText: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'sample-ai-staff-strong',
    name: 'Senior Full-Stack/AI → Staff AI Platform Engineer',
    badge: 'Strong Alignment (85+)',
    expectedScore: '~86/100',
    description: 'High technical overlap in GenAI orchestration, distributed services, and platform tooling with minor stretch in org-level governance.',
    candidateName: 'Alex Mercer',
    jobTitle: 'Staff AI Platform Engineer',
    companyName: 'Synthetix Cloud Labs',
    preferences: {
      targetSalary: 195000,
      minSalary: 180000,
      currency: 'USD',
      compensationFlexibility: 'moderate',
      workLocationPreference: 'remote_only',
      targetLocations: 'San Francisco, CA or Remote (US/Canada)',
      careerGoals: ['Lead core AI platform architecture', 'Scale LLM inference serving pipelines', 'Mentor senior engineers'],
      currentLevel: 'Senior Software Engineer (L5)'
    },
    resumeText: `ALEX MERCER
San Francisco, CA | alex.mercer.dev@example.com | github.com/alexmercer | linkedin.com/in/alex-mercer-tech

SUMMARY
Senior Software Engineer with 7+ years of experience engineering high-scale distributed backend systems and generative AI infrastructure. Led architecture for enterprise LLM retrieval platforms serving 18M+ daily requests. Expert in Python, Go, TypeScript, Kubernetes, Vector DBs (Milvus, Pinecone), and LLM latency optimization.

PROFESSIONAL EXPERIENCE

Senior AI Platform Engineer | Cortex Logic Inc. | 2022 - Present
- Architected and deployed multi-tenant GenAI Gateway in Go & Python, managing dynamic model routing across Gemini 1.5/2.0, Claude, and open-weights models; decreased average p99 inference latency by 42%.
- Designed semantic caching layer utilizing Redis and Milvus vector embeddings, reducing upstream LLM API operating expenses by $85,000/month while preserving 99.4% intent precision.
- Engineered hybrid RAG pipeline with chunk reranking and sparse-dense BM25/vector search, lifting retrieval accuracy on legal documents from 71% to 94.2%.
- Spearheaded Kubernetes cluster autoscale policies for GPU workloads (NVIDIA H100/A100) on Google Cloud GKE, maintaining 99.98% service uptime.
- Mentored 6 mid-level and junior engineers in asynchronous Python, distributed tracing (OpenTelemetry), and prompt evaluation frameworks.

Senior Backend Engineer | DataStream Systems | 2019 - 2022
- Led backend engineering for event-driven telemetry ingest platform processing 250,000 events/sec built with Kafka, Go, and PostgreSQL.
- Transitioned core monolithic analytics service to gRPC microservices, shrinking CPU utilization by 35% and cut continuous deployment cycle time from 45 minutes to 4 minutes.
- Implemented RBAC authentication and fine-grained audit logging compliance complying with SOC2 Type II standards.
- Authored internal RFC standards for API versioning, error contracts, and load-shedding mechanisms.

Software Engineer | Apex Cloud Solutions | 2017 - 2019
- Developed RESTful APIs and UI dashboards using TypeScript, Node.js, React, and MongoDB.
- Automated end-to-end CI/CD release pipelines on GitHub Actions, improving release frequency from bi-weekly to daily.

TECHNICAL SKILLS
- Languages: Python (FastAPI, PyTorch basics), Go, TypeScript, JavaScript, SQL
- GenAI & Search: Gemini API, LangChain/LlamaIndex internals, Milvus, Pinecone, FAISS, Semantic Routing, RAG, Eval frameworks
- Cloud & Infrastructure: Google Cloud Platform (GKE, Cloud Run), AWS (EKS, S3), Docker, Kubernetes, Terraform, Helm
- Databases & Queues: PostgreSQL, Redis, Apache Kafka, Elasticsearch
- Practices: System Architecture, Microservices, Distributed Systems, TDD, Agile/Scrum

EDUCATION
B.S. in Computer Science | University of Washington, Seattle (2017)`,
    jobDescriptionText: `Synthetix Cloud Labs — Staff AI Platform Engineer
Location: Remote (US / Canada)
Compensation: $185,000 - $225,000 Base Salary + Equity + Full Benefits

ABOUT THE ROLE
We are seeking a seasoned Staff AI Platform Engineer to lead the architectural evolution of our Enterprise Generative AI Foundation. In this role, you will be the technical authority building high-throughput model execution systems, semantic caches, RAG infrastructure, and developer-facing SDKs powering thousands of business-critical applications.

RESPONSIBILITIES
- Define the technical roadmap and architecture for our centralized AI Gateway, handling routing, rate-limiting, and evaluation across multiple LLM providers.
- Build production-grade vector search and hybrid retrieval systems capable of sub-50ms query times over billion-vector datasets.
- Optimize GPU and serverless inference infrastructure for cost, throughput, and low latency on Kubernetes.
- Partner with security, privacy, and compliance teams to enforce automated prompt sanitization, PII filtering, and strict data governance policies.
- Elevate engineering standards across the org through design reviews, architecture RFCs, mentorship, and tech talks.

MANDATORY REQUIREMENTS
1. 6+ years of professional backend software engineering experience, with at least 2+ years building production AI/LLM infrastructure or high-throughput vector systems.
2. Production expertise in Go or Python, with demonstrated mastery of asynchronous concurrency and performance profiling.
3. Proven track record architecting and deploying systems on Kubernetes (GKE or EKS) using infrastructure-as-code (Terraform).
4. Direct experience implementing RAG architectures, vector databases (Milvus, Pinecone, Qdrant, or Weaviate), and semantic caching.
5. Experience designing high-availability systems with strict SLAs (99.9%+ uptime, sub-second latency).
6. Demonstrated leadership guiding multi-team technical decisions and mentoring senior staff.

NICE TO HAVE
- Experience with custom model fine-tuning (LoRA, PEFT) or Triton Inference Server.
- Contributions to open-source GenAI tooling or vector search libraries.
- Deep familiarity with SOC2/HIPAA compliance in AI data pipelines.`
  },
  {
    id: 'sample-stretch-principal',
    name: 'Senior Backend Engineer → Principal Cloud Architect',
    badge: 'Competitive Stretch (70-75)',
    expectedScore: '~72/100',
    description: 'Strong technical engineering foundation with noticeable gaps in enterprise multi-cloud governance and VP-level executive stakeholder alignment.',
    candidateName: 'Jordan Vance',
    jobTitle: 'Principal Cloud Solutions Architect',
    companyName: 'Apex Enterprise Global',
    preferences: {
      targetSalary: 230000,
      minSalary: 205000,
      currency: 'USD',
      compensationFlexibility: 'strict',
      workLocationPreference: 'hybrid',
      targetLocations: 'New York, NY or Hybrid',
      careerGoals: ['Cross-business unit architecture governance', 'Executive strategy advisory'],
      currentLevel: 'Senior Software Engineer'
    },
    resumeText: `JORDAN VANCE
New York, NY | jordan.vance.arch@example.com

SUMMARY
Senior Software Engineer with 8 years of experience designing cloud-native architectures on AWS and GCP. Proven capability optimizing microservices, cloud cost allocation, and relational database migrations.

EXPERIENCE
Senior Cloud Engineer | FinVenture Tech | 2021 - Present
- Architected multi-region AWS cloud foundation using Terraform, ECS, and Aurora PostgreSQL.
- Reduced monthly cloud spend by 28% ($45k/mo) through rightsizing and Spot Instance adoption.
- Built internal developer platform CLI used by 80 engineers to spin up preview environments.

Cloud Systems Engineer | Omnicorp Media | 2017 - 2021
- Migrated 40 on-premise virtual machines to AWS EC2 and RDS with zero downtime.
- Set up monitoring dashboards with Datadog and CloudWatch.

SKILLS
AWS (ECS, RDS, S3, IAM), Terraform, Python, Docker, PostgreSQL, CI/CD.`,
    jobDescriptionText: `Principal Cloud Solutions Architect — Apex Enterprise Global
Compensation: $210,000 - $240,000 | New York, NY (Hybrid)

REQUIREMENTS:
- 10+ years of technical infrastructure and architecture experience.
- Track record presenting enterprise strategy to C-suite and VP stakeholders across 5+ global business units.
- Multi-cloud mastery (AWS + GCP + Azure) with formal TOGAF or enterprise architecture framework experience.
- Deep expertise in global financial compliance (PCI-DSS, FedRAMP, GDPR cross-border transfer).`
  },
  {
    id: 'sample-pivot-mismatch',
    name: 'Business Analyst / Data Analyst → Senior MLOps Engineer',
    badge: 'Significant Gaps (<55)',
    expectedScore: '~44/100',
    description: 'Shows severe blockers in distributed systems, production Kubernetes, Go/Rust, and 5+ years of software engineering required by role.',
    candidateName: 'Taylor Morgan',
    jobTitle: 'Senior MLOps & Distributed Systems Engineer',
    companyName: 'DeepScale Compute',
    preferences: {
      targetSalary: 165000,
      minSalary: 145000,
      currency: 'USD',
      compensationFlexibility: 'highly_flexible',
      workLocationPreference: 'remote_only',
      targetLocations: 'Remote',
      careerGoals: ['Transition into MLOps infrastructure'],
      currentLevel: 'Data Analyst'
    },
    resumeText: `TAYLOR MORGAN
Chicago, IL | taylor.morgan@example.com

SUMMARY
Data Analyst with 3 years of experience building SQL queries, Tableau dashboards, and exploratory Python data analysis (Pandas, Scikit-learn). Interested in machine learning operations.

EXPERIENCE
Data Analyst | RetailEdge Insights | 2022 - Present
- Built sales prediction models in Jupyter Notebooks with Scikit-learn Random Forests.
- Created executive Tableau dashboards and SQL queries on Snowflake.

Junior Analyst | Logistics One | 2021 - 2022
- Managed Excel spreadsheets and cleaned CSV customer data.

SKILLS
SQL, Tableau, Python (Pandas, Numpy, Scikit-learn basics), Excel.`,
    jobDescriptionText: `Senior MLOps & Distributed Systems Engineer — DeepScale Compute
Compensation: $170,000 - $210,000 | Remote

REQUIREMENTS:
- 5+ years building and operating production Kubernetes clusters at scale (1000+ nodes).
- Deep experience with C++, Go, or Rust for systems programming and CUDA runtime memory management.
- Production experience with Kubeflow, Ray, or Slurm orchestration.
- Proven experience running large scale distributed model training (100B+ parameters).`
  }
];
