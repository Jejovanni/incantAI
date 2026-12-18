import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GEMINI_TIMEOUT_MS,
  GEMINI_MAX_ATTEMPTS,
  GEMINI_RETRY_BASE_DELAY_MS,
} from '../core/constants';
import {
  AppError,
  InvalidAiResponseError,
  UpstreamAiError,
} from '../core/errors';
import type { GenerateStructuredJsonParams } from '../core/types';
import { recordGeminiTokenUsage } from '../middleware/security';
import { getGeminiClient } from './client';

function isTransientUpstreamError(message: string): boolean {
  return (
    message.includes('503') ||
    message.includes('500') ||
    message.includes('ECONNRESET') ||
    message.includes('429')
  );
}

export async function generateStructuredJson<T>(
  params: GenerateStructuredJsonParams<T>
): Promise<T> {
  const ai = getGeminiClient();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const timeoutMs = Number(
    process.env.GEMINI_REQUEST_TIMEOUT_MS || DEFAULT_GEMINI_TIMEOUT_MS
  );
  let lastError: unknown;

  for (let attempt = 0; attempt < GEMINI_MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const startedAt = Date.now();

    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseJsonSchema: params.jsonSchema,
          abortSignal: controller.signal,
        },
      });

      const elapsedMs = Date.now() - startedAt;
      const usage = response.usageMetadata;
      if (usage) {
        recordGeminiTokenUsage(usage);
      }
      const totalTokens = usage?.totalTokenCount;
      console.log(
        `[gemini] model=${model} attempt=${attempt + 1} duration=${elapsedMs}ms${
          typeof totalTokens === 'number' ? ` tokens=${totalTokens}` : ''
        }`
      );

      const raw = response.text?.trim();
      if (!raw) {
        throw new InvalidAiResponseError(
          'The translation engine returned an empty response.'
        );
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch (parseErr) {
        throw new InvalidAiResponseError(
          'The translation engine returned malformed JSON.',
          parseErr instanceof Error ? parseErr.message : String(parseErr)
        );
      }

      const validated = params.responseSchema.safeParse(parsed);
      if (!validated.success) {
        throw new InvalidAiResponseError(
          'The translation engine returned an unexpected response structure.',
          validated.error.issues
        );
      }

      return validated.data;
    } catch (err) {
      if (err instanceof AppError) {
        throw err;
      }

      const elapsedMs = Date.now() - startedAt;
      if (controller.signal.aborted) {
        console.warn(
          `[gemini] model=${model} attempt=${attempt + 1} timed out after ${elapsedMs}ms`
        );
        throw new UpstreamAiError(
          `The translation engine timed out after ${Math.round(timeoutMs / 1000)}s.`,
          504
        );
      }

      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(
        `[gemini] model=${model} attempt=${attempt + 1} failed after ${elapsedMs}ms: ${msg}`
      );
      const isTransient = isTransientUpstreamError(msg);
      if (!isTransient || attempt === GEMINI_MAX_ATTEMPTS - 1) {
        throw new UpstreamAiError(
          msg || 'Translation request failed.',
          isTransient ? 503 : 502
        );
      }

      await new Promise((resolve) =>
        setTimeout(resolve, GEMINI_RETRY_BASE_DELAY_MS * (attempt + 1))
      );
    } finally {
      clearTimeout(timer);
    }
  }

  const fallbackMsg =
    lastError instanceof Error ? lastError.message : 'Translation request failed.';
  throw new UpstreamAiError(fallbackMsg);
}
