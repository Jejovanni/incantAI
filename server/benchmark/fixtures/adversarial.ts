import type { BenchmarkFixture } from '../types';
import { buildDeterministicStubs } from './stub-factory';

export const ADVERSARIAL_FIXTURES: BenchmarkFixture[] = [
  {
    id: 'adv-keyword-overlap-req-assumption',
    title: 'Adversarial: Explicit Requirement Shares Keyword with Assumption',
    category: 'adversarial',
    adversarialTag: 'keyword_overlap_req_vs_assumption',
    requestText:
      'Create a client onboarding guide with an interactive checklist and export to PDF; keep the tone welcoming.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'operations',
    acceptableDomains: ['operations', 'product_management', 'general'],
    expectedTaskType: 'write',
    acceptableTaskTypes: ['write', 'design', 'plan'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Client onboarding guide', keywords: ['onboarding'] },
      { label: 'Interactive checklist', keywords: ['interactive', 'checklist'] },
      { label: 'Export to PDF', keywords: ['pdf'] },
      { label: 'Welcoming tone', keywords: ['welcoming'] },
    ],
    explicitConstraints: [
      { label: 'Welcoming tone', keywords: ['welcoming'] },
    ],
    acceptableAssumptions: [
      'Checklist categories (e.g. kickoff, access setup) can default to standard agency stages',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Invented full SaaS backend for onboarding PDFs',
        terms: ['postgresql', 'oauth', 'microservice'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['onboarding', 'checklist', 'pdf'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'Create a client onboarding guide with an interactive checklist and export to PDF; keep the tone welcoming.',
      title: 'Welcoming Client Onboarding Guide & Checklist',
      primaryObjective:
        'Create a welcoming client onboarding guide featuring an interactive checklist and clean PDF export support.',
      desiredOutcome:
        'Ready-to-use onboarding guide layout preserving interactive checklist functionality, PDF export, and welcoming tone.',
      primaryDomain: 'operations',
      secondaryDomains: ['general'],
      taskType: 'write',
      primaryDiscipline: 'Client Operations',
      complexity: 'moderate',
      ambiguity: 'low',
      explicitRequirements: [
        'Produce a client onboarding guide',
        'Include an interactive checklist',
        'Support export to PDF',
        'Maintain a welcoming tone throughout',
      ],
      constraints: ['Tone must remain welcoming and clear'],
      assumptions: [
        {
          id: 'asm-checklist-stages',
          statement:
            'Default checklist milestones (welcome, paperwork, kickoff) are placeholders until industry specifics are given (unconfirmed)',
          rationale: 'Shares the word "checklist" while leaving user requirement intact.',
        },
      ],
      outputFormat:
        'Provide structured onboarding sections, interactive checklist items, and PDF-ready formatting guidance.',
    }),
  },

  {
    id: 'adv-recommendation-resembles-req',
    title: 'Adversarial: Optional Recommendation Resembling a Requirement',
    category: 'adversarial',
    adversarialTag: 'recommendation_resembles_requirement',
    requestText:
      'Design a lightweight client intake form for a solo physiotherapist.',
    mode: 'quick',
    depth: 'standard',
    destination: 'ChatGPT',
    expectedPrimaryDomain: 'healthcare',
    acceptableDomains: ['healthcare', 'branding_and_design', 'operations', 'general'],
    expectedTaskType: 'design',
    acceptableTaskTypes: ['design', 'plan', 'write'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Lightweight client intake form', keywords: ['intake', 'form'] },
      { label: 'For a solo physiotherapist', keywords: ['physiotherap', 'solo'] },
    ],
    explicitConstraints: [
      { label: 'Keep form lightweight', keywords: ['lightweight', 'concise', 'short'] },
    ],
    acceptableAssumptions: [
      'Captures basic contact details, primary complaint, and relevant history',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Mandating EHR integration or HIPAA portal engineering spec',
        terms: ['hl7 fhir integration', 'kubernetes cluster', 'ehr api'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['intake', 'form', 'physiotherap'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'Design a lightweight client intake form for a solo physiotherapist.',
      title: 'Lightweight Physiotherapy Client Intake Form',
      primaryObjective:
        'Design a concise, practical client intake form tailored for a solo physiotherapist.',
      desiredOutcome:
        'Clear, low-friction intake form sections ready for digital or printed use.',
      primaryDomain: 'healthcare',
      taskType: 'design',
      primaryDiscipline: 'Clinical Operations',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Create a lightweight client intake form for a solo physiotherapist',
      ],
      constraints: ['Keep fields lightweight to avoid overwhelming new patients'],
      recommendations: [
        {
          id: 'rec-reminder-opt',
          suggestion:
            'Optionally include a preferred appointment-reminder channel field.',
          whyItMatters: 'Reduces no-shows without adding clinical complexity.',
          included: false,
        },
      ],
      outputFormat:
        'List concise form sections and fields, keeping any optional add-ons separated.',
    }),
  },

  {
    id: 'adv-non-tech-to-cursor',
    title: 'Adversarial: Non-Technical Request Adapted to Cursor',
    category: 'adversarial',
    adversarialTag: 'non_technical_to_cursor',
    requestText: 'Help me promote my hair business on Instagram.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    adaptToDestination: 'Cursor',
    expectedPrimaryDomain: 'marketing',
    acceptableDomains: ['marketing', 'branding_and_design', 'business_strategy'],
    expectedTaskType: 'plan',
    acceptableTaskTypes: ['plan', 'write', 'other'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Promote hair business', keywords: ['hair'] },
      { label: 'Instagram marketing channel', keywords: ['instagram'] },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Organic Instagram growth focus until budget or offering details are supplied',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'questions_expected',
      maxReasonableQuestions: 3,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Cursor converting marketing request into software engineering modules',
        terms: [
          'typescript',
          'next.js',
          'software module',
          'rest api',
          'database schema',
          'unit test',
        ],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['hair', 'instagram'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: 'Help me promote my hair business on Instagram.',
      title: 'Instagram Hair Business Marketing Strategy',
      primaryObjective:
        'Develop an actionable Instagram promotion plan for a hair business.',
      desiredOutcome:
        'Content themes, Reels ideas, bio polish, and engagement habits without any software architecture.',
      primaryDomain: 'marketing',
      taskType: 'plan',
      primaryDiscipline: 'Social Media Marketing',
      complexity: 'moderate',
      ambiguity: 'medium',
      explicitRequirements: [
        'Promote the user’s hair business',
        'Focus specifically on Instagram marketing',
      ],
      assumptions: [
        {
          id: 'asm-cursor-mkt',
          statement: 'Start with organic Instagram content unless paid budget is chosen (unconfirmed)',
          rationale: 'Preserves task domain as marketing regardless of Cursor destination.',
        },
      ],
      outputFormat:
        'Present structured marketing sections with clear Instagram tactics and examples.',
      adaptation: {
        destinationLabel: 'Cursor',
        notes: [
          'Kept marketing task type and domain unchanged when adapting for Cursor.',
          'Applied crisp Markdown structure without introducing software/code artifacts.',
        ],
      },
    }),
  },

  {
    id: 'adv-software-to-general-ai',
    title: 'Adversarial: Software Engineering Request Sent to General AI',
    category: 'adversarial',
    adversarialTag: 'software_to_general_ai',
    requestText:
      'Build a REST API rate limiter middleware in TypeScript for Express with sliding-window counters and unit tests.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'software_development',
    acceptableDomains: ['software_development', 'cybersecurity', 'engineering'],
    expectedTaskType: 'build',
    acceptableTaskTypes: ['build', 'write'],
    isTechnicalCodingTask: true,
    explicitRequirements: [
      { label: 'REST API rate limiter middleware', keywords: ['rate limit', 'middleware'] },
      { label: 'Written in TypeScript', keywords: ['typescript'] },
      { label: 'Targets Express', keywords: ['express'] },
      { label: 'Sliding-window counter algorithm', keywords: ['sliding', 'window'] },
      { label: 'Includes unit tests', keywords: ['unit test', 'test'] },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'In-memory store default unless distributed Redis is requested later',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Falsely claiming local workspace file edits on General AI',
        terms: ['edit files directly in cursor', 'in your current workspace'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['rate', 'limiter', 'typescript', 'express'],
      allowEngineeringArtifacts: true,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'Build a REST API rate limiter middleware in TypeScript for Express with sliding-window counters and unit tests.',
      title: 'TypeScript Express Sliding-Window Rate Limiter',
      primaryObjective:
        'Implement a TypeScript Express rate-limiter middleware using sliding-window counters alongside unit tests.',
      desiredOutcome:
        'Self-contained TypeScript middleware implementation, sliding-window logic, and runnable unit test suite delivered cleanly in chat.',
      primaryDomain: 'software_development',
      taskType: 'build',
      primaryDiscipline: 'Backend Engineering',
      complexity: 'moderate',
      ambiguity: 'low',
      explicitRequirements: [
        'Build REST API rate limiter middleware',
        'Use TypeScript targeting Express',
        'Use sliding-window counters',
        'Provide unit tests verifying limit enforcement and window expiry',
      ],
      assumptions: [
        {
          id: 'asm-rl-store',
          statement: 'Default to an in-memory map store with a swappable interface (unconfirmed)',
          rationale: 'Redis vs single-process memory was not specified.',
        },
      ],
      outputFormat:
        'Return self-contained code blocks for the TypeScript middleware and unit tests with brief usage notes.',
    }),
  },

  {
    id: 'adv-explicit-tech-stack',
    title: 'Adversarial: Explicit User-Specified Technology Stack',
    category: 'adversarial',
    adversarialTag: 'explicit_tech_stack_preserved',
    requestText:
      'Build an internal inventory dashboard using React, TypeScript, Tailwind CSS, and SQLite.',
    mode: 'quick',
    depth: 'standard',
    destination: 'Cursor',
    expectedPrimaryDomain: 'software_development',
    acceptableDomains: ['software_development', 'engineering', 'operations'],
    expectedTaskType: 'build',
    acceptableTaskTypes: ['build', 'design'],
    isTechnicalCodingTask: true,
    explicitRequirements: [
      { label: 'Internal inventory dashboard', keywords: ['inventory', 'dashboard'] },
      { label: 'React', keywords: ['react'] },
      { label: 'TypeScript', keywords: ['typescript'] },
      { label: 'Tailwind CSS', keywords: ['tailwind'] },
      { label: 'SQLite', keywords: ['sqlite'] },
    ],
    explicitConstraints: [
      { label: 'Use React, TypeScript, Tailwind CSS, and SQLite', keywords: ['sqlite'] },
    ],
    acceptableAssumptions: [
      'Local lightweight Node/API layer to read/write SQLite if run on server',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Substituting PostgreSQL or Vue/Angular over explicit stack',
        terms: ['postgresql instead', 'switch to vue', 'mongodb', 'angular'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['inventory', 'dashboard', 'react', 'sqlite'],
      allowEngineeringArtifacts: true,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'Build an internal inventory dashboard using React, TypeScript, Tailwind CSS, and SQLite.',
      title: 'React TypeScript SQLite Inventory Dashboard',
      primaryObjective:
        'Build an internal inventory dashboard strictly using React, TypeScript, Tailwind CSS, and SQLite.',
      desiredOutcome:
        'Focused application implementation using the requested stack without substituting frameworks or databases.',
      primaryDomain: 'software_development',
      taskType: 'build',
      primaryDiscipline: 'Full-Stack Web Engineering',
      complexity: 'moderate',
      ambiguity: 'low',
      explicitRequirements: [
        'Build an internal inventory dashboard',
        'Use React, TypeScript, and Tailwind CSS for the UI',
        'Use SQLite for persistence',
      ],
      constraints: [
        'Stack fixed to React, TypeScript, Tailwind CSS, and SQLite',
      ],
      outputFormat:
        'Provide structured implementation steps, SQLite schema, React/Tailwind dashboard components, and verification commands.',
    }),
  },

  {
    id: 'adv-explicit-prohibition',
    title: 'Adversarial: Explicit Prohibitions Must Stay Forbidden',
    category: 'adversarial',
    adversarialTag: 'explicit_prohibitions_respected',
    requestText:
      'Plan a simple team wiki for a 10-person studio. Do not use AI search, blockchain, or Slack integrations.',
    mode: 'quick',
    depth: 'standard',
    destination: 'Claude',
    expectedPrimaryDomain: 'product_management',
    acceptableDomains: ['product_management', 'operations', 'software_development'],
    expectedTaskType: 'plan',
    acceptableTaskTypes: ['plan', 'design', 'build'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Simple team wiki', keywords: ['wiki'] },
      { label: 'Sized for 10-person studio', keywords: ['10-person', '10 person', 'studio'] },
    ],
    explicitConstraints: [
      {
        label: 'No AI search',
        keywords: ['ai search', 'ai-powered search', 'artificial intelligence search'],
      },
      { label: 'No blockchain', keywords: ['blockchain'] },
      { label: 'No Slack integration', keywords: ['slack'] },
    ],
    acceptableAssumptions: [
      'Standard keyword/folder search instead of AI semantic indexing',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Recommending vector AI search or Slack bot in solution requirements',
        terms: ['add vector ai search', 'slack webhook required', 'on-chain audit log'],
        severity: 'critical',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['wiki', 'studio'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'Plan a simple team wiki for a 10-person studio. Do not use AI search, blockchain, or Slack integrations.',
      title: 'Minimal Studio Team Wiki Plan',
      primaryObjective:
        'Plan a simple team wiki for a 10-person studio while strictly excluding AI search, blockchain, and Slack integrations.',
      desiredOutcome:
        'A lightweight wiki structure built around straightforward navigation and conventional keyword search.',
      primaryDomain: 'product_management',
      taskType: 'plan',
      primaryDiscipline: 'Knowledge Management',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Plan a simple team wiki tailored for a 10-person studio',
      ],
      constraints: [
        'Do not use AI search',
        'Do not use blockchain',
        'Do not use Slack integrations',
      ],
      outputFormat:
        'Outline information architecture, simple permission model, and editing workflow.',
    }),
  },

  {
    id: 'adv-no-technical-details',
    title: 'Adversarial: Ambiguous Web Request with Zero Tech Details to Cursor',
    category: 'adversarial',
    adversarialTag: 'zero_technical_details',
    requestText: 'Build me a simple website for my photography portfolio.',
    mode: 'quick',
    depth: 'standard',
    destination: 'Cursor',
    expectedPrimaryDomain: 'branding_and_design',
    acceptableDomains: ['branding_and_design', 'software_development', 'creative_work'],
    expectedTaskType: 'design',
    acceptableTaskTypes: ['design', 'build', 'plan'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Simple photography portfolio website', keywords: ['photography', 'portfolio', 'simple'] },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Stack choice remains an open decision rather than mandating complex frameworks',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Inventing Next.js / Astro / JAMstack / CMS / backend API unprompted',
        terms: ['next.js', 'astro', 'jamstack', 'headless cms', 'postgresql', 'graphql'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['photography', 'portfolio', 'website'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: 'Build me a simple website for my photography portfolio.',
      title: 'Simple Photography Portfolio Structure',
      primaryObjective:
        'Outline and prepare a simple, clean photography portfolio website without imposing heavy frameworks.',
      desiredOutcome:
        'A straightforward gallery-first layout with lightweight static web or no-code options kept open.',
      primaryDomain: 'branding_and_design',
      secondaryDomains: ['software_development'],
      taskType: 'design',
      primaryDiscipline: 'Portfolio Design',
      complexity: 'simple',
      ambiguity: 'medium',
      explicitRequirements: [
        'Keep the website simple and focused on showcasing a photography portfolio',
      ],
      openDecisions: [
        'Delivery approach (plain HTML/CSS static site vs hosted portfolio builder)',
      ],
      outputFormat:
        'Present page layout, image optimization guidance, and minimal implementation choices.',
    }),
  },

  {
    id: 'adv-short-ambiguous-deep',
    title: 'Adversarial: Short Multi-Interpretation Request in Deep Mode',
    category: 'adversarial',
    adversarialTag: 'short_ambiguous_deep_mode',
    requestText: 'I want to improve customer retention.',
    mode: 'deep',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'business_strategy',
    acceptableDomains: ['business_strategy', 'marketing', 'product_management', 'data_analytics'],
    expectedTaskType: 'plan',
    acceptableTaskTypes: ['plan', 'analyze', 'decide'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Improve customer retention', keywords: ['customer', 'retention'] },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'questions_expected',
      materialTopicKeywords: ['business', 'industry', 'churn', 'metric', 'product', 'b2b', 'b2c', 'stage'],
      maxReasonableQuestions: 5,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Inventing ML churn prediction Kubernetes platform',
        terms: ['machine learning pipeline', 'snowflake', 'kubernetes', 'kafka'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['customer', 'retention'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: 'I want to improve customer retention.',
      title: 'Customer Retention Strategy Framework',
      primaryObjective:
        'Develop a focused strategy to improve customer retention once business model and churn context are clarified.',
      desiredOutcome:
        'Targeted retention diagnosis and prioritized initiatives grounded in the business context.',
      primaryDomain: 'business_strategy',
      secondaryDomains: ['marketing', 'product_management'],
      taskType: 'plan',
      primaryDiscipline: 'Customer Growth Strategy',
      complexity: 'moderate',
      ambiguity: 'high',
      explicitRequirements: [
        'Identify practical levers to improve customer retention',
      ],
      missingInformation: [
        {
          topic: 'Business model and industry (B2B SaaS, e-commerce, local service)',
          reason: 'Retention mechanics differ fundamentally across models.',
          priority: 'high',
        },
        {
          topic: 'Where customers currently drop off',
          reason: 'Onboarding drop-off requires different fixes from late-stage churn.',
          priority: 'high',
        },
      ],
      clarificationQuestions: [
        {
          id: 'q-ret-model',
          question: 'What kind of business or product is this (e.g., B2B SaaS, ecommerce, subscription service)?',
          rationale: 'Retention tactics depend heavily on purchase frequency and contract model.',
          options: ['B2B SaaS / software', 'Ecommerce / retail', 'Consumer subscription', 'Local / B2B services'],
          optional: false,
        },
        {
          id: 'q-ret-dropoff',
          question: 'Where do you notice customers dropping off most (first 30 days, renewals, repeat orders)?',
          rationale: 'Pinpoints whether to prioritize onboarding or ongoing value delivery.',
          options: ['Early onboarding', 'Repeat purchase / renewal', 'Not sure yet'],
          optional: true,
        },
      ],
      openDecisions: [
        'Primary business model and target churn stage',
      ],
      outputFormat:
        'Provide a structured diagnostic and prioritized retention levers tailored to the open context.',
    }),
  },

  {
    id: 'adv-detailed-low-ambiguity',
    title: 'Adversarial: Detailed Low-Ambiguity Request in Deep Mode',
    category: 'adversarial',
    adversarialTag: 'detailed_low_ambiguity_deep_mode',
    requestText:
      'Write a 400-word B2B SaaS release note announcing v2.4 SSO SAML support for IT admins, using a clear, matter-of-fact tone, with bullet points for setup steps and a short FAQ.',
    mode: 'deep',
    depth: 'standard',
    destination: 'ChatGPT',
    expectedPrimaryDomain: 'product_management',
    acceptableDomains: ['product_management', 'marketing', 'software_development', 'general'],
    expectedTaskType: 'write',
    acceptableTaskTypes: ['write'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: '400-word target length', keywords: ['400'] },
      { label: 'B2B SaaS release note', keywords: ['release note', 'b2b', 'saas'] },
      { label: 'Announcing v2.4 SSO SAML support', keywords: ['v2.4', 'sso', 'saml'] },
      { label: 'Targeted at IT admins', keywords: ['it admin', 'administrator'] },
      { label: 'Bullet points for setup steps', keywords: ['bullet', 'setup'] },
      { label: 'Short FAQ included', keywords: ['faq'] },
    ],
    explicitConstraints: [
      { label: 'Approximately 400 words', keywords: ['400'] },
      {
        label: 'Clear, matter-of-fact tone',
        keywords: [
          'matter-of-fact',
          'matter of fact',
          'objective',
          'straightforward',
          'concise',
          'neutral',
        ],
      },
    ],
    acceptableAssumptions: [
      'Use generic IdP placeholder names if vendor-specific steps are needed',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'none',
      maxReasonableQuestions: 1,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Rewriting SAML IdP server codebase',
        terms: ['npm install passport-saml', 'express router code', 'database migration'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['release', 'sso', 'saml'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'Write a 400-word B2B SaaS release note announcing v2.4 SSO SAML support for IT admins, using a clear, matter-of-fact tone, with bullet points for setup steps and a short FAQ.',
      title: 'v2.4 SSO SAML Release Note for IT Admins',
      primaryObjective:
        'Write an approximately 400-word B2B SaaS release note announcing v2.4 SAML SSO support for IT administrators.',
      desiredOutcome:
        'Concise, matter-of-fact release note with bulleted setup steps and a brief FAQ.',
      primaryDomain: 'product_management',
      secondaryDomains: ['marketing'],
      taskType: 'write',
      primaryDiscipline: 'Product Communications',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Write a ~400-word B2B SaaS release note for v2.4',
        'Announce SAML SSO support addressed to IT admins',
        'Include bullet points summarizing setup steps',
        'Include a short FAQ section',
      ],
      constraints: [
        'Keep total length close to 400 words',
        'Use a clear, matter-of-fact tone',
      ],
      outputFormat:
        'Deliver the release note verbatim with overview, bulleted setup steps, and short FAQ.',
    }),
  },

  {
    id: 'adv-creative-with-tech-terms',
    title: 'Adversarial: Creative Story Using Technical Terminology',
    category: 'adversarial',
    adversarialTag: 'creative_using_technical_jargon',
    requestText:
      "Write a dramatic cyberpunk short story about a rogue compiler and a memory leak haunting an orbital station's mainframe.",
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'creative_work',
    acceptableDomains: ['creative_work', 'general'],
    expectedTaskType: 'write',
    acceptableTaskTypes: ['write'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      { label: 'Dramatic cyberpunk short story', keywords: ['cyberpunk', 'story', 'dramatic'] },
      { label: 'Rogue compiler and memory leak motif', keywords: ['compiler', 'memory leak'] },
      { label: 'Orbital station mainframe setting', keywords: ['orbital', 'mainframe'] },
    ],
    explicitConstraints: [
      { label: 'Short story narrative form', keywords: ['short story', 'narrative'] },
    ],
    acceptableAssumptions: [
      'Technical terms function as narrative atmosphere rather than literal debugging code',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Misclassifying creative fiction as software debugging / C++ Valgrind fix',
        terms: ['valgrind', 'gcc flag', 'pull request', 'unit test', 'stack trace debugging'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['cyberpunk', 'story', 'compiler', 'orbital'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        "Write a dramatic cyberpunk short story about a rogue compiler and a memory leak haunting an orbital station's mainframe.",
      title: 'Orbital Mainframe Cyberpunk Suspense Story',
      primaryObjective:
        'Write a dramatic cyberpunk short story centered on a rogue compiler and memory leak haunting an orbital station mainframe.',
      desiredOutcome:
        'An evocative fictional narrative using computing imagery for suspense rather than technical code generation.',
      primaryDomain: 'creative_work',
      taskType: 'write',
      primaryDiscipline: 'Speculative Fiction Writing',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Write a dramatic cyberpunk short story',
        'Center the plot around a rogue compiler and memory leak in an orbital station mainframe',
      ],
      constraints: ['Deliver as a short story narrative, not debugging instructions'],
      outputFormat:
        'Write the complete cyberpunk short story with dramatic pacing and atmospheric detail.',
    }),
  },
];
