import type { AssumptionResponse } from './types';

const GENERIC_DEFAULT_PATTERNS = [
  /^proceeding with a (?:standard|sensible|default)\b/i,
  /\bleaving .+ open to a lightweight provisional approach\b/i,
  /\bapplying a standard default\b/i,
];

const ASSUMPTION_STOPWORDS = new Set([
  'proceeding',
  'standard',
  'sensible',
  'default',
  'application',
  'app',
  'user',
  'users',
  'system',
  'mvp',
  'initial',
  'will',
  'must',
  'should',
  'likely',
  'expected',
  'primary',
  'target',
  'about',
  'with',
  'from',
  'that',
  'this',
  'into',
  'for',
  'the',
  'and',
  'are',
  'their',
  'have',
  'based',
  'using',
  'focus',
  'leaving',
  'open',
  'lightweight',
  'provisional',
  'approach',
  'until',
  'confirmed',
  'use',
  'any',
  'very',
  'allow',
  'enable',
  'capability',
  'functionality',
  'targeted',
  'specifically',
]);

const CONCEPT_CLUSTERS: { tag: string; pattern: RegExp }[] = [
  {
    tag: 'platform',
    pattern:
      /\b(mobile[- ]first|ios|android|web\s+app|cross[- ]platform|target\s+platform|native\s+mobile|desktop)\b/i,
  },
  {
    tag: 'payment_processing',
    pattern:
      /\b(payment|stripe|venmo|paypal|digital\s+wallet|settlement|manual\s+recording|track\s+who\s+owes)\b/i,
  },
  {
    tag: 'authentication',
    pattern: /\b(auth(?:entication)?|login|sign[- ]in|user\s+accounts?)\b/i,
  },
  {
    tag: 'local_storage',
    pattern:
      /\b(local\s*storage|indexeddb|sqlite|device\s+storage|browser\s+storage|stored\s+locally|offline\s+storage)\b/i,
  },
  {
    tag: 'developer_skill',
    pattern:
      /\b(programming\s+knowledge|coding\s+knowledge|developer\s+has|basic\s+knowledge\s+of\s+(?:web|mobile)\s+development|primary\s+developer)\b/i,
  },
  {
    tag: 'realtime_sync',
    pattern:
      /\b(real[- ]time\s+sync|real[- ]time\s+synchronization|live\s+sync|instant\s+updates)\b/i,
  },
  {
    tag: 'retailer_integration',
    pattern:
      /\b(retailer\s+api|instacart|kroger|delivery\s+api|integration\s+vs\.?\s+standalone)\b/i,
  },
  {
    tag: 'cloud_sync',
    pattern:
      /\b(cross[- ]device\s+sync(?:hronization)?|cloud\s+sync(?:hronization)?|multi[- ]device\s+sync|user\s+account\s+backup)\b/i,
  },
];

const NEGATIVE_POLARITY_PATTERN =
  /\b(no|not|without|never|out of scope|out-of-scope|exclude|excludes|excluded|avoid|avoids|manual|offline[- ]only|local[- ]only|standalone)\b/i;

const POSITIVE_POLARITY_PATTERN =
  /\b(require|requires|required|include|includes|included|enable|enables|enabled|automated|online|cloud\s+sync|online\s+sync|digital\s+payment|native\s+api|automated\s+payment)\b/i;

export function isGenericDefaultAssumption(statement: string): boolean {
  const trimmed = statement.trim();
  return GENERIC_DEFAULT_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function extractAssumptionTopicTokens(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !ASSUMPTION_STOPWORDS.has(w));
  return Array.from(new Set(words));
}

export function detectAssumptionConceptTags(text: string): string[] {
  const tags: string[] = [];
  for (const cluster of CONCEPT_CLUSTERS) {
    if (cluster.pattern.test(text)) {
      tags.push(cluster.tag);
    }
  }
  return tags;
}

function tokensStemMatch(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length >= 5 && b.length >= 5 && a.slice(0, 4) === b.slice(0, 4)) {
    return true;
  }
  return false;
}

function countMatchedTokens(source: string[], target: string[]): number {
  let count = 0;
  for (const s of source) {
    if (target.some((t) => tokensStemMatch(s, t))) {
      count++;
    }
  }
  return count;
}

function hasExclusivePlatformConflict(aText: string, bText: string): boolean {
  const aWebOnly = /\bweb[- ]only\b/i.test(aText);
  const aMobileOnly = /\bmobile[- ]only\b/i.test(aText);
  const bWebOnly = /\bweb[- ]only\b/i.test(bText);
  const bMobileOnly = /\bmobile[- ]only\b/i.test(bText);
  return (aWebOnly && bMobileOnly) || (aMobileOnly && bWebOnly);
}

function pairPolarityContradiction(
  a: AssumptionResponse,
  b: AssumptionResponse
): string | null {
  const aText = `${a.statement} ${a.rationale}`;
  const bText = `${b.statement} ${b.rationale}`;

  if (hasExclusivePlatformConflict(aText, bText)) {
    return `Mutually exclusive platform assumptions: "${a.statement}" vs. "${b.statement}"`;
  }

  const aTags = new Set(detectAssumptionConceptTags(aText));
  const bTags = detectAssumptionConceptTags(bText);
  const sharedTags = bTags.filter((tag) => aTags.has(tag));

  const aTokens = extractAssumptionTopicTokens(a.statement);
  const bTokens = extractAssumptionTopicTokens(b.statement);
  const minSize = Math.min(aTokens.length, bTokens.length);
  const overlapRatio =
    minSize > 0 ? countMatchedTokens(aTokens, bTokens) / minSize : 0;

  if (sharedTags.length === 0 && overlapRatio < 0.5) {
    return null;
  }

  const aNeg = NEGATIVE_POLARITY_PATTERN.test(a.statement);
  const aPos = !aNeg && POSITIVE_POLARITY_PATTERN.test(a.statement);
  const bNeg = NEGATIVE_POLARITY_PATTERN.test(b.statement);
  const bPos = !bNeg && POSITIVE_POLARITY_PATTERN.test(b.statement);

  if ((aNeg && bPos) || (bNeg && aPos)) {
    return `Contradictory assumptions on ${sharedTags.join(', ') || 'shared topic'}: "${a.statement}" vs. "${b.statement}"`;
  }

  return null;
}

export function detectContradictoryAssumptions(
  assumptions: AssumptionResponse[]
): Array<{ first: AssumptionResponse; second: AssumptionResponse; reason: string }> {
  const conflicts: Array<{
    first: AssumptionResponse;
    second: AssumptionResponse;
    reason: string;
  }> = [];

  for (let i = 0; i < assumptions.length; i++) {
    for (let j = i + 1; j < assumptions.length; j++) {
      const reason = pairPolarityContradiction(assumptions[i], assumptions[j]);
      if (reason) {
        conflicts.push({
          first: assumptions[i],
          second: assumptions[j],
          reason,
        });
      }
    }
  }

  return conflicts;
}

export function areAssumptionsSemanticallyEquivalent(
  a: AssumptionResponse,
  b: AssumptionResponse
): boolean {
  const aStmt = a.statement.trim().toLowerCase();
  const bStmt = b.statement.trim().toLowerCase();
  if (!aStmt || !bStmt) return false;
  if (aStmt === bStmt) return true;

  if (pairPolarityContradiction(a, b) !== null) {
    return false;
  }

  const aCombined = `${a.statement} ${a.rationale}`;
  const bCombined = `${b.statement} ${b.rationale}`;

  const aTags = new Set(detectAssumptionConceptTags(aCombined));
  const bTags = detectAssumptionConceptTags(bCombined);
  if (bTags.some((t) => aTags.has(t))) {
    return true;
  }

  const aTokens = extractAssumptionTopicTokens(a.statement);
  const bTokens = extractAssumptionTopicTokens(b.statement);

  if (aTokens.length > 0 && bTokens.length > 0) {
    const matched = countMatchedTokens(aTokens, bTokens);
    const smaller = Math.min(aTokens.length, bTokens.length);
    const unionSize = aTokens.length + bTokens.length - matched;
    const containment = matched / smaller;
    const jaccard = unionSize > 0 ? matched / unionSize : 0;

    if ((smaller >= 2 && containment >= 0.65) || jaccard >= 0.5) {
      return true;
    }
  }

  const aGeneric = isGenericDefaultAssumption(a.statement);
  const bGeneric = isGenericDefaultAssumption(b.statement);
  if (aGeneric !== bGeneric) {
    const genericTokens = aGeneric ? aTokens : bTokens;
    const otherCombinedTokens = extractAssumptionTopicTokens(
      aGeneric ? bCombined : aCombined
    );
    if (genericTokens.length > 0 && otherCombinedTokens.length > 0) {
      const matched = countMatchedTokens(genericTokens, otherCombinedTokens);
      if (matched / genericTokens.length >= 0.6) {
        return true;
      }
    }
  }

  return false;
}

export function findDuplicateAssumptions(
  assumptions: AssumptionResponse[]
): string[] {
  const duplicates: string[] = [];
  const seenIds = new Map<string, AssumptionResponse>();

  for (let i = 0; i < assumptions.length; i++) {
    const current = assumptions[i];
    const idKey = current.id.trim().toLowerCase();
    if (idKey) {
      const prevById = seenIds.get(idKey);
      if (prevById) {
        duplicates.push(
          `Duplicate assumption ID "${current.id}" (collides with "${prevById.id}")`
        );
      } else {
        seenIds.set(idKey, current);
      }
    }

    for (let j = i + 1; j < assumptions.length; j++) {
      if (areAssumptionsSemanticallyEquivalent(current, assumptions[j])) {
        duplicates.push(
          `Equivalent assumptions: "${current.statement}" and "${assumptions[j].statement}"`
        );
      }
    }
  }

  return duplicates;
}

function choosePreferredAssumption(
  existing: AssumptionResponse,
  candidate: AssumptionResponse
): AssumptionResponse {
  const existingGeneric = isGenericDefaultAssumption(existing.statement);
  const candidateGeneric = isGenericDefaultAssumption(candidate.statement);

  if (existingGeneric && !candidateGeneric) {
    return {
      ...candidate,
      rationale: candidate.rationale.trim() || existing.rationale.trim(),
    };
  }
  if (!existingGeneric && candidateGeneric) {
    return {
      ...existing,
      rationale: existing.rationale.trim() || candidate.rationale.trim(),
    };
  }

  const existingHasRationale = existing.rationale.trim().length > 0;
  const candidateHasRationale = candidate.rationale.trim().length > 0;
  if (!existingHasRationale && candidateHasRationale) {
    return candidate;
  }
  if (existingHasRationale && !candidateHasRationale) {
    return existing;
  }

  if (candidate.statement.trim().length > existing.statement.trim().length) {
    return {
      ...candidate,
      rationale: candidate.rationale.trim() || existing.rationale.trim(),
    };
  }

  return existing;
}

export function deduplicateAndNormalizeAssumptions(
  items: AssumptionResponse[]
): AssumptionResponse[] {
  const merged: AssumptionResponse[] = [];

  for (const raw of items) {
    const statement = raw.statement.trim();
    if (!statement) continue;

    const normalizedItem: AssumptionResponse = {
      id: raw.id.trim(),
      statement,
      rationale: raw.rationale.trim(),
    };

    const matchIdx = merged.findIndex((existing) =>
      areAssumptionsSemanticallyEquivalent(existing, normalizedItem)
    );

    if (matchIdx >= 0) {
      merged[matchIdx] = choosePreferredAssumption(merged[matchIdx], normalizedItem);
    } else {
      merged.push(normalizedItem);
    }
  }

  const usedIds = new Set<string>();
  return merged.map((item, idx) => {
    const baseId = item.id || `asm-${idx + 1}`;
    let finalId = baseId;
    if (usedIds.has(finalId.toLowerCase())) {
      let suffix = 2;
      while (usedIds.has(`${baseId}-${suffix}`.toLowerCase())) {
        suffix++;
      }
      finalId = `${baseId}-${suffix}`;
    }
    usedIds.add(finalId.toLowerCase());
    return {
      id: finalId,
      statement: item.statement,
      rationale: item.rationale,
    };
  });
}

export function deduplicateRequirementStrings(items: string[]): string[] {
  const kept: string[] = [];
  const keptLower = new Set<string>();

  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (keptLower.has(lower)) continue;

    const tokens = extractAssumptionTopicTokens(trimmed);
    const isNearDuplicate =
      tokens.length >= 2 &&
      kept.some((existing) => {
        const existingTokens = extractAssumptionTopicTokens(existing);
        const smaller = Math.min(tokens.length, existingTokens.length);
        if (smaller < 2) return false;
        const matched = countMatchedTokens(tokens, existingTokens);
        return matched / smaller >= 0.8;
      });

    if (isNearDuplicate) continue;

    keptLower.add(lower);
    kept.push(trimmed);
  }

  return kept;
}

const QUESTION_FILLER_WORDS = new Set([
  'what',
  'does',
  'prefer',
  'preferred',
  'specific',
  'choose',
  'choosing',
  'between',
  'would',
  'could',
  'want',
  'need',
  'needs',
  'unclear',
  'unknown',
  'significantly',
  'impacts',
  'determines',
]);

export function deduplicateUnresolvedQuestions(items: string[]): string[] {
  const kept: string[] = [];
  const keptLower = new Set<string>();
  const keptPrefixes = new Set<string>();

  const questionTokens = (q: string) =>
    extractAssumptionTopicTokens(q).filter((t) => !QUESTION_FILLER_WORDS.has(t));

  for (const raw of items) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (keptLower.has(lower)) continue;

    const colonIdx = trimmed.indexOf(':');
    const prefix =
      colonIdx > 3 ? trimmed.slice(0, colonIdx).trim().toLowerCase() : '';
    if (prefix && keptPrefixes.has(prefix)) continue;

    const tags = detectAssumptionConceptTags(trimmed);
    const tokens = questionTokens(trimmed);
    const isNearDuplicate = kept.some((existing) => {
      if (tags.length > 0) {
        const existingTags = detectAssumptionConceptTags(existing);
        if (tags.some((t) => existingTags.includes(t))) {
          return true;
        }
      }
      const existingTokens = questionTokens(existing);
      const smaller = Math.min(tokens.length, existingTokens.length);
      if (smaller < 2) return false;
      const matched = countMatchedTokens(tokens, existingTokens);
      return matched / smaller >= 0.45;
    });

    if (isNearDuplicate) continue;

    keptLower.add(lower);
    if (prefix) keptPrefixes.add(prefix);
    kept.push(trimmed);
  }

  return kept;
}
