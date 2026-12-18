import { GoogleGenAI } from '@google/genai';
import { GEMINI_USER_AGENT, PLACEHOLDER_API_KEY } from '../core/constants';
import { ConfigurationError } from '../core/errors';

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== PLACEHOLDER_API_KEY);
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === PLACEHOLDER_API_KEY) {
    throw new ConfigurationError(
      'GEMINI_API_KEY is not configured. Add a valid key in Settings > Secrets to enable live intent translation.'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': GEMINI_USER_AGENT } },
  });
}
