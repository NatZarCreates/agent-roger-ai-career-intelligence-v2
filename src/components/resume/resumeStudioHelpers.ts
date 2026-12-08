import { Target, Search, Compass, Award } from 'lucide-react';
import type React from 'react';
import { StructuredResumeDocument } from '../../types/career';
import { parseResumeTextToDocument } from '../../utils/resumeFormatter';

export type ResumeFocusMode = 'impact' | 'ats' | 'pivot' | 'executive';

export interface OptimizationModeOption {
  id: ResumeFocusMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const OPTIMIZATION_MODE_OPTIONS: OptimizationModeOption[] = [
  {
    id: 'impact',
    label: 'Impact & Metrics',
    description:
      'Strengthens action verbs and clarifies measurable outcomes using bracketed placeholders where stats are needed.',
    icon: Target,
  },
  {
    id: 'ats',
    label: 'ATS & Keywords',
    description:
      'Sharpens standard headings, role-aligned terms, and clean single-column scannability.',
    icon: Search,
  },
  {
    id: 'pivot',
    label: 'Career Pivot Framing',
    description:
      'Highlights transferable experience to connect your existing background with a new direction.',
    icon: Compass,
  },
  {
    id: 'executive',
    label: 'Executive Polish',
    description:
      'Refines strategic ownership, cross-functional scope, and concise senior-level framing.',
    icon: Award,
  },
];

export interface SourceResumeInspection {
  wordCount: number;
  lineCount: number;
  hasContent: boolean;
  isLongEnoughToImprove: boolean;
  hasAnonymizedPlaceholders: boolean;
  hasReliableStructuredPreview: boolean;
  parsedDocument: StructuredResumeDocument | null;
}

/**
 * Inspects editable source resume text so the document workspace can decide
 * whether StructuredResumeDocument covers the content reliably or should fall
 * back to a readable plain-text document sheet without dropping lines.
 */
export function inspectSourceResumeDocument(
  rawText: string | null | undefined
): SourceResumeInspection {
  const text = typeof rawText === 'string' ? rawText : '';
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      lineCount: 0,
      hasContent: false,
      isLongEnoughToImprove: false,
      hasAnonymizedPlaceholders: false,
      hasReliableStructuredPreview: false,
      parsedDocument: null,
    };
  }

  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const hasAnonymizedPlaceholders =
    /\[(?:email|phone|linkedin(?:\s+url)?|portfolio|redacted[^\]]*|name|candidate[^\]]*)\]/i.test(
      trimmed
    ) || /\bcandidate\s*[a-z0-9]?\b/i.test(trimmed);

  const parsed = parseResumeTextToDocument(trimmed);
  const structuredSectionCount =
    (parsed.summary ? 1 : 0) +
    (parsed.skillGroups.length > 0 ? 1 : 0) +
    (parsed.experience.length > 0 ? 1 : 0) +
    (parsed.education.length > 0 ? 1 : 0) +
    (parsed.certifications && parsed.certifications.length > 0 ? 1 : 0);

  // Count how many words made it into parsed structured fields so we don't hide unparsed sections
  const parsedWordsText = [
    parsed.fullNameOrLabel,
    parsed.headline || '',
    ...parsed.contactItems,
    parsed.summary || '',
    ...parsed.skillGroups.flatMap((g) => [g.category, ...g.items]),
    ...parsed.experience.flatMap((e) => [
      e.roleTitle,
      e.company,
      e.location || '',
      e.dates || '',
      ...e.bullets,
    ]),
    ...parsed.education.flatMap((e) => [
      e.credential,
      e.institution,
      e.year || '',
      e.details || '',
    ]),
    ...(parsed.certifications || []),
  ]
    .join(' ')
    .trim();

  const parsedWordCount = parsedWordsText
    ? parsedWordsText.split(/\s+/).filter(Boolean).length
    : 0;
  const coverageRatio = wordCount > 0 ? parsedWordCount / wordCount : 0;

  const hasReliableStructuredPreview =
    structuredSectionCount >= 1 &&
    (parsed.fullNameOrLabel || '').length <= 90 &&
    coverageRatio >= 0.72;

  return {
    wordCount,
    lineCount: lines.length,
    hasContent: true,
    isLongEnoughToImprove: trimmed.length >= 30,
    hasAnonymizedPlaceholders,
    hasReliableStructuredPreview,
    parsedDocument: parsed,
  };
}

/**
 * Extracts bracketed fill-in placeholders (e.g. [X%], [optional: ...]) from a draft
 * so users know which claims require their confirmation before sending.
 * Ignores intentional privacy-redaction tokens like [Email], [Phone], [LinkedIn URL].
 */
export function extractPlaceholdersRequiringConfirmation(
  draftText: string | null | undefined
): string[] {
  const text = typeof draftText === 'string' ? draftText : '';
  if (!text) return [];

  const matches = text.match(/\[[^\]]{1,80}\]/g) || [];
  const privacyTokenPattern =
    /^\[(?:email|phone|linkedin(?:\s+url)?|portfolio|address|location|name|candidate(?:\s+name)?|redacted[^\]]*)\]$/i;

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const raw of matches) {
    if (privacyTokenPattern.test(raw.trim())) continue;
    const key = raw.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(raw.trim());
    }
  }
  return unique;
}
