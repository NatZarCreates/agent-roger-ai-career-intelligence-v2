import {
  StructuredResumeDocument,
  StructuredResumeEducation,
  StructuredResumeExperience,
  StructuredResumeSkillGroup,
} from '../types/career';

/**
 * Formats a StructuredResumeDocument into crisp, multi-line, ATS-clean plain text.
 * Never produces single-paragraph "--- SECTION:" condensed walls.
 */
export function formatStructuredResumeToText(doc: StructuredResumeDocument): string {
  const lines: string[] = [];

  const nameLine = (doc.fullNameOrLabel || 'Candidate').trim();
  lines.push(nameLine.toUpperCase() === nameLine ? nameLine : nameLine);

  if (doc.headline && doc.headline.trim()) {
    lines.push(doc.headline.trim());
  }

  const contacts = (doc.contactItems || []).map((c) => c.trim()).filter(Boolean);
  if (contacts.length > 0) {
    lines.push(contacts.join('  |  '));
  }

  if (doc.summary && doc.summary.trim()) {
    lines.push('');
    lines.push('PROFESSIONAL SUMMARY');
    lines.push(doc.summary.trim());
  }

  const skillGroups = (doc.skillGroups || []).filter(
    (g) => g.items && g.items.some((item) => item.trim())
  );
  if (skillGroups.length > 0) {
    lines.push('');
    lines.push('TECHNICAL SKILLS & COMPETENCIES');
    for (const group of skillGroups) {
      const itemsText = group.items.map((i) => i.trim()).filter(Boolean).join(', ');
      if (group.category && group.category.trim() && group.category.trim().toLowerCase() !== 'general') {
        lines.push(`${group.category.trim()}: ${itemsText}`);
      } else {
        lines.push(itemsText);
      }
    }
  }

  const experiences = (doc.experience || []).filter(
    (exp) => exp.roleTitle?.trim() || exp.company?.trim() || (exp.bullets && exp.bullets.length > 0)
  );
  if (experiences.length > 0) {
    lines.push('');
    lines.push('PROFESSIONAL EXPERIENCE');
    experiences.forEach((exp, idx) => {
      if (idx > 0) lines.push('');
      const rolePart = [exp.roleTitle?.trim(), exp.company?.trim()].filter(Boolean).join(' — ');
      const metaPart = [exp.location?.trim(), exp.dates?.trim()].filter(Boolean).join(' | ');
      if (rolePart) lines.push(rolePart);
      if (metaPart) lines.push(metaPart);
      for (const b of exp.bullets || []) {
        const cleanBullet = b.replace(/^[•*\-–]\s*/, '').trim();
        if (cleanBullet) {
          lines.push(`• ${cleanBullet}`);
        }
      }
    });
  }

  const educationList = (doc.education || []).filter(
    (edu) => edu.credential?.trim() || edu.institution?.trim()
  );
  if (educationList.length > 0) {
    lines.push('');
    lines.push('EDUCATION');
    for (const edu of educationList) {
      const mainLine = [edu.credential?.trim(), edu.institution?.trim()].filter(Boolean).join(' — ');
      const withYear = edu.year?.trim() ? `${mainLine} (${edu.year.trim()})` : mainLine;
      if (withYear) lines.push(withYear);
      if (edu.details && edu.details.trim()) {
        lines.push(`• ${edu.details.replace(/^[•*\-–]\s*/, '').trim()}`);
      }
    }
  }

  const certs = (doc.certifications || []).map((c) => c.trim()).filter(Boolean);
  if (certs.length > 0) {
    lines.push('');
    lines.push('CERTIFICATIONS & AWARDS');
    for (const cert of certs) {
      lines.push(`• ${cert.replace(/^[•*\-–]\s*/, '').trim()}`);
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Fallback normalizer: unpacks legacy/condensed resumes that have inline "--- HEADING:" or " * bullet" markers
 * into clean multi-line formatting.
 */
export function normalizeCondensedResumeText(rawText: string): string {
  if (!rawText) return '';
  let text = rawText.replace(/\r\n/g, '\n').trim();

  // Replace condensed " --- " separators with clean double line breaks
  text = text.replace(/\s+---\s+/g, '\n\n');

  // Break major section labels onto their own lines if followed by prose on the same line
  const sectionLabels = [
    'HEADLINE:',
    'PROFESSIONAL SUMMARY:',
    'EXECUTIVE SUMMARY:',
    'SUMMARY:',
    'TECHNICAL SKILLS:',
    'SKILLS & COMPETENCIES:',
    'CORE COMPETENCIES:',
    'PROFESSIONAL EXPERIENCE:',
    'EXPERIENCE & PROJECTS:',
    'WORK EXPERIENCE:',
    'EXPERIENCE:',
    'EDUCATION:',
    'CERTIFICATIONS & AWARDS:',
    'CERTIFICATIONS:',
  ];

  for (const label of sectionLabels) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|\\n)\\s*${escaped}\\s+`, 'gi');
    const cleanHeading = label.replace(/:$/, '');
    if (cleanHeading === 'HEADLINE') {
      text = text.replace(regex, '$1');
    } else {
      text = text.replace(regex, `$1${cleanHeading}\n`);
    }
  }

  // Turn inline " * " bullets into real line-broken "• " bullets
  text = text.replace(/\s+\*\s+/g, '\n• ');
  text = text.replace(/^\*\s+/gm, '• ');

  return text.replace(/\n{3,}/g, '\n\n').trim();
}

function detectSectionHeading(line: string):
  | 'summary'
  | 'skills'
  | 'experience'
  | 'education'
  | 'certifications'
  | null {
  const clean = line.replace(/[:\-–—_]+/g, ' ').trim().toUpperCase();
  if (!clean || clean.length > 55) return null;

  if (/^(PROFESSIONAL SUMMARY|EXECUTIVE SUMMARY|SUMMARY|PROFILE|CAREER OBJECTIVE|OBJECTIVE)$/.test(clean)) {
    return 'summary';
  }
  if (/^(TECHNICAL SKILLS|TECHNICAL SKILLS\s*&\s*COMPETENCIES|SKILLS\s*&\s*COMPETENCIES|CORE COMPETENCIES|SKILLS|SKILLS\s*&\s*TOOLS)$/.test(clean)) {
    return 'skills';
  }
  if (/^(PROFESSIONAL EXPERIENCE|WORK EXPERIENCE|EXPERIENCE\s*&\s*PROJECTS|EXPERIENCE|RELEVANT EXPERIENCE|EMPLOYMENT HISTORY)$/.test(clean)) {
    return 'experience';
  }
  if (/^(EDUCATION|EDUCATION\s*&\s*TRAINING|ACADEMIC BACKGROUND)$/.test(clean)) {
    return 'education';
  }
  if (/^(CERTIFICATIONS|CERTIFICATIONS\s*&\s*AWARDS|CERTIFICATIONS\s*&\s*HONORS|LICENSES\s*&\s*CERTIFICATIONS|AWARDS)$/.test(clean)) {
    return 'certifications';
  }
  return null;
}

/**
 * Parses editable resume text (including user live edits) into a StructuredResumeDocument
 * so the printer-ready preview always stays 100% synchronized with text edits.
 */
export function parseResumeTextToDocument(
  rawText: string,
  fallbackHeadline?: string
): StructuredResumeDocument {
  const normalized = normalizeCondensedResumeText(rawText);
  const rawLines = normalized.split('\n').map((l) => l.trim());

  const headerLines: string[] = [];
  const sections: Record<'summary' | 'skills' | 'experience' | 'education' | 'certifications', string[]> = {
    summary: [],
    skills: [],
    experience: [],
    education: [],
    certifications: [],
  };

  let currentSection: keyof typeof sections | null = null;

  for (const line of rawLines) {
    const heading = detectSectionHeading(line);
    if (heading) {
      currentSection = heading;
      continue;
    }
    if (!currentSection) {
      if (line) headerLines.push(line);
    } else {
      sections[currentSection].push(line);
    }
  }

  // Parse Header (Name, optional Headline, Contact info)
  let fullNameOrLabel = headerLines[0] || 'Candidate Resume';
  let headline: string | undefined = fallbackHeadline;
  let contactItems: string[] = [];

  for (let i = 0; i < headerLines.length; i++) {
    const hl = headerLines[i];
    const hasContactSignals =
      hl.includes('@') ||
      hl.includes('[Email]') ||
      hl.includes('[Phone]') ||
      hl.includes('[LinkedIn') ||
      /\b\d{3}[-.)]\s*\d{3}/.test(hl) ||
      (hl.includes('|') && i === 0);

    if (i === 0 && hl.includes('|')) {
      const parts = hl.split('|').map((p) => p.trim()).filter(Boolean);
      fullNameOrLabel = parts[0] || fullNameOrLabel;
      contactItems.push(...parts.slice(1));
    } else if (i > 0 && hasContactSignals) {
      const sep = hl.includes('|') ? '|' : '·';
      contactItems.push(...hl.split(sep).map((p) => p.trim()).filter(Boolean));
    } else if (i > 0 && !headline) {
      headline = hl;
    } else if (i > 0 && headline && hl.includes('|')) {
      contactItems.push(...hl.split('|').map((p) => p.trim()).filter(Boolean));
    }
  }

  // Parse Summary
  const summary = sections.summary.filter(Boolean).join(' ').trim() || undefined;

  // Parse Skill Groups
  const skillGroups: StructuredResumeSkillGroup[] = [];
  for (const line of sections.skills) {
    if (!line) continue;
    const cleanLine = line.replace(/^[•*\-–]\s*/, '').trim();
    const colonIdx = cleanLine.indexOf(':');
    if (colonIdx > 0 && colonIdx < 36) {
      const category = cleanLine.slice(0, colonIdx).trim();
      const items = cleanLine
        .slice(colonIdx + 1)
        .split(/[,|·]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length > 0) {
        skillGroups.push({ category, items });
      }
    } else {
      const items = cleanLine
        .split(/[,|·]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length > 0) {
        skillGroups.push({ category: 'Core Skills', items });
      }
    }
  }

  // Parse Experience
  const experience: StructuredResumeExperience[] = [];
  let activeExp: StructuredResumeExperience | null = null;

  const isBullet = (l: string) => /^[•*\-–▪]\s+/.test(l);
  const looksLikeMetaLine = (l: string) =>
    /\b(19|20)\d{2}\b|\bpresent\b|\bcurrent\b|\bremote\b/i.test(l) && l.length < 95 && !isBullet(l);

  for (const line of sections.experience) {
    if (!line) {
      continue;
    }

    if (isBullet(line)) {
      const cleanBullet = line.replace(/^[•*\-–▪]\s+/, '').trim();
      if (!activeExp) {
        activeExp = { roleTitle: 'Experience', company: '', bullets: [] };
        experience.push(activeExp);
      }
      activeExp.bullets.push(cleanBullet);
    } else if (activeExp && activeExp.bullets.length === 0 && !activeExp.dates && looksLikeMetaLine(line)) {
      const metaParts = line.split('|').map((p) => p.trim()).filter(Boolean);
      if (metaParts.length >= 2) {
        activeExp.location = metaParts[0];
        activeExp.dates = metaParts.slice(1).join(' | ');
      } else {
        activeExp.dates = line;
      }
    } else {
      // New role header line
      const parts = line.split(/\s+[—–]\s+|\s+\|\s+/).map((p) => p.trim()).filter(Boolean);
      activeExp = {
        roleTitle: parts[0] || line,
        company: parts[1] || '',
        location: parts[2],
        dates: parts[3],
        bullets: [],
      };
      experience.push(activeExp);
    }
  }

  // Parse Education
  const education: StructuredResumeEducation[] = [];
  let activeEdu: StructuredResumeEducation | null = null;
  for (const line of sections.education) {
    if (!line) continue;
    if (isBullet(line)) {
      const detail = line.replace(/^[•*\-–▪]\s+/, '').trim();
      if (activeEdu) {
        activeEdu.details = activeEdu.details ? `${activeEdu.details} · ${detail}` : detail;
      } else {
        education.push({ credential: detail, institution: '' });
      }
    } else {
      const yearMatch = line.match(/\(([^)]*\d{4}[^)]*)\)\s*$/);
      const year = yearMatch ? yearMatch[1].trim() : undefined;
      const withoutYear = yearMatch ? line.slice(0, yearMatch.index).trim() : line;
      const parts = withoutYear.split(/\s+[—–]\s+|\s+\|\s+/).map((p) => p.trim()).filter(Boolean);
      activeEdu = {
        credential: parts[0] || withoutYear,
        institution: parts.slice(1).join(' — '),
        year,
      };
      education.push(activeEdu);
    }
  }

  // Parse Certifications
  const certifications = sections.certifications
    .map((l) => l.replace(/^[•*\-–▪]\s+/, '').trim())
    .filter(Boolean);

  return {
    fullNameOrLabel,
    headline,
    contactItems,
    summary,
    skillGroups,
    experience,
    education,
    certifications,
  };
}
