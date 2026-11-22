export interface RetryOptions {
  maxRetries?: number; // default 2
  baseDelayMs?: number; // default 1000ms
  maxDelayMs?: number; // default 10000ms
  jitterMs?: number; // default 500ms
  sleepFn?: (ms: number) => Promise<void>;
}

export interface ErrorClassification {
  isTransient: boolean;
  statusCode: number;
  retryAfterMs?: number;
  sanitizedMessage: string;
}

/**
 * Classifies Gemini API errors into transient (retryable) and permanent (non-retryable),
 * extracts Retry-After information when present, and returns sanitized user-friendly messages.
 */
export function classifyGeminiError(err: any): ErrorClassification {
  const rawMsg = err?.message || String(err || '');
  const msg = rawMsg.toLowerCase();
  const status = Number(err?.status || err?.statusCode || 0);

  // Extract Retry-After if present in headers or error message
  let retryAfterMs: number | undefined = undefined;
  const retryHeader =
    err?.response?.headers?.get?.('retry-after') ||
    err?.headers?.['retry-after'] ||
    err?.headers?.get?.('retry-after');

  if (retryHeader) {
    const parsedSec = Number(retryHeader);
    if (!isNaN(parsedSec) && parsedSec > 0) {
      retryAfterMs = parsedSec * 1000;
    }
  }

  if (!retryAfterMs) {
    const match = msg.match(/retry[- ]after\s*[:=]?\s*([0-9]+)\s*s?/i);
    if (match && match[1]) {
      const parsedSec = Number(match[1]);
      if (!isNaN(parsedSec) && parsedSec > 0) {
        retryAfterMs = parsedSec * 1000;
      }
    }
  }

  // 1. Permanent failures - DO NOT RETRY
  // Authentication & Credentials (401)
  if (
    status === 401 ||
    msg.includes('api key not valid') ||
    msg.includes('api_key_invalid') ||
    msg.includes('unauthenticated') ||
    msg.includes('invalid api key')
  ) {
    return {
      isTransient: false,
      statusCode: 401,
      sanitizedMessage: 'Invalid or unauthorized Gemini API key. Please check your API key configuration in Settings > Secrets.',
    };
  }

  // Permissions & Project access (403)
  if (
    status === 403 ||
    msg.includes('permission_denied') ||
    msg.includes('permission denied') ||
    msg.includes('forbidden')
  ) {
    return {
      isTransient: false,
      statusCode: 403,
      sanitizedMessage: 'Access denied to the Gemini API. Please verify your project permissions and billing status.',
    };
  }

  // Bad / Invalid Request Format (400)
  if (
    status === 400 ||
    msg.includes('invalid_argument') ||
    msg.includes('bad request') ||
    msg.includes('invalid argument')
  ) {
    return {
      isTransient: false,
      statusCode: 400,
      sanitizedMessage: 'Invalid analysis request. Please verify the resume and job description inputs.',
    };
  }

  // Model not found (404)
  if (
    status === 404 ||
    msg.includes('not_found') ||
    msg.includes('model not found')
  ) {
    return {
      isTransient: false,
      statusCode: 404,
      sanitizedMessage: 'The requested AI model endpoint was not found or is currently unsupported.',
    };
  }

  // 2. Transient failures - RETRY WITH EXPONENTIAL BACKOFF & JITTER
  // HTTP 503 / Service Unavailable / Model Overloaded
  if (
    status === 503 ||
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('service unavailable')
  ) {
    return {
      isTransient: true,
      statusCode: 503,
      retryAfterMs,
      sanitizedMessage: 'The AI model is temporarily experiencing peak demand (503 Service Unavailable). Please retry in a moment.',
    };
  }

  // HTTP 429 / RESOURCE_EXHAUSTED / Rate Limit
  if (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit') ||
    msg.includes('quota exceeded') ||
    msg.includes('too many requests')
  ) {
    return {
      isTransient: true,
      statusCode: 429,
      retryAfterMs,
      sanitizedMessage: 'AI request limit reached (429 Rate Limit). The system is retrying automatically; please retry if this persists.',
    };
  }

  // Gateway and Server transient errors (500, 502, 504)
  if (
    status === 500 ||
    status === 502 ||
    status === 504 ||
    msg.includes('502 bad gateway') ||
    msg.includes('504 gateway timeout') ||
    msg.includes('internal error')
  ) {
    return {
      isTransient: true,
      statusCode: status || 503,
      retryAfterMs,
      sanitizedMessage: 'The AI service encountered a temporary server error. Please retry your request.',
    };
  }

  // Network dropouts & timeouts
  if (
    msg.includes('fetch failed') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('enotfound') ||
    msg.includes('socket hang up') ||
    msg.includes('network')
  ) {
    return {
      isTransient: true,
      statusCode: 503,
      retryAfterMs,
      sanitizedMessage: 'A temporary network interruption occurred while communicating with the AI service. Please retry.',
    };
  }

  // Default fallback
  return {
    isTransient: false,
    statusCode: status || 500,
    sanitizedMessage: rawMsg || 'Failed to complete AI career intelligence analysis.',
  };
}

/**
 * Executes an operation with up to maxRetries attempts on transient failures,
 * applying exponential backoff and jitter or honoring Retry-After when available.
 * Fails fast immediately without retrying if a permanent error is detected.
 */
export async function executeWithRetry<T>(
  operation: (attempt: number) => Promise<T>,
  modelName: string,
  options: RetryOptions = {}
): Promise<T> {
  const maxRetries = options.maxRetries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 1000;
  const maxDelayMs = options.maxDelayMs ?? 10000;
  const jitterMs = options.jitterMs ?? 500;
  const sleep = options.sleepFn ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));

  let lastError: any = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 0) {
        console.log(`[Retry] Attempt ${attempt}/${maxRetries} for ${modelName}...`);
      }
      return await operation(attempt);
    } catch (err: any) {
      lastError = err;
      const classification = classifyGeminiError(err);

      // Do NOT retry permanent errors (e.g. 401, 403, 400)
      if (!classification.isTransient) {
        console.warn(
          `[Permanent Error] ${modelName} encountered non-retryable error (${classification.statusCode}): ${classification.sanitizedMessage}`
        );
        const permanentError = new Error(classification.sanitizedMessage);
        (permanentError as any).isTransient = false;
        (permanentError as any).statusCode = classification.statusCode;
        (permanentError as any).originalError = err;
        throw permanentError;
      }

      // Exhausted retries for this model
      if (attempt >= maxRetries) {
        console.warn(
          `[Retry Limit Exceeded] ${modelName} exhausted ${maxRetries} retries: ${classification.sanitizedMessage}`
        );
        const exhaustedError = new Error(classification.sanitizedMessage);
        (exhaustedError as any).isTransient = true;
        (exhaustedError as any).statusCode = classification.statusCode;
        (exhaustedError as any).originalError = err;
        throw exhaustedError;
      }

      // Calculate backoff: use Retry-After if provided, else exponential + jitter
      let delayMs: number;
      if (classification.retryAfterMs && classification.retryAfterMs > 0) {
        delayMs = Math.min(classification.retryAfterMs, maxDelayMs);
      } else {
        const exponential = baseDelayMs * Math.pow(2, attempt);
        const randomJitter = Math.floor(Math.random() * jitterMs);
        delayMs = Math.min(exponential + randomJitter, maxDelayMs);
      }

      console.warn(
        `[Transient Error ${classification.statusCode}] ${modelName}: ${err?.message || 'Error'}. Retrying in ${delayMs}ms (attempt ${attempt + 1}/${maxRetries})...`
      );
      await sleep(delayMs);
    }
  }

  throw lastError;
}
