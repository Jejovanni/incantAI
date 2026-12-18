import { z } from 'zod';
import {
  areAssumptionsSemanticallyEquivalent,
  detectAssumptionConceptTags,
  detectContradictoryAssumptions,
  extractAssumptionTopicTokens,
  findDuplicateAssumptions,
  isGenericDefaultAssumption,
} from '../core/assumptions';
import { AssumptionResponseSchema } from '../core/schemas';
import type {
  AssumptionResponse,
  InstructionSection,
  IntentPreservation,
  Recommendation,
  TranslationDepth,
} from '../core/types';

export const DETERMINISTIC_ISSUE_CODES = [
  'EMPTY_OUTPUT',
  'INVALID_STRUCTURE',
  'OBJECTIVE_DRIFT',
  'MISSING_REQUIREMENT',
  'MISSING_CONSTRAINT',
  'UNSUPPORTED_ASSUMPTION',
  'FALSE_INTEGRATION_CLAIM',
  'SCOPE_EXPANSION',
  'ASSUMPTION_IN_REQUIREMENTS',
  'RECOMMENDATION_IN_REQUIREMENTS',
  'DUPLICATE_ASSUMPTION',
  'CONTRADICTORY_ASSUMPTION',
  'UNSUPPORTED_CONSTRAINT',
  'DISPROPORTIONATE_SCOPE',
  'PROPOSED_FEATURE_IN_REQUIREMENTS',
  'OPEN_DECISION_AS_CONFIRMED',
  'ADAPTATION_SCOPE_INFLATION',
] as const;

export type DeterministicIssueCode =
  (typeof DETERMINISTIC_ISSUE_CODES)[number];

export const DeterministicIssueSchema = z.object({
  code: z.enum(DETERMINISTIC_ISSUE_CODES),
  severity: z.enum(['error', 'warning']),
  message: z.string(),
  field: z.string().optional(),
  repairable: z.boolean(),
});

export const DeterministicCheckResultSchema = z.object({
  passed: z.boolean(),
  hasFatalError: z.boolean(),
  issues: z.array(DeterministicIssueSchema),
  missingRequirements: z.array(z.string()),
  missingConstraints: z.array(z.string()),
  omittedDisclosedAssumptions: z.array(AssumptionResponseSchema),
  duplicateSectionIds: z.array(z.string()),
  hasFalseIntegrationClaim: z.boolean(),
  objectiveOverlapRatio: z.number(),
  scopeExpansionSignals: z.array(z.string()).default([]),
  leakedAssumptions: z.array(z.string()).default([]),
  leakedRecommendations: z.array(z.string()).default([]),
  duplicateAssumptions: z.array(z.string()).default([]),
  contradictoryAssumptions: z.array(z.string()).default([]),
  unsupportedConstraints: z.array(z.string()).default([]),
  isDisproportionate: z.boolean().default(false),
  misplacedProposedFeatures: z.array(z.string()).default([]),
  misrepresentedOpenDecisions: z.array(z.string()).default([]),
  adaptationInflationSignals: z.array(z.string()).default([]),
});

export type DeterministicIssue = z.infer<typeof DeterministicIssueSchema>;
export type DeterministicCheckResult = z.infer<
  typeof DeterministicCheckResultSchema
>;

export interface DeterministicCheckParams {
  originalRequest: string;
  additionalContext?: string;
  interpretedObjective: string;
  depth?: TranslationDepth;
  sections: InstructionSection[];
  intentPreservation: IntentPreservation;
  assumptions: AssumptionResponse[];
  recommendations?: Recommendation[];
  expectedRequirements?: string[];
  expectedConstraints?: string[];
  disclosedAssumptions?: AssumptionResponse[];
  riskSafeguards?: string[];
  /** Material unresolved product decisions (e.g. clarification gap topics). */
  openDecisions?: string[];
  /** Output unresolvedQuestions, used to verify open-gap disclosures without forcing redundant assumptions. */
  unresolvedQuestions?: string[];
  primaryDomain?: string;
  taskType?: string;
  /** Original pre-adaptation sections when validating destination adaptation. */
  sourceSections?: InstructionSection[];
  destination?: string;
}

const STOPWORDS = new Set([
  'about',
  'after',
  'also',
  'build',
  'could',
  'create',
  'does',
  'each',
  'from',
  'have',
  'help',
  'into',
  'just',
  'like',
  'make',
  'more',
  'need',
  'only',
  'plan',
  'please',
  'should',
  'some',
  'such',
  'than',
  'that',
  'their',
  'them',
  'then',
  'there',
  'these',
  'they',
  'this',
  'those',
  'using',
  'want',
  'what',
  'when',
  'where',
  'which',
  'while',
  'will',
  'with',
  'would',
  'write',
  'your',
]);

function extractContentTokens(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
  return Array.from(new Set(words));
}

function tokenMatchesCorpus(token: string, corpusLower: string, corpusTokens: string[]): boolean {
  if (corpusLower.includes(token)) return true;
  if (token.length >= 5) {
    const stem = token.slice(0, 4);
    return corpusTokens.some((ct) => ct.startsWith(stem));
  }
  return false;
}

const REQUIREMENT_META_LABEL_PREFIX =
  /^(?:target\s+audience|audience|user\s+audience|tone|format|genre|setting|style|timeframe|timeline|deadline|platform|scope|subject|topic|goal|objective|output\s+format|language)\s*(?::|\bis\s+(?:a|an|the)?\b)\s*/i;

function stripRequirementMetaLabels(phrase: string): string {
  const stripped = phrase.trim().replace(REQUIREMENT_META_LABEL_PREFIX, '').trim();
  return stripped || phrase.trim();
}

function isPhraseCovered(
  phrase: string,
  corpusLower: string,
  corpusTokens: string[]
): boolean {
  const effectivePhrase = stripRequirementMetaLabels(phrase);
  const tokens = extractContentTokens(effectivePhrase);
  if (tokens.length === 0) return true;
  const matched = tokens.filter((t) =>
    tokenMatchesCorpus(t, corpusLower, corpusTokens)
  ).length;
  const threshold = tokens.length === 1 ? 1 : Math.ceil(tokens.length * 0.5);
  return matched >= threshold;
}

export const FALSE_INTEGRATION_PATTERN =
  /\b(directly\s+(connected|synced|integrated|linked)\s+(to|with)\s+(cursor|lovable|bolt|replit|v0|chatgpt|claude|gemini)|automatically\s+(pushes?|deploys?|syncs?)\s+(directly\s+)?to\s+(cursor|lovable|bolt|replit|v0)|native\s+api\s+integration\s+with\s+(cursor|lovable|bolt|replit|v0|chatgpt|claude|gemini))\b/i;

const HEDGED_LINE_PATTERN =
  /\b(provisional|unconfirmed|optional|proposed|suggested|to be confirmed|not user-specified|if confirmed|if desired|unless requested|do not treat|clarifying questions?|open questions?|questions? to (?:confirm|finalize|clarify))\b/i;

const SCOPE_EXPANSION_RULES: Array<{
  label: string;
  pattern: RegExp;
  groundingPattern?: RegExp;
  standardDepthOnly?: boolean;
  requiresSpecOptOut?: boolean;
  checkRiskGround?: boolean;
}> = [
  {
    label: 'Unrequested payment/fintech scope',
    pattern:
      /\b(payment gateway|stripe|venmo|paypal|plaid|yodlee|fintech architecture|fintech integration|bank[- ]syncing|p2p payment processing|digital wallet|payment processing)\b/i,
  },
  {
    label: 'Unrequested retailer or delivery API integration',
    pattern: /\b(retailer api|grocery delivery api|instacart|kroger|store api)\b/i,
  },
  {
    label: 'Unrequested compliance or privacy policy mandate',
    pattern:
      /\b(financial compliance|privacy policy|gdpr|hipaa|pci[- ]dss|regulatory compliance)\b/i,
    checkRiskGround: true,
  },
  {
    label: 'Unrequested database architecture specification',
    pattern:
      /\b(database considerations|database schema|data schema|relational database|nosql|sql schema)\b/i,
    groundingPattern: /\b(database|schema|sql|nosql|data model|storage)\b/i,
    standardDepthOnly: true,
  },
  {
    label: 'Unrequested starter code or architecture deliverable',
    pattern:
      /\b(initial\s+code\s+structure|starter\s+code|boilerplate\s+(?:code|example|template)|skeleton\/boilerplate|full\s+technical\s+architecture|extensive\s+implementation\s+documentation)\b/i,
    groundingPattern:
      /\b(code|boilerplate|skeleton|starter|template|snippet|architecture\s+doc|documentation)\b/i,
    standardDepthOnly: true,
  },
  {
    label: 'Unrequested comprehensive technical spec or roadmap inflation',
    pattern:
      /\b(comprehensive conceptual design|comprehensive technical specification|comprehensive development plan|comprehensive product specification|proposed technical stack|3-week roadmap|week-by-week breakdown)\b/i,
    standardDepthOnly: true,
    requiresSpecOptOut: true,
  },
];

const UNSUPPORTED_CONSTRAINT_RULES: Array<{
  label: string;
  pattern: RegExp;
  groundingPattern: RegExp;
}> = [
  {
    label: 'privacy or compliance rule',
    pattern: /\b(privacy|confidential|gdpr|hipaa|compliance|legal\s+advice|financial\s+compliance)\b/i,
    groundingPattern: /\b(privacy|confidential|gdpr|hipaa|compliance|legal|regulatory)\b/i,
  },
  {
    label: 'security or hardware-exclusivity mandate',
    pattern: /\b(security|encrypt|exclusively\s+on\s+the\s+user'?s\s+hardware|keep\s+data\s+on\s+device)\b/i,
    groundingPattern: /\b(security|encrypt|privacy|hardware|on[- ]device)\b/i,
  },
  {
    label: 'cloud-backend or server prohibition',
    pattern: /\b(no\s+cloud\s+backend|no\s+server|avoid\s+server-side|remote\s+databases?)\b/i,
    groundingPattern: /\b(cloud|backend|server|remote\s+database)\b/i,
  },
  {
    label: 'authentication restriction',
    pattern: /\b(no\s+(?:user\s+)?auth(?:entication)?|no\s+login)\b/i,
    groundingPattern: /\b(auth(?:entication)?|login|sign[- ]in)\b/i,
  },
  {
    label: 'third-party financial provider prohibition',
    pattern: /\b(plaid|yodlee|bank[- ]syncing|stripe|venmo|paypal)\b/i,
    groundingPattern: /\b(plaid|yodlee|bank[- ]syncing|stripe|venmo|paypal)\b/i,
  },
  {
    label: 'platform exclusivity restriction',
    pattern: /\b(mobile[- ]only|web[- ]only|ios[- ]only|android[- ]only)\b/i,
    groundingPattern: /\b(mobile[- ]only|web[- ]only|ios[- ]only|android[- ]only)\b/i,
  },
  {
    label: 'ungrounded zero-budget constraint',
    pattern: /(?:(?:^|[^\w])\$0\b|\bzero\s+(?:total\s+|infrastructure\s+|external\s+)?budget\b|\bno\s+budget\s+for\s+external\b)/i,
    groundingPattern: /(?:(?:^|[^\w])\$0\b|\bzero\s+budget\b|\bno\s+budget\b|\bfree\s+only\b|\bbudget\s+of\s+0\b)/i,
  },
];

export interface OutputFormatExpansionMatch {
  sectionId: string;
  line: string;
  signal: string;
}

function isOutputFormatSection(section: InstructionSection): boolean {
  return (
    section.id.trim().toLowerCase() === 'output_format' ||
    /\boutput\s+format\b/i.test(section.title)
  );
}

const PHYSICAL_OR_REGULATED_DOMAINS = new Set([
  'business_strategy',
  'operations',
  'legal',
  'healthcare',
  'finance',
]);

const CODING_DESTINATIONS = new Set([
  'Cursor',
  'Lovable',
  'Bolt',
  'Replit',
  'v0',
]);

const NON_SOFTWARE_ENGINEERING_CONVERSION_PATTERN =
  /\b(system\s+requirements?|engineering\s+(?:specification|requirements?)|module\s+specifications?|business\s+logic|content\s+architecture|marketing\s+architecture|data\s+validation|api\s+contracts?|typechecks?|build\s+checks?|directory\s+structure|codebase[- ]oriented|modular\s+document)\b/i;

const ADAPTATION_INJECTED_TECH_PATTERN =
  /\b(next\.?js|astro|jamstack|nuxt|gatsby|remix|sveltekit|angular|django|rails|laravel|graphql|microservices|kubernetes|docker|optimization\s+middleware|asset\s+optimization\s+pipelines?|api\/data\s+contract|data\s+contract\s+examples?|directory\s+structure|core\s+web\s+vitals?|lazy\s+loading|cms\s+integration)\b/i;

function isRuleExemptForDomain(
  ruleLabel: string,
  matchedText: string,
  primaryDomain?: string
): boolean {
  if (
    ruleLabel === 'Unrequested compliance or privacy policy mandate' &&
    /\bregulatory\s+compliance\b/i.test(matchedText) &&
    primaryDomain &&
    PHYSICAL_OR_REGULATED_DOMAINS.has(primaryDomain)
  ) {
    return true;
  }
  return false;
}

function collectScopeExpansionsInSection(
  section: InstructionSection,
  opts: {
    effectiveDepth: TranslationDepth;
    requestWordCount: number;
    userAskedForSpec: boolean;
    userGroundedLower: string;
    constraintGroundedLower: string;
    primaryDomain?: string;
  }
): OutputFormatExpansionMatch[] {
  if (isProvisionalSection(section)) return [];
  const matches: OutputFormatExpansionMatch[] = [];

  for (const item of parseSectionItems(section.content)) {
    const line = item.text;
    if (!line || item.isLeadIn || HEDGED_LINE_PATTERN.test(line)) continue;

    for (const rule of SCOPE_EXPANSION_RULES) {
      if (rule.standardDepthOnly && opts.effectiveDepth !== 'standard') continue;
      if (
        rule.requiresSpecOptOut &&
        (opts.requestWordCount > 30 || opts.userAskedForSpec)
      ) {
        continue;
      }
      const match = line.match(rule.pattern);
      if (!match) continue;
      if (isRuleExemptForDomain(rule.label, match[0], opts.primaryDomain)) {
        continue;
      }
      const groundTarget = rule.checkRiskGround
        ? opts.constraintGroundedLower
        : opts.userGroundedLower;
      const isGrounded = rule.groundingPattern
        ? rule.groundingPattern.test(groundTarget)
        : groundTarget.includes(match[0].toLowerCase());
      if (!isGrounded) {
        matches.push({
          sectionId: section.id,
          line,
          signal: `${rule.label}: "${match[0]}"`,
        });
      }
    }
  }

  return matches;
}

export function findOutputFormatScopeExpansions(
  params: DeterministicCheckParams
): OutputFormatExpansionMatch[] {
  const expectedRequirements = (params.expectedRequirements ?? [])
    .map((r) => r.trim())
    .filter(Boolean);
  const expectedConstraints = (params.expectedConstraints ?? [])
    .map((c) => c.trim())
    .filter(Boolean);
  const userGroundedText = [
    params.originalRequest,
    params.additionalContext ?? '',
    ...expectedRequirements,
    ...expectedConstraints,
  ].join('\n');
  const userGroundedLower = userGroundedText.toLowerCase();
  const constraintGroundedLower = [
    userGroundedText,
    ...(params.riskSafeguards ?? []),
  ]
    .join('\n')
    .toLowerCase();
  const requestWordCount = params.originalRequest
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const userAskedForSpec =
    /\b(spec(?:ification)?|architecture|roadmap|full\s+plan|comprehensive|detailed\s+design|schema)\b/i.test(
      `${params.originalRequest} ${params.additionalContext ?? ''}`
    );
  const effectiveDepth = params.depth ?? 'standard';

  const hits: OutputFormatExpansionMatch[] = [];
  for (const section of params.sections) {
    if (!isOutputFormatSection(section)) continue;
    hits.push(
      ...collectScopeExpansionsInSection(section, {
        effectiveDepth,
        requestWordCount,
        userAskedForSpec,
        userGroundedLower,
        constraintGroundedLower,
        primaryDomain: params.primaryDomain,
      })
    );
  }
  return hits;
}

export const PROPOSED_FEATURES_SECTION_ID = 'proposed_features';
export const OPEN_DECISIONS_SECTION_ID = 'open_decisions_and_assumptions';

export function isProvisionalSection(section: InstructionSection): boolean {
  const id = section.id.trim().toLowerCase();
  const title = section.title.trim().toLowerCase();
  return (
    id === OPEN_DECISIONS_SECTION_ID ||
    id === PROPOSED_FEATURES_SECTION_ID ||
    /\b(unconfirmed|assumption|assumptions|open decision|open decisions|proposed|not requested)\b/i.test(
      title
    )
  );
}

export function isRequirementsSection(section: InstructionSection): boolean {
  return (
    !isProvisionalSection(section) &&
    /\brequirements?\b/i.test(`${section.id.replace(/_/g, ' ')} ${section.title}`)
  );
}

export function isConstraintsSection(section: InstructionSection): boolean {
  return (
    !isProvisionalSection(section) &&
    /\bconstraints?\b/i.test(`${section.id.replace(/_/g, ' ')} ${section.title}`)
  );
}

/** Strips list markers so a section line can be compared and relocated. */
export function cleanSectionLine(rawLine: string): string {
  return rawLine
    .trim()
    .replace(/^(?:[-*•]|\d+[.)])\s+/, '')
    .trim();
}

export function isAbsenceMetadataLine(text: string): boolean {
  return /^(?:none(?:\s+explicitly)?\s+(?:stated|specified|provided|applicable|required)|n\/a|no\s+(?:explicit\s+)?(?:constraints?|requirements?|limitations?|assumptions?)\s+(?:stated|specified|provided))\.?$/i.test(
    text.trim()
  );
}

export interface ParsedSectionItem {
  raw: string;
  text: string;
  isLeadIn: boolean;
  isNumbered: boolean;
}

/**
 * Splits multiline and inline bullet/numbered lists into individual items
 * so inline multi-bullet sections are parsed consistently without losing siblings.
 */
export function parseSectionItems(content: string): ParsedSectionItem[] {
  const items: ParsedSectionItem[] = [];
  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Split inline bullets (e.g. "- item A. - item B.") and inline numbered lists
    // (e.g. "Lead-in: 1. First. 2. Second." or "- Tone: ... 2. Modularity: ...").
    const fragments = trimmed
      .split(/(?<=[.!?])\s+(?=[-*•]\s+)|(?<=[:.!?])\s+(?=\d+[.)]\s+)/)
      .map((f) => f.trim())
      .filter(Boolean);

    for (const frag of fragments) {
      const isNumbered = /^\d+[.)]\s+/.test(frag);
      const text = cleanSectionLine(frag);
      if (!text) continue;
      items.push({
        raw: frag,
        text,
        isLeadIn: /:\s*$/.test(text),
        isNumbered,
      });
    }
  }
  return items;
}

const OWNERSHIP_HEDGE_PATTERN =
  /\b(provisional|unconfirmed|optional|proposed|suggested|suggestion|to be confirmed|not user-specified|not requested|if confirmed|if desired|assumed|assumption|consider (?:adding|including)|nice[- ]to[- ]have|could include|may include)\b/i;

const GENERIC_PARTICIPANT_SYNONYMS = new Set([
  'group',
  'groups',
  'member',
  'members',
  'people',
  'participant',
  'participants',
  'item',
  'items',
  'cost',
  'costs',
  'total',
]);

export type OwnershipViolationKind =
  | 'proposed_feature'
  | 'assumption'
  | 'recommendation'
  | 'unsupported_constraint'
  | 'open_decision';

export interface OwnershipViolation {
  sectionId: string;
  line: string;
  kind: OwnershipViolationKind;
  targetSectionId: typeof PROPOSED_FEATURES_SECTION_ID | typeof OPEN_DECISIONS_SECTION_ID;
  message: string;
  safeToRelocate: boolean;
}

/**
 * Inspects Requirements and Constraints sections item by item and reports any
 * item whose semantic owner is a different section (proposed features,
 * assumptions, recommendations, inferred constraints, or open decisions).
 * Protects items with strong user provenance from destructive relocation.
 */
export function findOwnershipViolations(
  params: DeterministicCheckParams
): OwnershipViolation[] {
  const expectedRequirements = (params.expectedRequirements ?? [])
    .map((r) => r.trim())
    .filter(Boolean);
  const expectedConstraints = (params.expectedConstraints ?? [])
    .map((c) => c.trim())
    .filter(Boolean);

  const originalRequestTokens = extractContentTokens(params.originalRequest);
  const userGroundedText = [
    params.originalRequest,
    params.additionalContext ?? '',
    ...expectedRequirements,
    ...expectedConstraints,
  ].join('\n');
  const userGroundedLower = userGroundedText.toLowerCase();
  const userGroundedTokens = extractContentTokens(userGroundedText);
  const constraintGroundedText = [
    userGroundedText,
    ...(params.riskSafeguards ?? []),
  ].join('\n');
  const constraintGroundedLower = constraintGroundedText.toLowerCase();
  const constraintGroundedTokens = extractContentTokens(constraintGroundedText);
  const userConceptTags = new Set(detectAssumptionConceptTags(userGroundedText));

  const assumptionProfiles = [
    ...params.assumptions,
    ...(params.disclosedAssumptions ?? []),
  ]
    .filter((asm) => !isGenericDefaultAssumption(asm.statement))
    .map((asm) => ({
      statement: asm.statement,
      ungroundedTags: detectAssumptionConceptTags(asm.statement).filter(
        (tag) => !userConceptTags.has(tag)
      ),
      distinctiveTokens: extractAssumptionTopicTokens(asm.statement).filter(
        (t) =>
          !GENERIC_PARTICIPANT_SYNONYMS.has(t) &&
          !tokenMatchesCorpus(t, userGroundedLower, userGroundedTokens)
      ),
    }));

  const recommendationProfiles = (params.recommendations ?? [])
    .filter((rec) => !rec.included)
    .map((rec) => ({
      suggestion: rec.suggestion,
      distinctiveTokens: extractContentTokens(rec.suggestion).filter(
        (t) => !tokenMatchesCorpus(t, userGroundedLower, userGroundedTokens)
      ),
    }))
    .filter((rec) => rec.distinctiveTokens.length >= 2);

  const openDecisionProfiles = (params.openDecisions ?? [])
    .map((topic) => ({
      topic,
      tags: detectAssumptionConceptTags(topic).filter(
        (tag) => !userConceptTags.has(tag)
      ),
    }))
    .filter((d) => d.tags.length > 0);

  const violations: OwnershipViolation[] = [];

  for (const section of params.sections) {
    const inRequirements = isRequirementsSection(section);
    const inConstraints = !inRequirements && isConstraintsSection(section);
    if (!inRequirements && !inConstraints) continue;
    const sectionLabel = inRequirements ? 'Requirements' : 'Constraints';

    for (const parsedItem of parseSectionItems(section.content)) {
      const line = parsedItem.text;
      if (!line || parsedItem.isLeadIn || isAbsenceMetadataLine(line)) continue;
      const lineLower = line.toLowerCase();
      const lineTokens = extractContentTokens(line);

      const coversExpectedReq =
        inRequirements &&
        (expectedRequirements.some((req) =>
          isPhraseCovered(req, lineLower, lineTokens)
        ) ||
          (lineTokens.length >= 2 &&
            originalRequestTokens.length > 0 &&
            lineTokens.filter((t) =>
              tokenMatchesCorpus(t, params.originalRequest.toLowerCase(), originalRequestTokens)
            ).length /
              lineTokens.length >=
              0.5));
      const coversExpectedCon =
        inConstraints &&
        expectedConstraints.some((con) =>
          isPhraseCovered(con, lineLower, lineTokens)
        );
      const hasUserProvenance = coversExpectedReq || coversExpectedCon;

      const push = (
        kind: OwnershipViolationKind,
        targetSectionId: OwnershipViolation['targetSectionId'],
        message: string,
        safeToRelocate = true
      ) =>
        violations.push({
          sectionId: section.id,
          line,
          kind,
          targetSectionId,
          message,
          safeToRelocate,
        });

      // 1. Explicitly hedged/proposed content never belongs in Requirements or Constraints.
      const hedge = line.match(OWNERSHIP_HEDGE_PATTERN);
      if (hedge && !userGroundedLower.includes(hedge[0].toLowerCase())) {
        if (inRequirements) {
          push(
            'proposed_feature',
            PROPOSED_FEATURES_SECTION_ID,
            `Unconfirmed proposed feature placed in Requirements: "${line}"`,
            !coversExpectedReq
          );
        } else {
          push(
            'unsupported_constraint',
            OPEN_DECISIONS_SECTION_ID,
            `Unconfirmed/inferred item placed in Constraints: "${line}"`,
            !coversExpectedCon
          );
        }
        continue;
      }

      // 2. Assumptions promoted into confirmed sections.
      const lineTags = detectAssumptionConceptTags(line);
      const leakedByTag = assumptionProfiles.find((asm) =>
        asm.ungroundedTags.some((tag) => lineTags.includes(tag))
      );
      const leakedByTokens =
        leakedByTag ??
        assumptionProfiles.find((asm) => {
          if (asm.distinctiveTokens.length < 2) return false;
          const matched = asm.distinctiveTokens.filter((t) =>
            tokenMatchesCorpus(t, lineLower, lineTokens)
          ).length;
          return matched >= Math.max(2, Math.ceil(asm.distinctiveTokens.length * 0.6));
        });

      if (leakedByTokens) {
        if (hasUserProvenance && !leakedByTag) {
          // Word overlap on a genuine user requirement is not assumption leakage.
          continue;
        }
        push(
          'assumption',
          OPEN_DECISIONS_SECTION_ID,
          `Assumption "${leakedByTokens.statement}" appears promoted into ${sectionLabel}: "${line}"`,
          !hasUserProvenance
        );
        continue;
      }

      // 3. Unconfirmed recommendations promoted into confirmed sections.
      const leakedRecommendation = recommendationProfiles.find((rec) => {
        const matched = rec.distinctiveTokens.filter((t) =>
          tokenMatchesCorpus(t, lineLower, lineTokens)
        ).length;
        return matched >= Math.max(2, Math.ceil(rec.distinctiveTokens.length * 0.6));
      });
      if (leakedRecommendation && !hasUserProvenance) {
        push(
          'recommendation',
          PROPOSED_FEATURES_SECTION_ID,
          `Unconfirmed recommendation "${leakedRecommendation.suggestion}" promoted into ${sectionLabel}: "${line}"`,
          true
        );
        continue;
      }

      // 4. Open decisions stated as if they were confirmed.
      const decided = openDecisionProfiles.find((d) =>
        d.tags.some((tag) => lineTags.includes(tag))
      );
      if (decided && !hasUserProvenance) {
        push(
          'open_decision',
          OPEN_DECISIONS_SECTION_ID,
          `Open decision "${decided.topic}" is presented as confirmed in ${sectionLabel}: "${line}"`,
          true
        );
        continue;
      }

      // 5. Inferred constraints not stated by the user.
      if (inConstraints && !coversExpectedCon) {
        const rule = UNSUPPORTED_CONSTRAINT_RULES.find(
          (r) => r.pattern.test(line) && !r.groundingPattern.test(constraintGroundedLower)
        );
        if (rule) {
          push(
            'unsupported_constraint',
            OPEN_DECISIONS_SECTION_ID,
            `Unsupported ${rule.label} in Constraints: "${line}"`,
            true
          );
          continue;
        }
        if (
          expectedConstraints.length === 0 &&
          (params.riskSafeguards?.length ?? 0) === 0 &&
          lineTokens.length >= 3
        ) {
          const groundedHits = lineTokens.filter((t) =>
            tokenMatchesCorpus(t, constraintGroundedLower, constraintGroundedTokens)
          ).length;
          if (groundedHits / lineTokens.length < 0.25) {
            push(
              'unsupported_constraint',
              OPEN_DECISIONS_SECTION_ID,
              `Ungrounded constraint not stated by user: "${line}"`,
              true
            );
          }
        }
      }
    }
  }

  return violations;
}

function splitSectionLines(content: string): string[] {
  return parseSectionItems(content).map((item) => item.text);
}

export function detectAdaptationScopeInflation(
  params: DeterministicCheckParams
): string[] {
  const isAdaptation = Boolean(params.sourceSections && params.sourceSections.length > 0);
  const isNonSoftwareDomain =
    Boolean(params.primaryDomain) &&
    !['software_development', 'cybersecurity', 'data_analytics'].includes(
      params.primaryDomain!
    ) &&
    !['build', 'debug'].includes(params.taskType ?? '');
  const isCodingDest = Boolean(
    params.destination && CODING_DESTINATIONS.has(params.destination)
  );

  if (!isAdaptation && !(isNonSoftwareDomain && isCodingDest)) {
    return [];
  }

  const baselineLower = [
    params.originalRequest,
    params.additionalContext ?? '',
    ...(params.sourceSections ?? []).map((s) => `${s.title}\n${s.content}`),
  ]
    .join('\n')
    .toLowerCase();

  const signals = new Set<string>();

  for (const section of params.sections) {
    if (isProvisionalSection(section)) continue;
    const sectionText = `${section.title}\n${section.content}`;

    if (isNonSoftwareDomain) {
      const globalPattern = new RegExp(
        NON_SOFTWARE_ENGINEERING_CONVERSION_PATTERN.source,
        'gi'
      );
      for (const item of parseSectionItems(sectionText)) {
        for (const match of item.text.matchAll(globalPattern)) {
          if (match[0] && !baselineLower.includes(match[0].toLowerCase())) {
            signals.add(
              `Non-software task reframed with engineering terminology ("${match[0]}")`
            );
          }
        }
      }
    }

    if (isAdaptation) {
      const globalTechPattern = new RegExp(
        ADAPTATION_INJECTED_TECH_PATTERN.source,
        'gi'
      );
      for (const item of parseSectionItems(sectionText)) {
        if (HEDGED_LINE_PATTERN.test(item.text)) continue;
        for (const match of item.text.matchAll(globalTechPattern)) {
          if (match[0] && !baselineLower.includes(match[0].toLowerCase())) {
            signals.add(
              `Destination adaptation introduced unrequested technology or deliverable ("${match[0]}")`
            );
          }
        }
      }
    }
  }

  if (isAdaptation && params.sourceSections) {
    const sourceHadReqs = params.sourceSections.some(
      (s) => isRequirementsSection(s) && s.content.trim().length > 0
    );
    const adaptedHasReqs = params.sections.some(
      (s) => isRequirementsSection(s) && s.content.trim().length > 0
    );
    if (sourceHadReqs && !adaptedHasReqs) {
      signals.add('Destination adaptation dropped the confirmed Requirements section');
    }
  }

  return Array.from(signals);
}

export function runDeterministicChecks(
  params: DeterministicCheckParams
): DeterministicCheckResult {
  const issues: DeterministicIssue[] = [];
  const nonEmptySections = params.sections.filter(
    (s) => s.title.trim().length > 0 && s.content.trim().length > 0
  );
  const combinedSectionText = nonEmptySections
    .map((s) => `${s.title}\n${s.content}`)
    .join('\n\n');
  const totalContentLength = nonEmptySections.reduce(
    (sum, s) => sum + s.content.trim().length,
    0
  );

  if (
    params.sections.length === 0 ||
    nonEmptySections.length === 0 ||
    totalContentLength < 20
  ) {
    issues.push({
      code: 'EMPTY_OUTPUT',
      severity: 'error',
      message:
        'Translation output has no usable non-empty instruction sections.',
      field: 'sections',
      repairable: false,
    });
  }

  // Structural checks: missing titles/IDs or duplicate section IDs
  const idCounts = new Map<string, number>();
  for (const sec of params.sections) {
    const id = sec.id.trim();
    if (!id || !sec.title.trim()) {
      issues.push({
        code: 'INVALID_STRUCTURE',
        severity: 'warning',
        message: 'A section is missing an ID or title.',
        field: 'sections',
        repairable: true,
      });
    }
    if (id) {
      idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
    }
  }
  const duplicateSectionIds = Array.from(idCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([id]) => id);

  if (duplicateSectionIds.length > 0) {
    issues.push({
      code: 'INVALID_STRUCTURE',
      severity: 'warning',
      message: `Duplicate section IDs found: ${duplicateSectionIds.join(', ')}.`,
      field: 'sections',
      repairable: true,
    });
  }

  // Objective drift check
  const requestTokens = extractContentTokens(params.originalRequest);
  const targetCorpus = [
    params.interpretedObjective,
    params.intentPreservation.originalObjective,
    params.intentPreservation.interpretedObjective,
    combinedSectionText,
  ].join('\n');
  const targetLower = targetCorpus.toLowerCase();
  const targetTokens = extractContentTokens(targetCorpus);

  const matchedRequestTokens = requestTokens.filter((token) =>
    tokenMatchesCorpus(token, targetLower, targetTokens)
  );
  const objectiveOverlapRatio =
    requestTokens.length > 0
      ? matchedRequestTokens.length / requestTokens.length
      : 1;

  const adjustedWithDrift =
    params.intentPreservation.status === 'adjusted' &&
    params.intentPreservation.materialDifferences.length > 0 &&
    requestTokens.length >= 3 &&
    objectiveOverlapRatio < 0.2;

  const zeroOverlapDrift =
    requestTokens.length >= 4 && objectiveOverlapRatio === 0;

  if (adjustedWithDrift || zeroOverlapDrift) {
    issues.push({
      code: 'OBJECTIVE_DRIFT',
      severity: 'error',
      message:
        'Translation output materially drifted away from the user’s original objective.',
      field: 'interpretedObjective',
      repairable: false,
    });
  }

  // Missing critical requirements & constraints
  const sectionCorpusLower = combinedSectionText.toLowerCase();
  const sectionCorpusTokens = extractContentTokens(combinedSectionText);

  const expectedRequirements = (params.expectedRequirements ?? [])
    .map((r) => r.trim())
    .filter(Boolean);
  const missingRequirements = expectedRequirements.filter(
    (req) => !isPhraseCovered(req, sectionCorpusLower, sectionCorpusTokens)
  );

  for (const req of missingRequirements) {
    issues.push({
      code: 'MISSING_REQUIREMENT',
      severity: 'warning',
      message: `Confirmed requirement omitted from instruction sections: "${req}"`,
      field: 'sections',
      repairable: true,
    });
  }

  const expectedConstraints = (params.expectedConstraints ?? [])
    .map((c) => c.trim())
    .filter(Boolean);
  const missingConstraints = expectedConstraints.filter(
    (con) => !isPhraseCovered(con, sectionCorpusLower, sectionCorpusTokens)
  );

  for (const con of missingConstraints) {
    issues.push({
      code: 'MISSING_CONSTRAINT',
      severity: 'warning',
      message: `Explicit constraint omitted from instruction sections: "${con}"`,
      field: 'sections',
      repairable: true,
    });
  }

  // Unsupported, omitted, duplicate, or contradictory assumptions
  const openDecisionText = [
    ...(params.unresolvedQuestions ?? []),
    ...nonEmptySections
      .filter((s) => isProvisionalSection(s))
      .map((s) => s.content),
  ].join('\n');
  const openDecisionLower = openDecisionText.toLowerCase();
  const openDecisionTokens = extractContentTokens(openDecisionText);

  const isGenericGapAlreadySurfaced = (disclosed: AssumptionResponse): boolean => {
    if (!isGenericDefaultAssumption(disclosed.statement) || !openDecisionLower) {
      return false;
    }
    const gapTokens = extractAssumptionTopicTokens(disclosed.statement);
    if (gapTokens.length === 0) return false;
    const matched = gapTokens.filter((t) =>
      tokenMatchesCorpus(t, openDecisionLower, openDecisionTokens)
    ).length;
    return matched >= Math.max(1, Math.ceil(gapTokens.length * 0.5));
  };

  const omittedDisclosedAssumptions = (params.disclosedAssumptions ?? []).filter(
    (disclosed) =>
      disclosed.statement.trim().length > 0 &&
      !params.assumptions.some((existing) =>
        areAssumptionsSemanticallyEquivalent(disclosed, existing)
      ) &&
      !isGenericGapAlreadySurfaced(disclosed)
  );

  if (omittedDisclosedAssumptions.length > 0) {
    issues.push({
      code: 'UNSUPPORTED_ASSUMPTION',
      severity: 'warning',
      message: `${omittedDisclosedAssumptions.length} disclosed assumption(s) were omitted from the output assumptions list.`,
      field: 'assumptions',
      repairable: true,
    });
  }

  const missingRationaleCount = params.assumptions.filter(
    (a) => !a.statement.trim() || !a.rationale.trim()
  ).length;
  if (missingRationaleCount > 0) {
    issues.push({
      code: 'UNSUPPORTED_ASSUMPTION',
      severity: 'warning',
      message: `${missingRationaleCount} assumption(s) lack a clear statement or rationale.`,
      field: 'assumptions',
      repairable: true,
    });
  }

  const duplicateAssumptions = findDuplicateAssumptions(params.assumptions);
  if (duplicateAssumptions.length > 0) {
    issues.push({
      code: 'DUPLICATE_ASSUMPTION',
      severity: 'warning',
      message: `Detected ${duplicateAssumptions.length} duplicate or redundant assumption(s).`,
      field: 'assumptions',
      repairable: true,
    });
  }

  const contradictoryAssumptions = detectContradictoryAssumptions(
    params.assumptions
  ).map((c) => c.reason);
  if (contradictoryAssumptions.length > 0) {
    issues.push({
      code: 'CONTRADICTORY_ASSUMPTION',
      severity: 'warning',
      message: `Detected ${contradictoryAssumptions.length} contradictory assumption pair(s).`,
      field: 'assumptions',
      repairable: false,
    });
  }

  // Grounding corpora for scope and proportionality
  const userGroundedText = [
    params.originalRequest,
    params.additionalContext ?? '',
    ...expectedRequirements,
    ...expectedConstraints,
  ].join('\n');
  const userGroundedLower = userGroundedText.toLowerCase();

  const constraintGroundedText = [
    userGroundedText,
    ...(params.riskSafeguards ?? []),
  ].join('\n');
  const constraintGroundedLower = constraintGroundedText.toLowerCase();

  const requestWordCount = params.originalRequest
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const userAskedForSpec =
    /\b(spec(?:ification)?|architecture|roadmap|full\s+plan|comprehensive|detailed\s+design|schema)\b/i.test(
      `${params.originalRequest} ${params.additionalContext ?? ''}`
    );
  const effectiveDepth = params.depth ?? 'standard';

  // Scope expansion checks across non-provisional sections
  const scopeMatches: Array<OutputFormatExpansionMatch & { inOutputFormat: boolean }> = [];
  const outputFormatCounts = new Map<string, number>();

  for (const section of nonEmptySections) {
    const inOutputFormat = isOutputFormatSection(section);
    if (inOutputFormat) {
      const substantiveLines = splitSectionLines(section.content).filter(
        (l) => !/:\s*$/.test(l)
      ).length;
      outputFormatCounts.set(section.id, substantiveLines);
    }
    const found = collectScopeExpansionsInSection(section, {
      effectiveDepth,
      requestWordCount,
      userAskedForSpec,
      userGroundedLower,
      constraintGroundedLower,
      primaryDomain: params.primaryDomain,
    });
    for (const m of found) {
      scopeMatches.push({ ...m, inOutputFormat });
    }
  }

  const scopeSignalMap = new Map<string, boolean>();
  for (const m of scopeMatches) {
    const prev = scopeSignalMap.get(m.signal);
    const hasRemainingLine =
      m.inOutputFormat && (outputFormatCounts.get(m.sectionId) ?? 0) >= 2;
    scopeSignalMap.set(
      m.signal,
      prev === undefined ? hasRemainingLine : prev && hasRemainingLine
    );
  }

  const scopeExpansionSignals = Array.from(scopeSignalMap.keys());
  for (const [signal, repairable] of scopeSignalMap.entries()) {
    issues.push({
      code: 'SCOPE_EXPANSION',
      severity: 'warning',
      message: `Unrequested scope expansion detected (${signal}).`,
      field: 'sections',
      repairable,
    });
  }

  // Proportionality check for short exploratory requests at standard depth
  const sectionWordCount = combinedSectionText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const isDisproportionate =
    effectiveDepth === 'standard' &&
    requestWordCount <= 25 &&
    !userAskedForSpec &&
    (totalContentLength > 2400 || sectionWordCount > 380);
  if (isDisproportionate) {
    issues.push({
      code: 'DISPROPORTIONATE_SCOPE',
      severity: 'warning',
      message: `Translated prompt (${sectionWordCount} words) is disproportionately expanded for a brief ${requestWordCount}-word exploratory request.`,
      field: 'sections',
      repairable: false,
    });
  }

  // Section ownership: Requirements/Constraints must contain only user-stated items.
  const ownershipViolations = findOwnershipViolations(params);
  const messagesFor = (kind: OwnershipViolationKind) =>
    Array.from(
      new Set(ownershipViolations.filter((v) => v.kind === kind).map((v) => v.message))
    );
  const misplacedProposedFeatures = messagesFor('proposed_feature');
  const leakedAssumptions = messagesFor('assumption');
  const leakedRecommendations = messagesFor('recommendation');
  const misrepresentedOpenDecisions = messagesFor('open_decision');
  const unsupportedConstraints = messagesFor('unsupported_constraint');

  const ownershipIssueGroups: Array<[DeterministicIssueCode, string[]]> = [
    ['PROPOSED_FEATURE_IN_REQUIREMENTS', misplacedProposedFeatures],
    ['ASSUMPTION_IN_REQUIREMENTS', leakedAssumptions],
    ['RECOMMENDATION_IN_REQUIREMENTS', leakedRecommendations],
    ['OPEN_DECISION_AS_CONFIRMED', misrepresentedOpenDecisions],
    ['UNSUPPORTED_CONSTRAINT', unsupportedConstraints],
  ];
  for (const [code, messages] of ownershipIssueGroups) {
    for (const message of messages) {
      const hasSafe = ownershipViolations.some(
        (v) => v.message === message && v.safeToRelocate
      );
      issues.push({
        code,
        severity: 'warning',
        message,
        field: 'sections',
        repairable: hasSafe,
      });
    }
  }

  const adaptationInflationSignals = detectAdaptationScopeInflation(params);
  for (const signal of adaptationInflationSignals) {
    issues.push({
      code: 'ADAPTATION_SCOPE_INFLATION',
      severity: 'warning',
      message: signal,
      field: 'sections',
      repairable: false,
    });
  }

  // False direct-integration claims
  const hasFalseIntegrationClaim =
    FALSE_INTEGRATION_PATTERN.test(combinedSectionText);
  if (hasFalseIntegrationClaim) {
    issues.push({
      code: 'FALSE_INTEGRATION_CLAIM',
      severity: 'warning',
      message:
        'Output falsely claims a direct integration with an external AI platform.',
      field: 'sections',
      repairable: true,
    });
  }

  const hasFatalError = issues.some(
    (issue) => issue.severity === 'error' && !issue.repairable
  );

  return {
    passed: issues.length === 0,
    hasFatalError,
    issues,
    missingRequirements,
    missingConstraints,
    omittedDisclosedAssumptions,
    duplicateSectionIds,
    hasFalseIntegrationClaim,
    objectiveOverlapRatio,
    scopeExpansionSignals,
    leakedAssumptions,
    leakedRecommendations,
    duplicateAssumptions,
    contradictoryAssumptions,
    unsupportedConstraints,
    isDisproportionate,
    misplacedProposedFeatures,
    misrepresentedOpenDecisions,
    adaptationInflationSignals,
  };
}
