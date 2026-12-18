import { z } from 'zod';
import {
  AMBIGUITY_LEVELS,
  COMPLEXITY_LEVELS,
  CONFIDENCE_LEVELS,
  INTENT_DOMAINS,
  RISK_LEVELS,
  TASK_TYPES,
} from '../core/constants';
import { InvalidAiResponseError, ValidationError } from '../core/errors';
import {
  deduplicateAndNormalizeAssumptions,
  deduplicateRequirementStrings,
} from '../core/assumptions';
import {
  ASSUMPTIONS_JSON_SCHEMA,
  AssumptionResponseSchema,
  ProjectContextSchema,
} from '../core/schemas';
import { generateStructuredJson } from '../gemini/generate';
import {
  ANALYSIS_SYSTEM_INSTRUCTION,
  buildIntentAnalysisPrompt,
} from '../prompts/analysis';
import {
  ComplexityRouteSchema,
  routeIntentComplexity,
} from './complexity-router';
import { formatProjectContext } from './context';
import { assessIntentRisk, RiskAssessmentSchema } from './risk-analyzer';

export const MissingInfoItemSchema = z.object({
  topic: z.string().min(1),
  reason: z.string().min(1),
  priority: z.enum(['high', 'medium', 'low']),
});

export const IntentAnalysisInputSchema = z.object({
  requestText: z
    .string({ error: 'Please describe what you are trying to accomplish.' })
    .trim()
    .min(1, 'Please describe what you are trying to accomplish.'),
  additionalContext: z.string().optional(),
  importedContent: z.string().optional(),
  project: ProjectContextSchema.optional(),
  projectFields: z.array(z.string()).optional(),
});

export const IntentAnalysisSchema = z.object({
  primaryObjective: z.string().min(1),
  desiredOutcome: z.string().min(1),
  taskType: z.enum(TASK_TYPES),
  primaryDomain: z.enum(INTENT_DOMAINS),
  secondaryDomains: z.array(z.enum(INTENT_DOMAINS)),
  relevantDisciplines: z.array(z.string()),
  explicitRequirements: z.array(z.string()),
  constraints: z.array(z.string()),
  missingInformation: z.array(MissingInfoItemSchema),
  assumptions: z.array(AssumptionResponseSchema),
  complexity: z.enum(COMPLEXITY_LEVELS),
  ambiguity: z.enum(AMBIGUITY_LEVELS),
  riskLevel: z.enum(RISK_LEVELS),
  confidence: z.enum(CONFIDENCE_LEVELS),
});

export const IntentIntelligenceResultSchema = z.object({
  analysis: IntentAnalysisSchema,
  risk: RiskAssessmentSchema,
  routing: ComplexityRouteSchema,
});

export type MissingInfoItem = z.infer<typeof MissingInfoItemSchema>;
export type IntentAnalysisInput = z.infer<typeof IntentAnalysisInputSchema>;
export type IntentAnalysis = z.infer<typeof IntentAnalysisSchema>;
export type IntentIntelligenceResult = z.infer<
  typeof IntentIntelligenceResultSchema
>;

export const INTENT_ANALYSIS_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    primaryObjective: {
      type: 'string',
      description:
        'Concise, plain-language statement of the core goal the user wants to accomplish.',
    },
    desiredOutcome: {
      type: 'string',
      description:
        'Concrete end-state or deliverable the user wants to receive or achieve.',
    },
    taskType: {
      type: 'string',
      enum: [...TASK_TYPES],
    },
    primaryDomain: {
      type: 'string',
      enum: [...INTENT_DOMAINS],
    },
    secondaryDomains: {
      type: 'array',
      items: {
        type: 'string',
        enum: [...INTENT_DOMAINS],
      },
      description:
        '0 to 3 distinct secondary domains from the taxonomy when multidisciplinary.',
    },
    relevantDisciplines: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Specific professional sub-disciplines relevant to executing this request well.',
    },
    explicitRequirements: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Requirements explicitly stated by the user or selected project context. Never include inferred assumptions here.',
    },
    constraints: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Explicit boundaries, limitations, budgets, timelines, or prohibitions stated by the user.',
    },
    missingInformation: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          reason: { type: 'string' },
          priority: {
            type: 'string',
            enum: ['high', 'medium', 'low'],
          },
        },
        required: ['topic', 'reason', 'priority'],
      },
      description:
        'Material missing details whose absence would weaken the resulting AI instruction.',
    },
    assumptions: ASSUMPTIONS_JSON_SCHEMA,
    complexity: {
      type: 'string',
      enum: [...COMPLEXITY_LEVELS],
    },
    ambiguity: {
      type: 'string',
      enum: [...AMBIGUITY_LEVELS],
    },
    riskLevel: {
      type: 'string',
      enum: [...RISK_LEVELS],
    },
    confidence: {
      type: 'string',
      enum: [...CONFIDENCE_LEVELS],
    },
  },
  required: [
    'primaryObjective',
    'desiredOutcome',
    'taskType',
    'primaryDomain',
    'secondaryDomains',
    'relevantDisciplines',
    'explicitRequirements',
    'constraints',
    'missingInformation',
    'assumptions',
    'complexity',
    'ambiguity',
    'riskLevel',
    'confidence',
  ],
};

function normalizeAnalysis(analysis: IntentAnalysis): IntentAnalysis {
  const seen = new Set<string>([analysis.primaryDomain]);
  const secondaryDomains = analysis.secondaryDomains.filter((domain) => {
    if (seen.has(domain)) return false;
    seen.add(domain);
    return true;
  });

  const relevantDisciplines = Array.from(
    new Set(
      analysis.relevantDisciplines
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    )
  );

  const explicitRequirements = deduplicateRequirementStrings(
    analysis.explicitRequirements
  );
  const constraints = deduplicateRequirementStrings(analysis.constraints);
  const assumptions = deduplicateAndNormalizeAssumptions(analysis.assumptions);

  return {
    ...analysis,
    secondaryDomains,
    relevantDisciplines,
    explicitRequirements,
    constraints,
    assumptions,
  };
}

export interface AnalyzeIntentOptions {
  generate?: typeof generateStructuredJson;
}

export async function analyzeIntent(
  rawInput: IntentAnalysisInput,
  options?: AnalyzeIntentOptions
): Promise<IntentIntelligenceResult> {
  const parsedInput = IntentAnalysisInputSchema.safeParse(rawInput ?? {});
  if (!parsedInput.success) {
    const firstIssue = parsedInput.error.issues[0];
    throw new ValidationError(
      firstIssue?.message || 'Invalid intent analysis input.',
      parsedInput.error.issues
    );
  }

  const input = parsedInput.data;
  const projectContextText = formatProjectContext(
    input.project,
    input.projectFields
  );
  const prompt = buildIntentAnalysisPrompt({
    requestText: input.requestText,
    additionalContext: input.additionalContext,
    importedContent: input.importedContent,
    projectContextText,
  });

  const generateFn = options?.generate ?? generateStructuredJson;
  const rawModelResult = await generateFn<IntentAnalysis>({
    systemInstruction: ANALYSIS_SYSTEM_INSTRUCTION,
    prompt,
    jsonSchema: INTENT_ANALYSIS_JSON_SCHEMA,
    responseSchema: IntentAnalysisSchema,
    thinkingLevel: 'low',
  });

  const validatedOutput = IntentAnalysisSchema.safeParse(rawModelResult);
  if (!validatedOutput.success) {
    throw new InvalidAiResponseError(
      'Intent analysis output failed schema validation.',
      validatedOutput.error.issues
    );
  }

  const analysis = normalizeAnalysis(validatedOutput.data);
  const risk = assessIntentRisk(analysis, {
    requestText: input.requestText,
    importedContent: input.importedContent,
  });
  const routing = routeIntentComplexity(analysis, risk);

  return {
    analysis,
    risk,
    routing,
  };
}
