# Security Policy

## Supported Versions

Agent Roger is an AI-powered career intelligence application developed and maintained by Natalie Zarillo.

| Version | Security Support |
| ------- | ---------------- |
| 2.0.x | Supported |
| 1.x | No longer supported |

## Reporting a Vulnerability

Responsible disclosure of security vulnerabilities is encouraged.

Please use GitHub's private vulnerability reporting feature, when available, to submit security concerns directly to the project maintainer.

Do not disclose sensitive vulnerabilities, credentials, personal information, or exploit details in public GitHub issues.

Please include:

- A description of the vulnerability.
- The affected component or application feature.
- Steps to reproduce the issue.
- Potential security impact.
- Suggested remediation, if available.

Reports will be reviewed as maintainer availability permits.

## Security Scope

Security concerns may include:

- Authentication and authorization vulnerabilities.
- Unauthorized access to user records.
- Firebase and Firestore security rule weaknesses.
- API credential exposure.
- Cross-site scripting and injection vulnerabilities.
- Improper handling of resumes or personal information.
- Dependency and supply-chain vulnerabilities.
- AI prompt injection and unintended data disclosure.

## Responsible Testing

Security testing should be conducted using synthetic data, authorized accounts, and controlled environments.

Do not access, modify, or disclose another user's personal information or disrupt application services.

## Security Practices

Agent Roger incorporates:

- Server-side management of Gemini API credentials.
- Firebase Authentication.
- Owner-based Firestore access controls.
- Resume anonymization before AI analysis where implemented.
- Input validation and error sanitization.
- Dependency vulnerability monitoring.
- Automated regression and resilience testing.

Security measures reduce risk but do not guarantee that the application is free of vulnerabilities.

## Maintainer

Natalie Zarillo  
GitHub: NatZarCreates
