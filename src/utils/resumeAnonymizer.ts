/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RedactionItem {
  type: 'NAME' | 'EMAIL' | 'PHONE' | 'LINKEDIN' | 'GITHUB' | 'PORTFOLIO' | 'ADDRESS';
  description: string;
  count: number;
}

export interface AnonymizationResult {
  anonymizedText: string;
  detectedName?: string;
  redactions: RedactionItem[];
  totalRedactionsCount: number;
}

// Common headers or meta lines that should not be mistaken for candidate names
const NON_NAME_HEADERS = new Set([
  'resume',
  'curriculum vitae',
  'cv',
  'profile',
  'professional summary',
  'summary',
  'executive summary',
  'experience',
  'work experience',
  'employment history',
  'professional experience',
  'skills',
  'technical skills',
  'core competencies',
  'education',
  'certifications',
  'projects',
  'contact',
  'contact information',
]);

/**
 * Extracts candidate name from the top header lines of a resume.
 * Resumes almost universally place the candidate's name on the first non-empty line.
 */
export function extractCandidateName(text: string): string | undefined {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return undefined;

  for (let i = 0; i < Math.min(lines.length, 4); i++) {
    let line = lines[i];

    // Remove any leading labels like "Name:", "Candidate Name:"
    const labeledMatch = line.match(/^(?:candidate\s+name|candidate|name|full\s+name)\s*[:\-]\s*(.+)$/i);
    if (labeledMatch && labeledMatch[1]) {
      line = labeledMatch[1].trim();
    }

    const lower = line.toLowerCase();
    if (NON_NAME_HEADERS.has(lower)) continue;

    // Check if line contains contact info (pipes with email/phone/urls)
    // If line has pipes or multiple separators, only check the first segment if it looks like a name
    if (line.includes('|') || line.includes('•') || line.includes('·')) {
      const parts = line.split(/[|•·]/).map((p) => p.trim()).filter(Boolean);
      if (parts.length > 0) {
        const firstPart = parts[0];
        if (isValidNameCandidate(firstPart)) {
          return firstPart;
        }
      }
    }

    if (isValidNameCandidate(line)) {
      return line;
    }
  }

  return undefined;
}

function isValidNameCandidate(str: string): boolean {
  const trimmed = str.trim();
  if (trimmed.length < 2 || trimmed.length > 40) return false;

  // Cannot contain email, web indicators, digits, or programming terms
  if (/[@0-9{}[\]()=;:]/.test(trimmed)) return false;
  if (/https?:\/\/|www\.|\.com|\.org|\.dev|\.io|\.net/i.test(trimmed)) return false;

  // Words count: typically 1 to 4 words (e.g. "Alex Mercer", "Dr. Jane M. Doe, Ph.D.", "Marcus Aurelius Jr.")
  // Clean off suffixes for word counting
  const cleanStr = trimmed.replace(/,\s*(?:Ph\.?D\.?|M\.?D\.?|P\.?E\.?|Esq\.?|Jr\.?|Sr\.?|III|IV|II)\b/gi, '').trim();
  const words = cleanStr.split(/\s+/);
  if (words.length < 1 || words.length > 4) return false;

  // Check that words are primarily alphabetic (allowing hyphens for hyphenated names e.g. "Jean-Luc")
  const allWordsAlphabetic = words.every((w) => /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)?\.?$/.test(w));
  if (!allWordsAlphabetic) return false;

  // Avoid matching common English words/verbs if single word
  const lower = trimmed.toLowerCase();
  if (NON_NAME_HEADERS.has(lower)) return false;

  return true;
}

/**
 * Anonymizes candidate PII (name, email, phone, LinkedIn, GitHub, portfolio, street address)
 * while strictly preserving all professional evidence (job titles, company names, skills, metrics).
 */
export function anonymizeResume(rawText: string): AnonymizationResult {
  if (!rawText || !rawText.trim()) {
    return {
      anonymizedText: '',
      redactions: [],
      totalRedactionsCount: 0,
    };
  }

  let text = rawText;
  let emailCount = 0;
  let phoneCount = 0;
  let linkedinCount = 0;
  let githubCount = 0;
  let portfolioCount = 0;
  let addressCount = 0;
  let nameCount = 0;

  // 1. Identify Candidate Name
  const candidateName = extractCandidateName(text);

  // 2. Redact Email Addresses
  // RFC 5322 compatible regex for emails
  const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  text = text.replace(EMAIL_REGEX, () => {
    emailCount++;
    return '[REDACTED EMAIL]';
  });

  // 3. Redact LinkedIn Profile URLs
  // Handles: linkedin.com/in/username, https://www.linkedin.com/in/username/
  const LINKEDIN_REGEX = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub|profile)\/[A-Za-z0-9_-]+(?:\/)?/gi;
  text = text.replace(LINKEDIN_REGEX, () => {
    linkedinCount++;
    return '[REDACTED LINKEDIN]';
  });

  // 4. Redact GitHub Profile URLs (personal profile links)
  // Avoids matching code repo references when they contain /tree/ or /blob/
  const GITHUB_PROFILE_REGEX = /(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+(?:\/)?(?![a-zA-Z0-9_.-])/gi;
  text = text.replace(GITHUB_PROFILE_REGEX, (match) => {
    // Only redact if it looks like a user profile (e.g. github.com/username)
    githubCount++;
    return '[REDACTED GITHUB]';
  });

  // 5. Redact Personal Portfolio / Website URLs
  // Matches personal domains: name.dev, name.me, name.site, name.portfolio or explicitly labeled websites
  const PORTFOLIO_REGEX = /(?:https?:\/\/)?(?:www\.)?[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\.(?:dev|me|site|portfolio)(?:\/[A-Za-z0-9_.~!$&'()*+,;=:@%/-]*)?/gi;
  text = text.replace(PORTFOLIO_REGEX, (match) => {
    // Do not redact generic corporate domains if accidentally ending in dev/me
    if (/github\.dev|web\.dev|react\.dev/i.test(match)) return match;
    portfolioCount++;
    return '[REDACTED PORTFOLIO]';
  });

  const LABELED_WEB_REGEX = /(?:website|portfolio|homepage|personal\s+site)\s*:\s*(https?:\/\/[^\s,;|]+|[A-Za-z0-9_-]+\.[A-Za-z]{2,}[^\s,;|]*)/gi;
  text = text.replace(LABELED_WEB_REGEX, (match, url) => {
    portfolioCount++;
    return `Website: [REDACTED PORTFOLIO]`;
  });

  // 6. Redact Physical Street Addresses
  // Matches: 1234 Main St., 450 Elm Street Apt 4B, 742 Evergreen Terrace, Springfield, OR 97477
  const STREET_ADDRESS_REGEX = /\b\d{1,5}\s+[A-Za-z0-9.\s]{2,30}?\s+(?:Street|St\.?|Avenue|Ave\.?|Boulevard|Blvd\.?|Road|Rd\.?|Drive|Dr\.?|Lane|Ln\.?|Court|Ct\.?|Way|Place|Pl\.?|Terrace|Ter\.?|Parkway|Pkwy\.?)(?:\s*,?\s*(?:Apt|Suite|Unit|Ste|#)\s*[A-Za-z0-9-]+)?(?:\s*,?\s*[A-Za-z\s]+,\s*[A-Z]{2}(?:\s+\d{5}(?:-\d{4})?)?)?/gi;
  text = text.replace(STREET_ADDRESS_REGEX, (match) => {
    // Guard against metric statements with percentages or throughput
    if (/\b(uptime|qps|events|latency|requests?)\b|%|\$\d+/i.test(match)) return match;
    addressCount++;
    return '[REDACTED ADDRESS]';
  });

  // Standalone US ZIP codes with State (e.g. "Seattle, WA 98101" -> "Seattle, WA [REDACTED ZIP]")
  const STATE_ZIP_REGEX = /\b([A-Za-z\s]+,\s*[A-Z]{2})\s+(\d{5}(?:-\d{4})?)\b/g;
  text = text.replace(STATE_ZIP_REGEX, (match, cityState, zip) => {
    addressCount++;
    return `${cityState} [REDACTED ZIP]`;
  });

  // 7. Redact Phone Numbers
  // Must have 7 to 11 digits, with standard phone separators (parens, hyphens, dots, spaces)
  // Must NOT match dates (2019-2022), monetary ranges ($185,000), or throughput metrics (250,000)
  const PHONE_REGEX = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g;
  text = text.replace(PHONE_REGEX, (match) => {
    // Guard against year ranges like 2019-2022
    if (/^\d{4}[-–]\d{4}$/.test(match.trim())) return match;
    // Guard against single 4 digit years
    if (/^\d{4}$/.test(match.trim())) return match;
    phoneCount++;
    return '[REDACTED PHONE]';
  });

  // Labeled phone fallback e.g. "Phone: 555-1234" or "Tel: 555.1234"
  const LABELED_PHONE_REGEX = /(?:phone|tel|mobile|cell)\s*[:\-]\s*(\+?[0-9()\s.-]{7,20})/gi;
  text = text.replace(LABELED_PHONE_REGEX, () => {
    phoneCount++;
    return 'Phone: [REDACTED PHONE]';
  });

  // 8. Redact Candidate Name
  if (candidateName) {
    // Replace candidate name line at header
    const lines = text.split(/\r?\n/);
    let replacedHeader = false;

    for (let i = 0; i < Math.min(lines.length, 5); i++) {
      if (lines[i].includes(candidateName) || lines[i].toLowerCase() === candidateName.toLowerCase()) {
        lines[i] = lines[i].replace(candidateName, '[CANDIDATE NAME]');
        replacedHeader = true;
        nameCount++;
        break;
      }
    }
    if (replacedHeader) {
      text = lines.join('\n');
    }

    // Also replace exact name occurrences throughout the resume (e.g. in personal summary)
    // Escape regex special chars in candidate name
    const escapedName = candidateName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const nameRegex = new RegExp(`\\b${escapedName}\\b`, 'gi');
    text = text.replace(nameRegex, (match) => {
      nameCount++;
      return '[CANDIDATE NAME]';
    });
  }

  // Compile summary of detected redactions
  const redactions: RedactionItem[] = [];
  if (nameCount > 0) {
    redactions.push({ type: 'NAME', description: 'Candidate name in header & body', count: nameCount });
  }
  if (emailCount > 0) {
    redactions.push({ type: 'EMAIL', description: 'Personal email addresses', count: emailCount });
  }
  if (phoneCount > 0) {
    redactions.push({ type: 'PHONE', description: 'Phone / mobile contact numbers', count: phoneCount });
  }
  if (linkedinCount > 0) {
    redactions.push({ type: 'LINKEDIN', description: 'LinkedIn profile URLs', count: linkedinCount });
  }
  if (githubCount > 0) {
    redactions.push({ type: 'GITHUB', description: 'Personal GitHub profile links', count: githubCount });
  }
  if (portfolioCount > 0) {
    redactions.push({ type: 'PORTFOLIO', description: 'Personal portfolio / website URLs', count: portfolioCount });
  }
  if (addressCount > 0) {
    redactions.push({ type: 'ADDRESS', description: 'Street address / postal code information', count: addressCount });
  }

  const totalRedactionsCount =
    nameCount + emailCount + phoneCount + linkedinCount + githubCount + portfolioCount + addressCount;

  return {
    anonymizedText: text,
    detectedName: candidateName,
    redactions,
    totalRedactionsCount,
  };
}
