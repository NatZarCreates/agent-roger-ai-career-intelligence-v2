import { GroundingSource, LiveJobOpening } from '../types/career';

export type JobBoardProviderId = 'remotive' | 'jobicy' | 'himalayas' | 'arbeitnow';

export interface JobBoardProviderCapability {
  id: JobBoardProviderId;
  name: string;
  supportsGeoQuery: boolean;
  coverage: 'global_remote' | 'europe_centric_mixed';
  supportedWorkModes: 'remote_only' | 'mixed';
  description: string;
}

export const JOB_BOARD_PROVIDERS: Record<JobBoardProviderId, JobBoardProviderCapability> = {
  remotive: {
    id: 'remotive',
    name: 'Remotive',
    supportsGeoQuery: false,
    coverage: 'global_remote',
    supportedWorkModes: 'remote_only',
    description: 'Remote-only board supporting keyword search; returns regional restrictions in candidate_required_location.',
  },
  jobicy: {
    id: 'jobicy',
    name: 'Jobicy',
    supportsGeoQuery: true,
    coverage: 'global_remote',
    supportedWorkModes: 'remote_only',
    description: 'Remote-only board supporting country/region geo slug parameter and jobGeo metadata.',
  },
  himalayas: {
    id: 'himalayas',
    name: 'Himalayas',
    supportsGeoQuery: false,
    coverage: 'global_remote',
    supportedWorkModes: 'remote_only',
    description: 'Global remote jobs feed carrying locationRestrictions per listing.',
  },
  arbeitnow: {
    id: 'arbeitnow',
    name: 'Arbeitnow',
    supportsGeoQuery: false,
    coverage: 'europe_centric_mixed',
    supportedWorkModes: 'mixed',
    description: 'Germany/DACH/European-centric mixed on-site and remote job board without geo query filtering.',
  },
};

const NAMED_HTML_ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
  rsquo: "'",
  lsquo: "'",
  rdquo: '"',
  ldquo: '"',
  mdash: '—',
  ndash: '–',
  hellip: '...',
  bull: '·',
  middot: '·',
  copy: '©',
  reg: '®',
  trade: '™',
  euro: '€',
  pound: '£',
};

function decodeHtmlEntities(text: string): string {
  return text.replace(/&([a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);/g, (full, entity: string) => {
    const lower = entity.toLowerCase();
    if (lower in NAMED_HTML_ENTITIES) {
      return NAMED_HTML_ENTITIES[lower];
    }
    if (lower.startsWith('#x')) {
      const code = Number.parseInt(lower.slice(2), 16);
      if (Number.isFinite(code) && code >= 32 && code <= 0x10ffff) {
        return code === 160 ? ' ' : String.fromCodePoint(code);
      }
      return ' ';
    }
    if (lower.startsWith('#')) {
      const code = Number.parseInt(lower.slice(1), 10);
      if (Number.isFinite(code) && code >= 32 && code <= 0x10ffff) {
        return code === 160 ? ' ' : String.fromCodePoint(code);
      }
      return ' ';
    }
    return full;
  });
}

function stripMarkupBlocksAndTags(input: string): string {
  return input
    // Strip HTML comments
    .replace(/<!--[\s\S]*?-->/g, ' ')
    // Remove dangerous or non-prose container blocks and their contents
    .replace(/<(script|style|iframe|noscript|object|embed|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    // Also strip unclosed trailing dangerous tags if truncated upstream
    .replace(/<(script|style|iframe|noscript|object|embed|svg)\b[^>]*>[\s\S]*/gi, ' ')
    // Turn list items and breaks into readable separators
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<li\b[^>]*>/gi, ' · ')
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article|blockquote|ul|ol)>/gi, ' ')
    .replace(/<(p|div|h[1-6]|tr|td|th|section|article|blockquote|ul|ol)\b[^>]*>/gi, ' ')
    // Strip inline formatting tags without adding extra spaces before punctuation
    .replace(/<\/?(strong|b|em|i|u|s|span|a|code|small|mark|sup|sub|font|label|abbr)\b[^>]*>/gi, '')
    // Strip remaining HTML tags (opening/closing/self-closing)
    .replace(/<\/?[a-zA-Z!][a-zA-Z0-9:-]*(?:\s+[^<>]*)?\/?>/g, ' ')
    // Strip malformed/truncated tag fragments with attributes
    .replace(/<[a-zA-Z!][^>\n]{0,200}$/g, ' ');
}

/**
 * Converts HTML (including double-escaped markup like `&lt;p&gt;`) into
 * sanitized, readable plain text without executing or leaving embedded markup.
 */
export function sanitizeJobText(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  let text = String(raw);
  if (!text.trim()) return '';

  // Run up to 2 passes so both raw HTML and HTML-entity-escaped tags (e.g. &lt;p&gt;)
  // are cleanly stripped into readable plain text.
  for (let pass = 0; pass < 2; pass++) {
    text = stripMarkupBlocksAndTags(text);
    const decoded = decodeHtmlEntities(text);
    text = stripMarkupBlocksAndTags(decoded);
  }

  return text
    .replace(/\u00a0/g, ' ')
    .replace(/\s*·\s*(?:·\s*)+/g, ' · ')
    .replace(/^\s*·\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const US_STATE_CODES = new Set([
  'al', 'ak', 'az', 'ar', 'ca', 'co', 'ct', 'fl', 'ga', 'hi', 'id', 'il', 'in', 'ia',
  'ks', 'ky', 'la', 'me', 'md', 'ma', 'mi', 'mn', 'ms', 'mo', 'mt', 'ne', 'nv', 'nh',
  'nj', 'nm', 'ny', 'nc', 'nd', 'oh', 'ok', 'or', 'pa', 'ri', 'sc', 'sd', 'tn', 'tx',
  'ut', 'vt', 'va', 'wa', 'wv', 'wi', 'wy', 'dc',
  // Note: 'de' handled carefully below to avoid colliding with Germany (DE) ISO country code
]);

const US_STATE_NAMES = [
  'alabama', 'alaska', 'arizona', 'arkansas', 'california', 'colorado', 'connecticut',
  'delaware', 'florida', 'georgia', 'hawaii', 'idaho', 'illinois', 'indiana', 'iowa',
  'kansas', 'kentucky', 'louisiana', 'maine', 'maryland', 'massachusetts', 'michigan',
  'minnesota', 'mississippi', 'missouri', 'montana', 'nebraska', 'nevada', 'new hampshire',
  'new jersey', 'new mexico', 'new york', 'north carolina', 'north dakota', 'ohio',
  'oklahoma', 'oregon', 'pennsylvania', 'rhode island', 'south carolina', 'south dakota',
  'tennessee', 'texas', 'utah', 'vermont', 'virginia', 'washington', 'west virginia',
  'wisconsin', 'wyoming', 'district of columbia',
];

const US_MAJOR_CITIES = [
  'new york', 'nyc', 'san francisco', 'sf bay', 'bay area', 'silicon valley', 'palo alto',
  'mountain view', 'menlo park', 'sunnyvale', 'san jose', 'los angeles', 'san diego',
  'seattle', 'bellevue', 'austin', 'dallas', 'houston', 'boston', 'cambridge, ma',
  'chicago', 'denver', 'boulder', 'atlanta', 'miami', 'washington dc', 'washington, dc',
  'raleigh', 'durham', 'charlotte', 'philadelphia', 'pittsburgh', 'minneapolis',
  'salt lake city', 'portland, or', 'phoenix', 'detroit', 'nashville', 'columbus',
  'wilmington, de',
];

const NON_US_COUNTRIES_AND_REGIONS = [
  'germany', 'deutschland', 'berlin', 'münchen', 'munchen', 'munich', 'hamburg',
  'frankfurt', 'stuttgart', 'köln', 'koln', 'cologne', 'düsseldorf', 'dusseldorf',
  'leipzig', 'dresden', 'nuremberg', 'nürnberg', 'bavaria', 'bayern', 'nrw', 'dach',
  'austria', 'vienna', 'wien', 'graz', 'switzerland', 'zurich', 'zürich', 'geneva', 'basel',
  'europe', 'european union', 'emea', 'eea',
  'united kingdom', 'great britain', 'england', 'scotland', 'wales', 'london',
  'manchester', 'edinburgh', 'bristol', 'birmingham', 'ireland', 'dublin',
  'france', 'paris', 'lyon', 'spain', 'madrid', 'barcelona', 'italy', 'milan', 'rome',
  'netherlands', 'amsterdam', 'rotterdam', 'utrecht', 'belgium', 'brussels', 'antwerp',
  'poland', 'warsaw', 'krakow', 'wroclaw', 'portugal', 'lisbon', 'porto',
  'sweden', 'stockholm', 'gothenburg', 'norway', 'oslo', 'denmark', 'copenhagen',
  'finland', 'helsinki', 'czech', 'czechia', 'prague', 'romania', 'bucharest',
  'hungary', 'budapest', 'greece', 'athens', 'ukraine', 'kyiv', 'estonia', 'tallinn',
  'latvia', 'lithuania', 'croatia', 'bulgaria', 'serbia', 'slovakia', 'slovenia',
  'india', 'bangalore', 'bengaluru', 'hyderabad', 'mumbai', 'delhi', 'new delhi', 'pune', 'chennai', 'noida', 'gurgaon',
  'australia', 'sydney', 'melbourne', 'brisbane', 'new zealand', 'auckland',
  'singapore', 'japan', 'tokyo', 'osaka', 'china', 'beijing', 'shanghai', 'hong kong', 'taiwan', 'korea', 'seoul',
  'brazil', 'sao paulo', 'são paulo', 'mexico', 'argentina', 'buenos aires', 'colombia', 'bogota', 'chile',
  'latam', 'latin america', 'south america', 'apac', 'asia pacific', 'southeast asia', 'middle east', 'africa',
  'israel', 'tel aviv', 'dubai', 'united arab emirates', 'uae', 'saudi arabia',
  'nigeria', 'kenya', 'south africa', 'egypt', 'pakistan', 'philippines', 'vietnam', 'indonesia',
];

type CountryCode = 'US' | 'CA' | 'UK' | 'DE' | 'EU' | 'AU' | 'IN' | 'ANY';

interface ParsedLocationRequest {
  raw: string;
  normalized: string;
  isWorldwide: boolean;
  isRemoteKeywordOnly: boolean;
  country: CountryCode;
  specificSubTokens: string[];
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(textLower: string, phrase: string): boolean {
  if (!phrase) return false;
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}($|[^a-z0-9])`, 'i').test(textLower);
}

function hasUsStateAbbreviation(rawText: string): boolean {
  // Match comma-separated or trailing ", TX" / "(CA)" / "TX, USA" style US state codes
  const matches = rawText.matchAll(/(?:,\s*|\(\s*)([A-Z]{2})(?:\s*\)|,|\s+\d{5}|\b)/g);
  for (const m of matches) {
    const code = m[1].toLowerCase();
    if (US_STATE_CODES.has(code)) return true;
    // 'DE' is Delaware only if German context is NOT present
    if (code === 'de' && !/\b(berlin|münchen|munich|hamburg|frankfurt|germany|deutschland|bavaria|bayern|cologne|köln|stuttgart)\b/i.test(rawText)) {
      return true;
    }
  }
  return false;
}

function hasUsMention(rawText: string): boolean {
  const cleaned = rawText
    .replace(/\b(outside\s+(the\s+)?us|non-us|excluding\s+(the\s+)?us|except\s+(the\s+)?us|ex-us)\b/gi, ' ')
    .trim();
  const lower = cleaned.toLowerCase();
  if (/\b(united states|u\.?s\.?a?|usa|north america|americas)\b/i.test(lower)) return true;
  if (/\bus\b/i.test(lower)) return true;
  if (hasUsStateAbbreviation(cleaned)) return true;
  for (const state of US_STATE_NAMES) {
    if (containsKeyword(lower, state)) return true;
  }
  for (const city of US_MAJOR_CITIES) {
    if (containsKeyword(lower, city)) return true;
  }
  return false;
}

function hasGermanyMention(rawText: string): boolean {
  const textLower = rawText.toLowerCase();
  if (
    /\b(germany|deutschland|berlin|münchen|munchen|munich|hamburg|frankfurt|stuttgart|köln|koln|cologne|düsseldorf|dusseldorf|leipzig|dresden|nuremberg|nürnberg|bavaria|bayern|dach)\b/i.test(
      textLower
    )
  ) {
    return true;
  }
  // Explicit uppercase country code "DE" (e.g. "Munich, DE" or "DE - Remote"), excluding Delaware US cities
  if (
    /(?:^|[\s,(/-])DE(?:$|[\s,)/-])/.test(rawText) &&
    !/\b(delaware|wilmington|newark|dover|middletown|smyrna|united states|usa|us)\b/i.test(textLower)
  ) {
    return true;
  }
  return false;
}

export function parseRequestedLocation(requestedLocation: string): ParsedLocationRequest {
  const raw = sanitizeJobText(requestedLocation || '');
  const normalized = raw.toLowerCase();

  if (!normalized || /^(any|anywhere|worldwide|global|all|all locations?)$/i.test(normalized)) {
    return {
      raw,
      normalized,
      isWorldwide: true,
      isRemoteKeywordOnly: false,
      country: 'ANY',
      specificSubTokens: [],
    };
  }

  if (normalized === 'remote') {
    return {
      raw,
      normalized,
      isWorldwide: true,
      isRemoteKeywordOnly: true,
      country: 'ANY',
      specificSubTokens: [],
    };
  }

  let country: CountryCode = 'ANY';
  if (hasUsMention(raw)) {
    country = 'US';
  } else if (/\b(united kingdom|uk|u\.k\.|great britain|england|scotland|wales|london|manchester|edinburgh)\b/i.test(normalized)) {
    country = 'UK';
  } else if (/\b(canada|toronto|vancouver|montreal|ottawa|calgary|waterloo|ontario|british columbia|quebec)\b/i.test(normalized)) {
    country = 'CA';
  } else if (hasGermanyMention(raw)) {
    country = 'DE';
  } else if (/\b(europe|european union|eu|emea|eea)\b/i.test(normalized)) {
    country = 'EU';
  } else if (/\b(australia|sydney|melbourne|brisbane)\b/i.test(normalized)) {
    country = 'AU';
  } else if (/\b(india|bangalore|bengaluru|hyderabad|mumbai|delhi|pune)\b/i.test(normalized)) {
    country = 'IN';
  }

  const genericCountryWords = new Set([
    'united', 'states', 'usa', 'us', 'america', 'united', 'kingdom', 'uk',
    'canada', 'germany', 'deutschland', 'europe', 'eu', 'emea', 'australia', 'india', 'remote',
  ]);

  const specificSubTokens = normalized
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !genericCountryWords.has(t));

  return {
    raw,
    normalized,
    isWorldwide: false,
    isRemoteKeywordOnly: false,
    country,
    specificSubTokens,
  };
}

export function getJobicyGeoSlug(requestedLocation: string): string {
  const parsed = parseRequestedLocation(requestedLocation);
  switch (parsed.country) {
    case 'US':
      return 'usa';
    case 'UK':
      return 'uk';
    case 'CA':
      return 'canada';
    case 'DE':
      return 'germany';
    case 'EU':
      return 'europe';
    case 'AU':
      return 'australia';
    default:
      return '';
  }
}

export function shouldQueryProvider(
  providerId: JobBoardProviderId,
  requestedLocation: string,
  requestedWorkMode: string
): boolean {
  const capability = JOB_BOARD_PROVIDERS[providerId];
  const modeLower = String(requestedWorkMode || 'any').trim().toLowerCase();

  // Remote-only boards cannot satisfy strictly on-site searches
  if (modeLower === 'onsite' && capability.supportedWorkModes === 'remote_only') {
    return false;
  }

  // Arbeitnow does not support geo queries and its inventory is predominantly Germany/DACH/Europe.
  // Only query it when the requested location targets Germany/Europe or is unrestricted worldwide.
  if (providerId === 'arbeitnow') {
    const parsed = parseRequestedLocation(requestedLocation);
    if (!parsed.isWorldwide && parsed.country !== 'DE' && parsed.country !== 'EU') {
      // Allow if user explicitly entered another European country/city name
      const euroCountryMatch = /\b(austria|switzerland|france|spain|italy|netherlands|belgium|poland|portugal|sweden|norway|denmark|finland|ireland|czech|romania|berlin|munich|münchen|hamburg|frankfurt|paris|amsterdam|london)\b/i.test(
        parsed.normalized
      );
      if (!euroCountryMatch) {
        return false;
      }
    }
  }

  return true;
}

function isExplicitWorldwideRemote(locationText: string): boolean {
  const lower = locationText.toLowerCase();
  return /\b(worldwide|anywhere|global|any location|work from anywhere|remote\s*\/\s*worldwide)\b/i.test(lower);
}

function hasExplicitNonUsRestriction(rawLocText: string): boolean {
  const lower = rawLocText.toLowerCase();
  if (/\b(outside us|outside the us|non-us|excluding us|except us|ex-us|international)\b/i.test(lower)) {
    return true;
  }
  if (hasGermanyMention(rawLocText)) return true;

  for (const term of NON_US_COUNTRIES_AND_REGIONS) {
    if (containsKeyword(lower, term)) return true;
  }
  if (/\b(eu|uk|ca|au|de|fr|nl|es|it|pl|se|ch|at|in|br|mx)\s+only\b/i.test(lower)) {
    return true;
  }
  if (/\bonly\s+(in\s+)?(canada|uk|europe|germany|india|australia|eu|emea|latam|apac)\b/i.test(lower)) {
    return true;
  }
  // Canada alone (without US/North America/Americas/Worldwide) is not US-eligible
  if (containsKeyword(lower, 'canada') || containsKeyword(lower, 'toronto') || containsKeyword(lower, 'vancouver') || containsKeyword(lower, 'montreal')) {
    if (!/\b(usa|us|united states|north america|americas|worldwide|anywhere)\b/i.test(lower)) {
      return true;
    }
  }
  return false;
}

export function isJobLocationAndModeEligible(
  candidate: {
    title?: string;
    location?: string;
    workType?: string;
    sourceName?: string;
  },
  requestedLocation: string,
  requestedWorkMode: string
): boolean {
  const modeLower = String(requestedWorkMode || 'any').trim().toLowerCase();
  const parsedReq = parseRequestedLocation(requestedLocation);

  const rawLocation = sanitizeJobText(candidate.location || '');
  const rawTitle = sanitizeJobText(candidate.title || '');
  const locLower = rawLocation.toLowerCase();
  const titleLower = rawTitle.toLowerCase();
  const workTypeLower = String(candidate.workType || 'Not specified').trim().toLowerCase();
  const sourceLower = String(candidate.sourceName || '').trim().toLowerCase();

  const isRemoteListing =
    workTypeLower === 'remote' ||
    /\bremote\b/i.test(locLower) ||
    /\bremote\b/i.test(titleLower);
  const isHybridListing = workTypeLower === 'hybrid' || /\bhybrid\b/i.test(locLower);

  // 1. Work-mode eligibility checks
  if (modeLower === 'remote' && !isRemoteListing) {
    return false;
  }
  if (modeLower === 'onsite') {
    if (workTypeLower === 'remote' || isHybridListing) return false;
    if (/^(remote|worldwide|anywhere|remote\s*\/\s*worldwide)$/i.test(locLower)) return false;
  }
  if (modeLower === 'hybrid') {
    if (workTypeLower === 'remote' && !isHybridListing) return false;
  }

  // 2. If user asked for "Remote" only (no country/city), ensure listing actually supports Remote
  if (parsedReq.isRemoteKeywordOnly) {
    return isRemoteListing;
  }

  // 3. Worldwide / Any location requested
  if (parsedReq.isWorldwide) {
    return true;
  }

  // Extract bracketed/parenthetical location tags inside title e.g. "AI Specialist (Berlin, Germany)"
  const titleLocHints: string[] = [];
  for (const m of rawTitle.matchAll(/[\(\[]([^()\[\]]{2,60})[\)\]]/g)) {
    titleLocHints.push(m[1]);
  }
  const combinedLocSurface = [rawLocation, ...titleLocHints].filter(Boolean).join(' | ');
  const combinedLower = combinedLocSurface.toLowerCase();

  // 4. Country-specific deterministic filtering
  if (parsedReq.country === 'US') {
    const jobHasUs = hasUsMention(combinedLocSurface);
    const jobWorldwide = isExplicitWorldwideRemote(rawLocation);
    const jobHasForeign = hasExplicitNonUsRestriction(combinedLocSurface);

    // Explicitly foreign region without US mention (e.g. Berlin, München, Germany, EMEA, UK, Canada-only)
    if (jobHasForeign && !jobHasUs && !jobWorldwide) {
      return false;
    }

    // Reject Europe-centric Arbeitnow bare "Remote" unless it explicitly names US or Worldwide
    if (sourceLower.includes('arbeitnow') && !jobHasUs && !jobWorldwide) {
      return false;
    }

    // If user requested a specific US city/state (e.g. "Austin, TX" or "California")
    if (parsedReq.specificSubTokens.length > 0) {
      const matchesSubToken = parsedReq.specificSubTokens.some((tok) => containsKeyword(combinedLower, tok));
      if (modeLower === 'onsite') {
        // On-site search for a specific city/state must match that US location and cannot be remote-only
        return matchesSubToken && !jobWorldwide;
      }
      if (isRemoteListing) {
        // Remote listings accessible from the requested US city/state: US-wide, Worldwide, or matching city/state
        if (matchesSubToken) return true;
        if (jobHasUs && !/\bonly\b/i.test(locLower)) return true;
        if (jobHasUs && /\b(us|usa|united states)\s+only\b/i.test(locLower)) return true;
        if (jobWorldwide) return true;
        // Bare "Remote" on remote boards without foreign flags
        if (/^remote$/i.test(locLower) && !jobHasForeign && !sourceLower.includes('arbeitnow')) return true;
        return false;
      }
      // On-site/Hybrid in another specific US city (e.g. NYC when searching Austin) doesn't qualify
      return matchesSubToken;
    }

    // User requested general "United States":
    if (modeLower === 'onsite') {
      // Must explicitly have a physical US location (not just Worldwide/Remote)
      return jobHasUs && !isRemoteListing;
    }

    if (jobHasUs) return true;
    if (jobWorldwide && isRemoteListing && !jobHasForeign) return true;

    // Bare "Remote" (no country tag at all) on non-European remote boards when mode allows remote
    if (/^remote$/i.test(locLower) && isRemoteListing && !jobHasForeign && !sourceLower.includes('arbeitnow')) {
      return true;
    }

    return false;
  }

  // Germany / DACH requested
  if (parsedReq.country === 'DE') {
    const jobHasDe = hasGermanyMention(combinedLocSurface);
    const jobWorldwide = isExplicitWorldwideRemote(rawLocation);
    const jobHasEu = /\b(europe|eu|dach|emea)\b/i.test(combinedLower);
    const subMatch =
      parsedReq.specificSubTokens.length === 0 ||
      parsedReq.specificSubTokens.some((tok) => containsKeyword(combinedLower, tok));

    if (modeLower === 'onsite') {
      return jobHasDe && subMatch && !isRemoteListing;
    }
    if (jobHasDe) {
      return parsedReq.specificSubTokens.length === 0 || subMatch || isRemoteListing;
    }
    if ((jobWorldwide || jobHasEu) && isRemoteListing && !/\b(usa|us|canada|uk)\s+only\b/i.test(combinedLower)) {
      return true;
    }
    return false;
  }

  // United Kingdom requested
  if (parsedReq.country === 'UK') {
    const jobHasUk = /\b(united kingdom|uk|u\.k\.|great britain|england|scotland|wales|london|manchester|edinburgh|bristol)\b/i.test(combinedLower);
    const jobWorldwide = isExplicitWorldwideRemote(rawLocation);
    if (modeLower === 'onsite') return jobHasUk && !isRemoteListing;
    if (jobHasUk) return true;
    if (jobWorldwide && isRemoteListing) return true;
    return false;
  }

  // Canada requested
  if (parsedReq.country === 'CA') {
    const jobHasCa = /\b(canada|toronto|vancouver|montreal|ottawa|calgary|waterloo|ontario|british columbia|quebec|north america|americas)\b/i.test(combinedLower);
    const jobWorldwide = isExplicitWorldwideRemote(rawLocation);
    if (modeLower === 'onsite') return jobHasCa && !isRemoteListing;
    if (jobHasCa) return true;
    if (jobWorldwide && isRemoteListing) return true;
    return false;
  }

  // Europe / EU requested
  if (parsedReq.country === 'EU') {
    const jobHasEu =
      /\b(europe|european union|eu|emea|eea|dach|germany|berlin|munich|münchen|france|paris|spain|madrid|barcelona|netherlands|amsterdam|ireland|dublin|poland|portugal|sweden|italy)\b/i.test(
        combinedLower
      );
    const jobWorldwide = isExplicitWorldwideRemote(rawLocation);
    if (modeLower === 'onsite') return jobHasEu && !isRemoteListing;
    return jobHasEu || (jobWorldwide && isRemoteListing);
  }

  // Other custom country / city request:
  const queryTokens = parsedReq.normalized.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  const directMatch =
    containsKeyword(combinedLower, parsedReq.normalized) ||
    (queryTokens.length > 0 && queryTokens.every((t) => containsKeyword(combinedLower, t)));
  const jobWorldwide = isExplicitWorldwideRemote(rawLocation);

  if (modeLower === 'onsite') {
    return directMatch && !isRemoteListing;
  }
  return directMatch || (jobWorldwide && isRemoteListing);
}

export function filterEligibleJobOpenings<
  T extends { title?: string; location?: string; workType?: string; sourceName?: string }
>(openings: T[], requestedLocation: string, requestedWorkMode: string): T[] {
  if (!Array.isArray(openings)) return [];
  return openings.filter((item) =>
    isJobLocationAndModeEligible(item, requestedLocation, requestedWorkMode)
  );
}

export function sanitizeJobOpening(opening: LiveJobOpening): LiveJobOpening {
  return {
    ...opening,
    title: sanitizeJobText(opening.title).slice(0, 140) || 'Untitled Role',
    company: sanitizeJobText(opening.company).slice(0, 120) || 'Hiring Organization',
    location: sanitizeJobText(opening.location).slice(0, 100) || 'Not specified',
    salaryRange: sanitizeJobText(opening.salaryRange).slice(0, 80) || 'Not listed',
    postedHint: sanitizeJobText(opening.postedHint).slice(0, 60) || 'Active listing',
    summary: sanitizeJobText(opening.summary).slice(0, 420) || 'Public job listing matching your search criteria.',
    whyItFits: sanitizeJobText(opening.whyItFits).slice(0, 260),
    sourceName: sanitizeJobText(opening.sourceName).slice(0, 80) || 'Public Job Board',
  };
}

const CONTRADICTORY_SHORTAGE_PATTERN =
  /\b(no matching|no eligible|zero matching|0 openings|could not find any|none matched|shortage of matching|no direct live feed hits)\b/i;

export function reconcileJobSearchResponse(params: {
  query: string;
  location: string;
  workMode: string;
  marketNote: string;
  openings: LiveJobOpening[];
  groundingSources: GroundingSource[];
}): {
  openings: LiveJobOpening[];
  marketNote: string;
  groundingSources: GroundingSource[];
} {
  const cleanQuery = sanitizeJobText(params.query);
  const cleanLocation = sanitizeJobText(params.location) || 'United States';
  const cleanWorkMode = sanitizeJobText(params.workMode) || 'any';

  const sanitizedOpenings = (Array.isArray(params.openings) ? params.openings : []).map(sanitizeJobOpening);
  const eligibleOpenings = filterEligibleJobOpenings(sanitizedOpenings, cleanLocation, cleanWorkMode);

  let finalNote = sanitizeJobText(params.marketNote);

  if (eligibleOpenings.length === 0) {
    finalNote = `0 eligible live openings found for "${cleanQuery}" in ${cleanLocation}${cleanWorkMode !== 'any' ? ` (${cleanWorkMode})` : ''}. Use the Google Jobs, LinkedIn, or Indeed links above to search active employer postings directly.`;
    return {
      openings: [],
      marketNote: finalNote,
      groundingSources: [],
    };
  }

  // If the AI/fallback marketNote claims there are no matching openings or a shortage when eligible results ARE returned,
  // replace it with an accurate factual summary matching the exact eligible result count.
  const countMismatch =
    !finalNote ||
    CONTRADICTORY_SHORTAGE_PATTERN.test(finalNote) ||
    (() => {
      const m = finalNote.match(/\b(\d+)\s+(?:live\s+)?(?:eligible\s+)?(?:openings?|positions?|roles?|listings?)\b/i);
      return Boolean(m && Number(m[1]) !== eligibleOpenings.length);
    })();

  if (countMismatch) {
    const plural = eligibleOpenings.length === 1 ? 'opening' : 'openings';
    finalNote = `Found ${eligibleOpenings.length} geographically eligible live ${plural} for "${cleanQuery}" matching ${cleanLocation}. Click any listing to inspect full qualifications or apply online.`;
  }

  // Align grounding sources strictly to eligible openings when openings exist
  const eligibleUris = new Set(eligibleOpenings.map((o) => o.applyUrl));
  const cleanedSources = (Array.isArray(params.groundingSources) ? params.groundingSources : [])
    .map((s) => ({
      title: sanitizeJobText(s.title).slice(0, 140),
      uri: String(s.uri || '').trim(),
    }))
    .filter((s) => s.title && s.uri && eligibleUris.has(s.uri));

  const finalSources: GroundingSource[] =
    cleanedSources.length > 0
      ? cleanedSources.slice(0, 8)
      : eligibleOpenings.slice(0, 8).map((o) => ({
          title: `${o.title} — ${o.company} (${o.sourceName})`,
          uri: o.applyUrl,
        }));

  return {
    openings: eligibleOpenings,
    marketNote: finalNote.slice(0, 420),
    groundingSources: finalSources,
  };
}
