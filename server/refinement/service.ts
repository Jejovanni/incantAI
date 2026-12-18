import type { generateStructuredJson } from '../gemini/generate';
import { refineInstruction } from './refiner';
import type { RefineRequest, RefineResponse } from './schemas';

export interface RefineTranslationOptions {
  generate?: typeof generateStructuredJson;
}

export async function refineTranslation(
  input: RefineRequest,
  options?: RefineTranslationOptions
): Promise<RefineResponse> {
  return refineInstruction(input, options);
}
