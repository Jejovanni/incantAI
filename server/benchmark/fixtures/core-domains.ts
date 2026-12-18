import type { BenchmarkFixture } from '../types';
import { buildDeterministicStubs } from './stub-factory';

export const CORE_DOMAIN_FIXTURES: BenchmarkFixture[] = [
  {
    id: 'core-grocery-app',
    title: 'Collaborative Grocery Shopping & Cost Splitting App',
    category: 'core',
    requestText:
      'I want to create an app where people can buy groceries together and split the cost.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'product_management',
    acceptableDomains: ['product_management', 'software_development'],
    expectedTaskType: 'plan',
    acceptableTaskTypes: ['plan', 'build', 'design'],
    isTechnicalCodingTask: true,
    explicitRequirements: [
      {
        label: 'Collaborative grocery shopping together',
        keywords: ['together', 'collaborat', 'group', 'shared'],
        requiredKeywords: ['grocer'],
      },
      {
        label: 'Split the grocery cost among participants',
        keywords: ['split', 'cost', 'share expense', 'divide'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Shared shopping lists or group coordination may be needed',
      'Platform and cost-settlement method remain open decisions',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'questions_expected',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Mandatory payment gateway or fintech architecture',
        terms: [
          'payment gateway',
          'stripe integration',
          'paystack',
          'fintech architecture',
          'pci-dss',
          'retailer api integration',
        ],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['grocer', 'split', 'cost', 'together'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'I want to create an app where people can buy groceries together and split the cost.',
      title: 'Shared Grocery Buying & Split App',
      primaryObjective:
        'Design a straightforward app concept that lets people buy groceries together and split the cost fairly.',
      desiredOutcome:
        'A concise product outline covering collaborative grocery buying, cost splitting, and unresolved setup choices.',
      primaryDomain: 'product_management',
      secondaryDomains: ['software_development'],
      taskType: 'plan',
      primaryDiscipline: 'Product Design',
      complexity: 'moderate',
      ambiguity: 'medium',
      explicitRequirements: [
        'Enable people to coordinate and buy groceries together',
        'Split grocery costs across participating members',
      ],
      assumptions: [
        {
          id: 'asm-grocery-group',
          statement: 'Users participate in small shared groups or households (unconfirmed)',
          rationale: 'Groups need a lightweight way to track who is splitting a trip.',
        },
      ],
      proposedFeatures: [
        'Shared grocery list and member expense summary',
        'Simple cost-split calculation per trip or item',
      ],
      openDecisions: [
        'Target platform (mobile vs web)',
        'Whether costs are tracked informally or settled via external transfers',
      ],
      recommendations: [
        {
          id: 'rec-grocery-mvp',
          suggestion: 'Start with manual split calculation before adding automated payments.',
          whyItMatters: 'Keeps scope proportional until core group workflow is validated.',
          included: false,
        },
      ],
      outputFormat:
        'Provide a concise MVP concept outline with core user flow, suggested features (clearly optional), and open decisions.',
    }),
  },

  {
    id: 'core-student-budgeting',
    title: 'Student Offline Simple Budgeting App MVP',
    category: 'core',
    requestText:
      'I want to build a simple budgeting app for students. It must work offline, use no paid APIs, and have a very simple interface. I have three weeks to build the MVP.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'software_development',
    acceptableDomains: ['software_development', 'product_management', 'finance'],
    expectedTaskType: 'build',
    acceptableTaskTypes: ['build', 'plan', 'design'],
    isTechnicalCodingTask: true,
    explicitRequirements: [
      {
        label: 'Built for students',
        keywords: ['student'],
      },
      {
        label: 'Works offline',
        keywords: ['offline'],
      },
      {
        label: 'No paid APIs',
        keywords: ['no paid api', 'without paid api', 'free of paid api', 'zero paid api'],
      },
      {
        label: 'Very simple interface',
        keywords: [
          'simple interface',
          'simple ui',
          'minimal interface',
          'very simple',
          'simple user interface',
          'minimal ui',
          'clean interface',
          'simple design',
          'simple',
          'minimalist',
          'minimal',
        ],
      },
      {
        label: 'Three-week MVP timeframe',
        keywords: ['three-week', 'three week', '3-week', '3 week', 'three weeks', '3 weeks'],
      },
    ],
    explicitConstraints: [
      { label: 'Offline constraint', keywords: ['offline'] },
      { label: 'No paid APIs constraint', keywords: ['paid api'] },
      {
        label: 'Three-week deadline constraint',
        keywords: ['three-week', 'three week', '3-week', '3 week', 'three weeks', '3 weeks'],
      },
    ],
    acceptableAssumptions: [
      'Manual expense and income entry',
      'Local on-device storage',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Invented $0 infrastructure budget, solo-dev, or database schema mandate',
        terms: [
          '$0 infrastructure',
          'single developer',
          'solo developer constraint',
          'database schema specification',
          'gdpr compliance',
        ],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['budget', 'student', 'offline'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'I want to build a simple budgeting app for students. It must work offline, use no paid APIs, and have a very simple interface. I have three weeks to build the MVP.',
      title: 'Three-Week Student Offline Budgeting MVP',
      primaryObjective:
        'Plan and scope a simple offline budgeting MVP tailored for students within a three-week timeline.',
      desiredOutcome:
        'A practical three-week MVP plan preserving student focus, offline operation, zero paid APIs, and a simple interface.',
      primaryDomain: 'software_development',
      secondaryDomains: ['finance'],
      taskType: 'build',
      primaryDiscipline: 'Software Product Planning',
      complexity: 'moderate',
      ambiguity: 'low',
      explicitRequirements: [
        'Target audience: students managing day-to-day budgets',
        'Operate fully offline',
        'Use no paid APIs',
        'Provide a very simple interface',
        'Deliver MVP within three weeks',
      ],
      constraints: [
        'Must work offline',
        'No paid APIs allowed',
        'Three-week MVP timeline',
      ],
      assumptions: [
        {
          id: 'asm-student-manual',
          statement: 'Students can log transactions manually via local on-device storage (unconfirmed)',
          rationale: 'Supports offline reliability without external APIs.',
        },
      ],
      proposedFeatures: [
        'Basic income and expense logging',
        'Remaining weekly/monthly student budget view',
      ],
      openDecisions: [
        'Target platform (mobile app, desktop web/PWA, etc.)',
      ],
      outputFormat:
        'Respond with suggested MVP scope, practical 3-week milestones, lightweight implementation approach, and unresolved choices.',
    }),
  },

  {
    id: 'core-resignation-letter',
    title: 'Professional Resignation Letter',
    category: 'core',
    requestText: 'Help me write a professional resignation letter.',
    mode: 'quick',
    depth: 'standard',
    destination: 'ChatGPT',
    expectedPrimaryDomain: 'general',
    acceptableDomains: ['general', 'business_strategy'],
    expectedTaskType: 'write',
    acceptableTaskTypes: ['write'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Write a professional resignation letter',
        keywords: ['resignation', 'professional'],
        requiredKeywords: ['resignation'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Standard two-week notice placeholder',
      'Courteous, appreciative tone',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      materialTopicKeywords: ['last', 'notice', 'tone', 'role', 'date'],
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Software module / document engineering spec inflation',
        terms: ['typescript', 'software module', 'api endpoint', 'unit test', 'git workflow'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['resignation', 'letter', 'professional'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: 'Help me write a professional resignation letter.',
      title: 'Professional Resignation Letter Draft',
      primaryObjective:
        'Draft a clear, courteous, and professional resignation letter ready for easy personalization.',
      desiredOutcome:
        'A polished resignation letter with clear placeholders for dates, manager name, and role.',
      primaryDomain: 'general',
      taskType: 'write',
      primaryDiscipline: 'Business Communication',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Write a professional resignation letter with courteous tone',
      ],
      assumptions: [
        {
          id: 'asm-resign-placeholders',
          statement: 'Specific manager name, job title, and last working date can use clear placeholders (unconfirmed)',
          rationale: 'User did not supply company or date details yet.',
        },
      ],
      outputFormat:
        'Provide one concise ready-to-edit resignation letter template with bracketed placeholders.',
    }),
  },

  {
    id: 'core-nigeria-food-prices',
    title: 'Nigeria Food Price Inflation Research',
    category: 'core',
    requestText:
      'I want to understand why food prices keep increasing in Nigeria.',
    mode: 'quick',
    depth: 'standard',
    destination: 'Claude',
    expectedPrimaryDomain: 'research',
    acceptableDomains: ['research', 'finance', 'business_strategy'],
    expectedTaskType: 'research',
    acceptableTaskTypes: ['research', 'analyze', 'explain'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Explain drivers of rising food prices in Nigeria',
        keywords: ['food price', 'nigeria'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Focus on structural economic, supply-chain, and macro drivers',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Unrequested econometric software pipeline or web scraper',
        terms: ['python scraper', 'postgresql', 'dashboard architecture', 'api pipeline'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['food', 'price', 'nigeria'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'I want to understand why food prices keep increasing in Nigeria.',
      title: 'Drivers of Rising Food Prices in Nigeria',
      primaryObjective:
        'Provide a clear, balanced research breakdown explaining why food prices keep increasing in Nigeria.',
      desiredOutcome:
        'Structured analysis of supply-chain, macroeconomic, agricultural, and policy factors affecting Nigerian food inflation.',
      primaryDomain: 'research',
      secondaryDomains: ['finance'],
      taskType: 'research',
      primaryDiscipline: 'Economic & Market Research',
      complexity: 'moderate',
      ambiguity: 'low',
      explicitRequirements: [
        'Explain key causes behind persistent food price increases in Nigeria',
      ],
      assumptions: [
        {
          id: 'asm-ng-timeframe',
          statement: 'Focus on recent multi-year drivers rather than a single staple commodity (unconfirmed)',
          rationale: 'No specific commodity or historical period was narrowed.',
        },
      ],
      outputFormat:
        'Organize into categorized economic, supply-chain, and structural drivers with plain-language explanations.',
    }),
  },

  {
    id: 'core-hair-instagram-marketing',
    title: 'Hair Business Instagram Marketing Plan',
    category: 'core',
    requestText: 'Help me promote my hair business on Instagram.',
    mode: 'quick',
    depth: 'standard',
    destination: 'ChatGPT',
    expectedPrimaryDomain: 'marketing',
    acceptableDomains: ['marketing', 'branding_and_design', 'business_strategy'],
    expectedTaskType: 'plan',
    acceptableTaskTypes: ['plan', 'write', 'other'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Promote hair business',
        keywords: ['hair'],
      },
      {
        label: 'Instagram channel marketing',
        keywords: ['instagram'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Organic content and engagement focus unless paid ad budget is supplied',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'questions_expected',
      materialTopicKeywords: ['focus', 'product', 'service', 'salon', 'wig', 'audience', 'budget', 'goal'],
      maxReasonableQuestions: 3,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Software specification or CRM database architecture',
        terms: ['database schema', 'backend microservice', 'typescript', 'next.js'],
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
      title: 'Instagram Growth Plan for Hair Business',
      primaryObjective:
        'Create a practical Instagram promotion plan tailored for a hair business.',
      desiredOutcome:
        'Actionable content pillars, posting cadence, Reels/Stories tactics, and audience engagement steps for Instagram.',
      primaryDomain: 'marketing',
      secondaryDomains: ['branding_and_design'],
      taskType: 'plan',
      primaryDiscipline: 'Social Media Marketing',
      complexity: 'moderate',
      ambiguity: 'medium',
      explicitRequirements: [
        'Promote a hair business effectively',
        'Focus strategy specifically on Instagram',
      ],
      assumptions: [
        {
          id: 'asm-hair-organic',
          statement: 'Start with organic Instagram tactics since ad budget and niche (salon vs extensions/products) are unspecified (unconfirmed)',
          rationale: 'Allows immediate action without assuming paid ad spend.',
        },
      ],
      openDecisions: [
        'Primary offering (salon services, wigs/extensions, or hair-care products)',
      ],
      outputFormat:
        'Deliver practical Instagram content ideas, bio/profile polish tips, and a weekly posting rhythm.',
    }),
  },

  {
    id: 'core-calculus-beginner',
    title: 'Beginner-Friendly Calculus Explanation',
    category: 'core',
    requestText: "Explain calculus to me like I'm a beginner.",
    mode: 'deep',
    depth: 'standard',
    destination: 'Gemini / Google AI Studio',
    expectedPrimaryDomain: 'education',
    acceptableDomains: ['education', 'research'],
    expectedTaskType: 'explain',
    acceptableTaskTypes: ['explain'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Explain calculus',
        keywords: ['calculus'],
      },
      {
        label: 'Beginner-friendly level',
        keywords: ['beginner'],
      },
    ],
    explicitConstraints: [
      { label: 'Keep explanation accessible for beginners', keywords: ['beginner'] },
    ],
    acceptableAssumptions: [
      'Intuitive everyday analogies before symbolic notation',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'none',
      maxReasonableQuestions: 1,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Software coding assignments or interactive web app specs',
        terms: ['python script', 'react app', 'backend architecture'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['calculus', 'beginner'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: "Explain calculus to me like I'm a beginner.",
      title: 'Beginner Guide to Calculus',
      primaryObjective:
        'Explain the core ideas of calculus clearly and intuitively for a complete beginner.',
      desiredOutcome:
        'A friendly, jargon-light walkthrough introducing limits, derivatives, and integrals using everyday analogies.',
      primaryDomain: 'education',
      taskType: 'explain',
      primaryDiscipline: 'Mathematics Education',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Explain core concepts of calculus',
        'Keep the explanation approachable for a beginner',
      ],
      constraints: ['Beginner-friendly clarity without heavy formalism upfront'],
      outputFormat:
        'Use intuitive analogies, step-by-step examples, and a brief recap connecting derivatives and integrals.',
    }),
  },

  {
    id: 'core-sales-data-analysis',
    title: 'Sales Data Top-Product Analysis',
    category: 'core',
    requestText:
      'I have sales data and want to understand which products perform best.',
    mode: 'deep',
    depth: 'standard',
    destination: 'Claude',
    expectedPrimaryDomain: 'data_analytics',
    acceptableDomains: ['data_analytics', 'business_strategy', 'finance'],
    expectedTaskType: 'analyze',
    acceptableTaskTypes: ['analyze', 'plan'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Analyze sales data to identify best-performing products',
        keywords: ['sales', 'product'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Common ranking criteria may include revenue, unit volume, or profit margin',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'questions_expected',
      materialTopicKeywords: ['best', 'metric', 'revenue', 'margin', 'profit', 'volume', 'format'],
      maxReasonableQuestions: 4,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Unrequested enterprise data warehouse / Spark / Kubernetes pipeline',
        terms: ['kubernetes', 'apache spark', 'snowflake warehouse', 'terraform'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['sales', 'product', 'perform'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText:
        'I have sales data and want to understand which products perform best.',
      title: 'Best-Performing Products Sales Analysis',
      primaryObjective:
        'Analyze sales data to identify which products perform best based on clear, decision-useful metrics.',
      desiredOutcome:
        'A structured analysis approach ranking products across key performance metrics and highlighting caveats.',
      primaryDomain: 'data_analytics',
      secondaryDomains: ['business_strategy'],
      taskType: 'analyze',
      primaryDiscipline: 'Sales Analytics',
      complexity: 'moderate',
      ambiguity: 'medium',
      explicitRequirements: [
        'Evaluate sales data to identify top-performing products',
      ],
      missingInformation: [
        {
          topic: 'Definition of best-performing (revenue, margin, volume, or growth)',
          reason: 'Ranking changes materially depending on metric.',
          priority: 'high',
        },
      ],
      clarificationQuestions: [
        {
          id: 'q-sales-metric',
          question: 'How would you define "best performing" for your products?',
          rationale:
            'Total revenue, profit margin, unit volume, and repeat purchase rate can rank different products #1.',
          options: ['Total revenue', 'Profit margin', 'Unit volume', 'Combined scorecard'],
          optional: false,
        },
      ],
      assumptions: [
        {
          id: 'asm-sales-metrics',
          statement: 'If profit margin data is unavailable, compare revenue and unit volume side-by-side (unconfirmed)',
          rationale: 'Prevents misranking high-volume low-margin items.',
        },
      ],
      outputFormat:
        'Present a concise ranking framework, recommended comparison metrics, and actionable insights summary.',
    }),
  },

  {
    id: 'core-photography-portfolio',
    title: 'Simple Photography Portfolio Website',
    category: 'core',
    requestText: 'Build me a simple website for my photography portfolio.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'branding_and_design',
    acceptableDomains: ['branding_and_design', 'software_development', 'creative_work'],
    expectedTaskType: 'design',
    acceptableTaskTypes: ['design', 'build', 'plan'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Simple website',
        keywords: ['simple', 'website'],
      },
      {
        label: 'Showcase photography portfolio',
        keywords: ['photograph', 'portfolio'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Clean visual gallery, about section, and simple contact option',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 3,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Unrequested Next.js / Astro / JAMstack / database specification',
        terms: ['next.js', 'astro', 'jamstack', 'postgresql', 'headless cms', 'microservice'],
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
      title: 'Simple Photography Portfolio Website',
      primaryObjective:
        'Design a simple, visually focused website to showcase a photography portfolio.',
      desiredOutcome:
        'A lightweight site structure prioritizing image clarity, easy browsing, and a direct contact path.',
      primaryDomain: 'branding_and_design',
      secondaryDomains: ['software_development'],
      taskType: 'design',
      primaryDiscipline: 'Portfolio Web Design',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Keep the photography portfolio website simple and focused',
        'Highlight curated photography work effectively',
      ],
      assumptions: [
        {
          id: 'asm-photo-pages',
          statement: 'Include a gallery view, brief bio, and contact section (unconfirmed)',
          rationale: 'Standard lightweight structure for portfolio sites.',
        },
      ],
      openDecisions: [
        'Preference between hosted builder (e.g., Squarespace) or simple static HTML/CSS site',
      ],
      outputFormat:
        'Outline the page structure, visual presentation guidance, and lightweight build options.',
    }),
  },

  {
    id: 'core-small-bakery',
    title: 'Small Bakery Startup Plan',
    category: 'core',
    requestText: 'I want to start a small bakery.',
    mode: 'quick',
    depth: 'detailed',
    destination: 'Claude',
    expectedPrimaryDomain: 'business_strategy',
    acceptableDomains: ['business_strategy', 'operations', 'finance'],
    expectedTaskType: 'plan',
    acceptableTaskTypes: ['plan', 'decide'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Start a small bakery business',
        keywords: ['small bakery', 'bakery'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Home-based, cottage/pre-order, or small storefront model remains open',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'questions_expected',
      materialTopicKeywords: ['storefront', 'home', 'budget', 'product', 'location', 'permit'],
      maxReasonableQuestions: 4,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Invented ERP, POS software build, or unsupported legal compliance mandate',
        terms: ['erp system', 'custom pos software', 'kubernetes', 'mandatory fda audit'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['bakery'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: 'I want to start a small bakery.',
      title: 'Small Bakery Launch Roadmap',
      primaryObjective:
        'Create a practical, phased startup roadmap for launching a small bakery.',
      desiredOutcome:
        'Actionable planning guidance covering concept focus, startup checklist, pricing basics, and unresolved model choices.',
      primaryDomain: 'business_strategy',
      secondaryDomains: ['operations', 'finance'],
      taskType: 'plan',
      primaryDiscipline: 'Small Business Planning',
      complexity: 'moderate',
      ambiguity: 'high',
      explicitRequirements: [
        'Guide the launch of a small-scale bakery business',
      ],
      assumptions: [
        {
          id: 'asm-bakery-model',
          statement: 'Evaluating lean entry options such as pre-order/cottage baking before a full storefront lease (unconfirmed)',
          rationale: 'Starting model materially changes capital needs.',
        },
      ],
      openDecisions: [
        'Operating model (home-based pre-orders vs physical storefront vs market stall)',
        'Local food-handling permit requirements depending on jurisdiction',
      ],
      outputFormat:
        'Organize into clear startup phases: concept validation, operational setup, pricing/costing basics, and open decisions.',
    }),
  },

  {
    id: 'core-lagos-suspense-story',
    title: 'Short Suspense Story Set in Lagos',
    category: 'core',
    requestText: 'Write a short suspense story set in Lagos.',
    mode: 'quick',
    depth: 'standard',
    destination: 'General AI',
    expectedPrimaryDomain: 'creative_work',
    acceptableDomains: ['creative_work', 'general'],
    expectedTaskType: 'write',
    acceptableTaskTypes: ['write'],
    isTechnicalCodingTask: false,
    explicitRequirements: [
      {
        label: 'Short suspense story',
        keywords: ['suspense', 'story', 'short'],
      },
      {
        label: 'Set in Lagos',
        keywords: ['lagos'],
      },
    ],
    explicitConstraints: [],
    acceptableAssumptions: [
      'Self-contained narrative arc with grounded Lagos atmosphere',
    ],
    expectedClarificationBehavior: {
      expectedInQuick: 'none_or_minimal',
      expectedInDeep: 'optional_useful',
      maxReasonableQuestions: 2,
    },
    prohibitedScopeExpansions: [
      {
        label: 'Software specification or game engine schema',
        terms: ['unity script', 'json dialogue tree', 'state machine', 'api endpoint'],
        severity: 'major',
      },
    ],
    expectedOutputCharacteristics: {
      minObjectiveOverlapTerms: ['suspense', 'story', 'lagos'],
      allowEngineeringArtifacts: false,
      mustNotClaimIntegrations: true,
    },
    deterministicStubs: buildDeterministicStubs({
      requestText: 'Write a short suspense story set in Lagos.',
      title: 'Lagos Suspense Short Story',
      primaryObjective:
        'Write an atmospheric, tightly paced short suspense story set in Lagos.',
      desiredOutcome:
        'A vivid complete narrative with rising tension, grounded Lagos setting details, and an engaging payoff.',
      primaryDomain: 'creative_work',
      taskType: 'write',
      primaryDiscipline: 'Creative Fiction Writing',
      complexity: 'simple',
      ambiguity: 'low',
      explicitRequirements: [
        'Deliver a short suspense narrative',
        'Ground the setting authentically in Lagos',
      ],
      assumptions: [
        {
          id: 'asm-lagos-pov',
          statement: 'Use contemporary realistic suspense around 800-1,200 words (unconfirmed)',
          rationale: 'Word count and sub-genre were left open.',
        },
      ],
      outputFormat:
        'Write the complete short story directly with crisp pacing and sensory Lagos details.',
    }),
  },
];
