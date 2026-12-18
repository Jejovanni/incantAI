import type {
  Project,
  SuggestedTask,
  TranslationRecord,
  UserSettings,
} from '../types/incant';

export const DEFAULT_USER_SETTINGS: UserSettings = {
  name: 'Claire Mercer',
  email: 'claire.mercer@studio-mercer.co',
  role: 'Product Lead',
  defaultMode: 'quick',
  defaultDepth: 'detailed',
  preferredDestination: 'General AI',
  language: 'English (UK)',
  theme: 'light',
  saveHistory: true,
  allowProjectContext: true,
};

export const SUGGESTED_TASKS: SuggestedTask[] = [
  {
    id: 'task-product',
    label: 'Build a software product',
    discipline: 'Product & Engineering',
    samplePrompt:
      'I want to build an app where people can buy things together in bulk and split the cost fairly without one person chasing everyone for money.',
    recommendedMode: 'deep',
    recommendedDepth: 'detailed',
  },
  {
    id: 'task-strategy',
    label: 'Develop a business strategy',
    discipline: 'Business Strategy',
    samplePrompt:
      'I run a small independent architectural lighting studio and want to expand from residential projects into boutique hospitality clients over the next twelve months.',
    recommendedMode: 'deep',
    recommendedDepth: 'detailed',
  },
  {
    id: 'task-marketing',
    label: 'Create a marketing campaign',
    discipline: 'Marketing',
    samplePrompt:
      'Help me plan a launch campaign for a refillable ceramic coffee tumbler aimed at daily commuters who care about design and durability rather than eco clichés.',
    recommendedMode: 'quick',
    recommendedDepth: 'standard',
  },
  {
    id: 'task-brand',
    label: 'Design a brand identity',
    discipline: 'Brand Design',
    samplePrompt:
      'We are starting a calm, private-practice physiotherapy clinic for runners and cyclists. I need a clear creative brief to guide the visual identity, voice, and website direction.',
    recommendedMode: 'deep',
    recommendedDepth: 'detailed',
  },
  {
    id: 'task-data',
    label: 'Analyse a dataset',
    discipline: 'Data Analysis',
    samplePrompt:
      'I have two years of subscription churn and customer support tickets exported as spreadsheets. I want to figure out what is causing customers to cancel after month three.',
    recommendedMode: 'quick',
    recommendedDepth: 'detailed',
  },
  {
    id: 'task-research',
    label: 'Develop a research proposal',
    discipline: 'Research',
    samplePrompt:
      'I want to put together a structured research proposal exploring how neighbourhood tool libraries affect household waste and local community trust in mid-sized European cities.',
    recommendedMode: 'deep',
    recommendedDepth: 'expert',
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-qollab',
    name: 'Qollab',
    description:
      'A collaborative group purchasing platform that enables households, studios, and local communities to organise bulk orders and split costs transparently.',
    industry: 'Consumer Commerce / Community Fintech',
    targetAudience:
      'Cost-conscious households, independent cafes, craft studios, and neighbourhood groups ordering wholesale goods together.',
    productDetails:
      'Shared buying pools with live quantity thresholds, transparent unit pricing, per-participant payment commitments, and pickup coordination.',
    technologyStack: 'TypeScript, React, Next.js, PostgreSQL, Stripe Connect',
    businessModel:
      'Small coordination fee (2.5%) applied only when a buying pool reaches its minimum order quantity and completes.',
    existingArchitecture:
      'Web application with mobile-first checkout flows, event-driven order threshold state machine, and escrow-style pre-authorisation.',
    importantDecisions:
      'Participants pay independently via pre-authorised holds rather than reimbursing an organiser; pools automatically cancel if minimum quantity is not reached by deadline.',
    constraints:
      'Must feel trustworthy and plain-spoken for non-technical organisers; avoid complex financial jargon in user-facing flows.',
    createdAt: '2026-11-18T10:15:00Z',
    updatedAt: '2026-12-12T16:40:00Z',
  },
  {
    id: 'proj-verve-clinic',
    name: 'Stride & Spine Clinic',
    description:
      'Independent endurance physiotherapy and biomechanics practice focusing on long-distance runners and road cyclists.',
    industry: 'Healthcare & Sports Rehabilitation',
    targetAudience:
      'Amateur marathon runners, triathletes, and club cyclists aged 28–55 recovering from overuse injuries.',
    productDetails:
      'In-person gait assessments, 8-week return-to-run programmes, and digital exercise check-ins.',
    technologyStack: 'Static editorial site + booking integration',
    businessModel: 'Self-pay clinical sessions and structured multi-week rehabilitation packages.',
    existingArchitecture: 'Early brand definition phase; no existing digital presence yet.',
    importantDecisions:
      'Tone should feel calm, clinical yet warm — closer to a thoughtful editorial publication than a high-energy gym.',
    constraints:
      'Must adhere to UK healthcare advertising clarity standards; no exaggerated recovery guarantees.',
    createdAt: '2026-11-29T09:00:00Z',
    updatedAt: '2026-12-08T14:20:00Z',
  },
];

export const SEED_TRANSLATIONS: TranslationRecord[] = [
  {
    id: 'tr-qollab-platform',
    title: 'Collaborative Group Purchasing Platform',
    status: 'Refined',
    originalRequest:
      'I want to build an app where people can buy things together and split the cost.',
    additionalContext:
      'Needs to be simple enough for a neighbourhood organiser to run a bulk olive oil or coffee order without acting as a bank.',
    mode: 'deep',
    primaryDiscipline: 'Product Strategy',
    secondaryDisciplines: ['Software Development', 'Payments Architecture'],
    projectId: 'proj-qollab',
    projectName: 'Qollab',
    projectFieldsUsed: ['description', 'targetAudience', 'technologyStack', 'importantDecisions'],
    confirmedClarifications: [
      {
        question:
          'Should each participant pay independently or should one organiser collect everyone’s contributions?',
        answer: 'Each participant pays their own share independently via pre-authorisation.',
      },
      {
        question: 'Should users be able to create their own purchasing groups?',
        answer: 'Yes, any verified user should be able to start and share a buying pool.',
      },
      {
        question:
          'Should the platform handle payment processing or simply coordinate contributions?',
        answer: 'Handle payment holds and release funds only when the group minimum is reached.',
      },
    ],
    createdAt: '2026-12-10T11:20:00Z',
    updatedAt: '2026-12-14T09:45:00Z',
    currentVersionNumber: 2,
    versions: [
      {
        versionNumber: 1,
        createdAt: '2026-12-10T11:20:00Z',
        changeSummary: 'Initial translation',
        destination: 'General AI',
        depth: 'detailed',
        interpretedObjective:
          'Design and specify a collaborative group purchasing platform that lets individuals organise bulk orders, coordinate shared demand, and settle individual payments automatically once minimum order thresholds are met.',
        sections: [
          {
            id: 'role',
            title: 'Role and expertise',
            content:
              'Act as a senior product architect and full-stack software engineer specialising in multi-party consumer marketplaces and payment coordination workflows.',
          },
          {
            id: 'context',
            title: 'Background and context',
            content:
              'The product (Qollab) enables households, local groups, and independent studios to pool demand for wholesale or bulk goods. Currently, informal group buys fail because one organiser must collect money manually, manage spreadsheets, and carry financial risk if someone drops out.',
          },
          {
            id: 'objective',
            title: 'Primary objective',
            content:
              'Produce a clear product specification and system design for a web application where verified users can create time-bound group purchasing pools, invite participants, track collective progress toward a minimum order quantity, and process independent participant payments automatically upon pool completion.',
          },
          {
            id: 'functional',
            title: 'Functional requirements',
            content:
              '- **Buying pool creation**: Allow organisers to define item details, unit price, minimum and maximum quantity thresholds, closing deadline, and pickup instructions.\n- **Participant joining & share commitment**: Enable invited participants to select quantities, view transparent cost breakdowns (unit price + shared delivery), and commit via an independent payment pre-authorisation.\n- **Threshold state management**: Automatically transition pools across Draft, Open, Threshold Reached, Captured, Fulfilled, or Expired/Released states.\n- **Independent payment settlement**: Capture pre-authorised payments only when the pool meets its minimum order quantity before the deadline; release holds automatically if the pool expires unmet.',
          },
          {
            id: 'constraints',
            title: 'Constraints',
            content:
              '- Organisers must never hold participant funds personally.\n- User-facing copy must avoid dense financial or escrow terminology; explain payment holds in plain everyday language.\n- Target stack: TypeScript, React, Next.js, PostgreSQL, and Stripe Connect.',
          },
          {
            id: 'deliverables',
            title: 'Expected deliverables',
            content:
              '1. Core user journey map for both Organisers and Participants.\n2. Relational data model covering users, pools, commitments, and payment intents.\n3. State transition rules for pool deadlines, cancellations, and partial refunds.\n4. Recommended MVP scope split into Phase 1 (launch) and Phase 2 (expansion).',
          },
        ],
        intentPreservation: {
          status: 'preserved_with_clarifications',
          summary:
            'Your core goal of buying together and splitting costs is fully preserved, with payment handling and group creation clarified from your Deep mode responses.',
          originalObjective:
            'Build an app where people can buy things together and split the cost.',
          interpretedObjective:
            'Create a collaborative group purchasing platform with user-created buying pools and independent threshold-based payment settlement.',
          preservedRequirements: [
            'Collaborative bulk purchasing among multiple participants',
            'Fair, transparent cost splitting',
            'Simple organiser experience without manually chasing reimbursements',
            'User-created purchasing groups',
          ],
          materialDifferences: [
            'Introduced explicit payment pre-authorisation and threshold states based on your clarification that the platform should handle payments automatically.',
          ],
        },
        terminology: [
          {
            id: 'term-group-purchasing',
            term: 'Group purchasing',
            definition:
              'A buying model where multiple people combine their individual orders into one larger purchase to unlock lower wholesale prices or shared shipping.',
            whyItMatters:
              'It names the exact commercial model you described, helping AI draw on established marketplace patterns.',
          },
          {
            id: 'term-pre-auth',
            term: 'Payment pre-authorisation',
            definition:
              'A temporary hold placed on a buyer’s card that reserves the funds without charging them until a condition—like reaching the group minimum—is met.',
            whyItMatters:
              'It removes the need for one organiser to pay up front or refund everyone if the group order does not fill.',
          },
          {
            id: 'term-moq',
            term: 'Minimum order quantity (MOQ)',
            definition:
              'The smallest total number of units a supplier requires before accepting a bulk order.',
            whyItMatters:
              'This threshold drives the pool progress bar and determines when payments are finalised.',
          },
        ],
        assumptions: [
          {
            id: 'asm-pickup',
            statement: 'Initial orders will rely on local organiser pickup rather than individual home courier delivery.',
            rationale: 'Bulk neighbourhood orders typically ship to one drop-off location to keep freight costs low.',
            status: 'confirmed',
          },
          {
            id: 'asm-stripe-window',
            statement: 'Buying pools will stay open for 7 days or fewer to fit standard card pre-authorisation expiry windows.',
            rationale: 'Most payment processors expire uncaptured card holds after 7 days unless re-authorised.',
            status: 'unreviewed',
          },
          {
            id: 'asm-single-currency',
            statement: 'The MVP will operate within a single country and currency.',
            rationale: 'Avoids multi-currency settlement and cross-border tax complexity during initial build.',
            status: 'unreviewed',
          },
        ],
        recommendations: [
          {
            id: 'rec-reputation',
            suggestion: 'Add lightweight organiser verification and pickup confirmation receipts.',
            whyItMatters: 'Builds participant confidence when joining a pool hosted by someone outside their immediate friend group.',
            included: false,
          },
          {
            id: 'rec-deadline-reminders',
            suggestion: 'Include automated 24-hour closing reminders when a pool is close to its threshold.',
            whyItMatters: 'Increases pool completion rates without requiring organisers to nudge participants manually.',
            included: false,
          },
        ],
        quality: {
          intentFidelity: {
            level: 'High',
            note: 'Every explicit goal and clarification is reflected without scope drift.',
          },
          completeness: {
            level: 'Strong',
            note: 'Covers user flows, payment lifecycle, constraints, and concrete deliverables.',
          },
          clarity: {
            level: 'High',
            note: 'Structured in plain, unambiguous language suitable for immediate execution.',
          },
          actionability: {
            level: 'Strong',
            note: 'Specifies exact outputs so the receiving AI produces usable architecture rather than general advice.',
          },
          domainRelevance: {
            level: 'High',
            note: 'Uses accurate commerce and payment terminology aligned with Qollab project context.',
          },
        },
      },
      {
        versionNumber: 2,
        createdAt: '2026-12-14T09:45:00Z',
        changeSummary: 'Added organiser operations & dispute controls',
        destination: 'General AI',
        depth: 'detailed',
        interpretedObjective:
          'Design and specify a collaborative group purchasing platform with user-created buying pools, independent threshold-based payment settlement, and lightweight organiser operational controls.',
        sections: [
          {
            id: 'role',
            title: 'Role and expertise',
            content:
              'Act as a senior product architect and full-stack software engineer specialising in multi-party consumer marketplaces and payment coordination workflows.',
          },
          {
            id: 'context',
            title: 'Background and context',
            content:
              'The product (Qollab) enables households, local groups, and independent studios to pool demand for wholesale or bulk goods. Currently, informal group buys fail because one organiser must collect money manually, manage spreadsheets, and carry financial risk if someone drops out.',
          },
          {
            id: 'objective',
            title: 'Primary objective',
            content:
              'Produce a clear product specification and system design for a web application where verified users can create time-bound group purchasing pools, invite participants, track collective progress toward a minimum order quantity, settle independent payments automatically, and manage order fulfilment cleanly.',
          },
          {
            id: 'functional',
            title: 'Functional requirements',
            content:
              '- **Buying pool creation**: Allow organisers to define item details, unit price, minimum and maximum quantity thresholds, closing deadline, and pickup instructions.\n- **Participant joining & share commitment**: Enable invited participants to select quantities, view transparent cost breakdowns (unit price + shared delivery), and commit via an independent payment pre-authorisation.\n- **Threshold state management**: Automatically transition pools across Draft, Open, Threshold Reached, Captured, Fulfilled, or Expired/Released states.\n- **Independent payment settlement**: Capture pre-authorised payments only when the pool meets its minimum order quantity before the deadline; release holds automatically if the pool expires unmet.\n- **Organiser operations & pickup tracking**: Provide a compact organiser view to check off participant pickups, broadcast schedule updates, and flag damaged or missing items for partial refunds.',
          },
          {
            id: 'constraints',
            title: 'Constraints',
            content:
              '- Organisers must never hold participant funds personally.\n- User-facing copy must avoid dense financial or escrow terminology; explain payment holds in plain everyday language.\n- Target stack: TypeScript, React, Next.js, PostgreSQL, and Stripe Connect.\n- Dispute resolution must follow a clear 48-hour post-pickup confirmation window before final payout release.',
          },
          {
            id: 'deliverables',
            title: 'Expected deliverables',
            content:
              '1. Core user journey map for Organisers, Participants, and Operations review.\n2. Relational data model covering users, pools, commitments, payment intents, and pickup confirmations.\n3. State transition rules for pool deadlines, cancellations, and partial refunds.\n4. Recommended MVP scope split into Phase 1 (launch) and Phase 2 (expansion).',
          },
        ],
        affectedSectionIds: ['objective', 'functional', 'constraints', 'deliverables'],
        intentPreservation: {
          status: 'preserved_with_clarifications',
          summary:
            'Original intent and Version 1 requirements remain intact, expanded with organiser pickup confirmation and post-delivery dispute safeguards.',
          originalObjective:
            'Build an app where people can buy things together and split the cost.',
          interpretedObjective:
            'Create a collaborative group purchasing platform with automated shared settlement and simple organiser fulfilment controls.',
          preservedRequirements: [
            'Collaborative bulk purchasing among multiple participants',
            'Fair, transparent cost splitting',
            'Independent participant payment pre-authorisation',
            'Organiser pickup confirmation and partial refund handling',
          ],
          materialDifferences: [
            'Added a 48-hour post-pickup confirmation window to handle damaged or missing items cleanly.',
          ],
        },
        terminology: [
          {
            id: 'term-group-purchasing',
            term: 'Group purchasing',
            definition:
              'A buying model where multiple people combine their individual orders into one larger purchase to unlock lower wholesale prices or shared shipping.',
            whyItMatters:
              'It names the exact commercial model you described, helping AI draw on established marketplace patterns.',
          },
          {
            id: 'term-pre-auth',
            term: 'Payment pre-authorisation',
            definition:
              'A temporary hold placed on a buyer’s card that reserves the funds without charging them until a condition—like reaching the group minimum—is met.',
            whyItMatters:
              'It removes the need for one organiser to pay up front or refund everyone if the group order does not fill.',
          },
          {
            id: 'term-settlement-window',
            term: 'Post-pickup settlement window',
            definition:
              'A brief grace period after goods are handed over during which buyers can report missing or damaged items before the supplier payout is finalised.',
            whyItMatters:
              'Protects participants and gives organisers a clear, structured rule for resolving discrepancies.',
          },
        ],
        assumptions: [
          {
            id: 'asm-pickup',
            statement: 'Initial orders will rely on local organiser pickup rather than individual home courier delivery.',
            rationale: 'Bulk neighbourhood orders typically ship to one drop-off location to keep freight costs low.',
            status: 'confirmed',
          },
          {
            id: 'asm-stripe-window',
            statement: 'Buying pools will stay open for 7 days or fewer to fit standard card pre-authorisation expiry windows.',
            rationale: 'Most payment processors expire uncaptured card holds after 7 days unless re-authorised.',
            status: 'unreviewed',
          },
          {
            id: 'asm-dispute-window',
            statement: 'A 48-hour window after pickup is sufficient for reporting damaged or missing goods.',
            rationale: 'Balances buyer protection with timely payout for perishable or wholesale suppliers.',
            status: 'unreviewed',
          },
        ],
        recommendations: [
          {
            id: 'rec-reputation',
            suggestion: 'Add lightweight organiser verification and pickup confirmation receipts.',
            whyItMatters: 'Builds participant confidence when joining a pool hosted by someone outside their immediate friend group.',
            included: true,
          },
          {
            id: 'rec-deadline-reminders',
            suggestion: 'Include automated 24-hour closing reminders when a pool is close to its threshold.',
            whyItMatters: 'Increases pool completion rates without requiring organisers to nudge participants manually.',
            included: false,
          },
        ],
        quality: {
          intentFidelity: {
            level: 'High',
            note: 'Preserves all Version 1 requirements while cleanly integrating organiser fulfilment.',
          },
          completeness: {
            level: 'High',
            note: 'Covers creation, commitment, settlement, fulfilment, and edge-case refunds.',
          },
          clarity: {
            level: 'High',
            note: 'Clear section boundaries make it easy to hand directly to product or engineering AI.',
          },
          actionability: {
            level: 'High',
            note: 'Provides concrete states, roles, and deliverable structure.',
          },
          domainRelevance: {
            level: 'High',
            note: 'Aligned with Stripe Connect marketplace mechanics and Qollab tone constraints.',
          },
        },
      },
    ],
  },
  {
    id: 'tr-retention-analysis',
    title: 'Month-Three Subscription Churn Analysis',
    status: 'Ready',
    originalRequest:
      'I have two years of subscription churn and customer support tickets in spreadsheets and want to understand why people leave around month three.',
    mode: 'quick',
    primaryDiscipline: 'Data Analysis',
    secondaryDisciplines: ['Customer Retention', 'Product Analytics'],
    createdAt: '2026-12-06T15:10:00Z',
    updatedAt: '2026-12-06T15:10:00Z',
    currentVersionNumber: 1,
    versions: [
      {
        versionNumber: 1,
        createdAt: '2026-12-06T15:10:00Z',
        changeSummary: 'Initial translation',
        destination: 'Claude',
        depth: 'detailed',
        interpretedObjective:
          'Establish a rigorous analytical workflow to join two years of subscription lifecycle records with customer support logs, isolate drivers of month-three attrition, and recommend verifiable retention actions.',
        sections: [
          {
            id: 'role',
            title: 'Role and expertise',
            content:
              'Act as a principal product data analyst specialising in SaaS cohort retention, survival analysis, and qualitative support-ticket categorisation.',
          },
          {
            id: 'objective',
            title: 'Primary objective',
            content:
              'Diagnose why subscribers disproportionately cancel near their third billing cycle by correlating billing tenure data with prior support interactions, onboarding friction, and plan attributes.',
          },
          {
            id: 'methodology',
            title: 'Recommended methodology',
            content:
              '1. **Data audit & joining**: Standardise customer IDs, timezone timestamps, and subscription states across both spreadsheets; flag missing values or duplicate renewals.\n2. **Cohort segmentation**: Group customers by sign-up month, acquisition channel, and plan tier to check whether month-three churn is universal or concentrated.\n3. **Pre-churn ticket taxonomy**: Classify support tickets created in days 1–85 into clear themes (billing confusion, missing features, reliability issues, onboarding friction) and measure relative churn lift for each theme.\n4. **Control comparison**: Compare month-three churned accounts against retained accounts from the same cohort to avoid attributing normal support volume to churn.',
          },
          {
            id: 'output',
            title: 'Output format',
            content:
              'Present findings in three layers:\n- **Executive summary**: Top three evidence-backed churn drivers in plain language.\n- **Analytical breakdown**: Cohort patterns, ticket themes with highest churn correlation, and statistical caveats.\n- **Actionable next steps**: Concrete product, onboarding, or support interventions ranked by expected impact and validation effort.',
          },
        ],
        intentPreservation: {
          status: 'preserved',
          summary:
            'Directly translates your spreadsheet investigation into a disciplined cohort and support-ticket correlation brief.',
          originalObjective:
            'Understand why subscribers cancel around month three using two years of churn and support spreadsheets.',
          interpretedObjective:
            'Run a structured cohort retention and support-theme analysis isolating verified drivers of month-three churn.',
          preservedRequirements: [
            'Uses existing two-year churn and support ticket spreadsheets',
            'Focuses specifically on the month-three drop-off window',
            'Produces clear causes rather than generic retention advice',
          ],
          materialDifferences: [],
        },
        terminology: [
          {
            id: 'term-cohort',
            term: 'Cohort segmentation',
            definition:
              'Grouping customers who started around the same time or on the same plan so you can compare their behaviour fairly over identical lifespans.',
            whyItMatters:
              'Prevents recent sign-ups or seasonal promotions from distorting your month-three churn findings.',
          },
          {
            id: 'term-churn-lift',
            term: 'Churn lift',
            definition:
              'How much more likely a customer is to cancel after experiencing a specific event—such as a billing ticket—compared to customers who did not.',
            whyItMatters:
              'Separates genuinely harmful issues from common questions that do not actually cause cancellations.',
          },
        ],
        assumptions: [
          {
            id: 'asm-join-key',
            statement: 'Both spreadsheets share a reliable customer identifier such as account ID or email address.',
            rationale: 'Joining subscription dates with support history requires a common key.',
            status: 'unreviewed',
          },
          {
            id: 'asm-monthly-billing',
            statement: 'Affected customers are on monthly billing rather than annual contracts.',
            rationale: 'Month-three cancellation spikes typically align with monthly renewal cycles or introductory discount expiry.',
            status: 'unreviewed',
          },
        ],
        recommendations: [
          {
            id: 'rec-pricing-promo',
            suggestion: 'Check whether a 3-month introductory discount or trial pricing ends right before the spike.',
            whyItMatters: 'Price step-ups frequently explain sudden month-three churn independently of product quality.',
            included: false,
          },
        ],
        quality: {
          intentFidelity: {
            level: 'High',
            note: 'Directly honours the two-spreadsheet scope and month-three focus.',
          },
          completeness: {
            level: 'Strong',
            note: 'Includes data hygiene, control comparison, and structured output layers.',
          },
          clarity: {
            level: 'High',
            note: 'Readable by both business leads and technical analysts.',
          },
          actionability: {
            level: 'Strong',
            note: 'Ready to accompany uploaded CSV exports in Claude.',
          },
          domainRelevance: {
            level: 'High',
            note: 'Applies proper retention methodology without unnecessary statistical jargon.',
          },
        },
      },
    ],
  },
  {
    id: 'tr-brand-identity-clinic',
    title: 'Endurance Physiotherapy Brand Direction',
    status: 'Adapted',
    originalRequest:
      'We are starting a calm, private-practice physiotherapy clinic for runners and cyclists and need a creative brief for the visual identity and website.',
    mode: 'deep',
    primaryDiscipline: 'Brand Design',
    secondaryDisciplines: ['Creative Direction', 'Web Strategy'],
    projectId: 'proj-verve-clinic',
    projectName: 'Stride & Spine Clinic',
    projectFieldsUsed: ['description', 'targetAudience', 'importantDecisions', 'constraints'],
    createdAt: '2026-12-02T14:05:00Z',
    updatedAt: '2026-12-03T11:30:00Z',
    currentVersionNumber: 1,
    versions: [
      {
        versionNumber: 1,
        createdAt: '2026-12-03T11:30:00Z',
        changeSummary: 'Initial translation',
        destination: 'ChatGPT',
        depth: 'standard',
        interpretedObjective:
          'Develop an editorial brand identity and website creative brief for Stride & Spine Clinic that balances clinical authority with calm, understated athletic poise.',
        sections: [
          {
            id: 'role',
            title: 'Role and expertise',
            content:
              'Act as a brand strategist and creative director with experience shaping independent healthcare, wellness, and specialist sports practices.',
          },
          {
            id: 'context',
            title: 'Background and context',
            content:
              'Stride & Spine Clinic serves dedicated amateur runners, triathletes, and club cyclists aged 28–55 recovering from overuse injuries. Most competitors rely on sterile hospital imagery or aggressive neon fitness clichés. The clinic wants an editorial, reassuring, deeply competent presence.',
          },
          {
            id: 'objective',
            title: 'Primary objective',
            content:
              'Create a comprehensive creative brief defining the brand positioning, verbal tone, visual direction, and core website information architecture.',
          },
          {
            id: 'constraints',
            title: 'Constraints',
            content:
              '- Comply with UK healthcare advertising standards: never promise guaranteed recovery timelines or miracle outcomes.\n- Avoid loud gym aesthetics, stock photos of smiling models in bright studios, or overly technical anatomy diagrams on the homepage.',
          },
          {
            id: 'deliverables',
            title: 'Expected deliverables',
            content:
              '1. Brand positioning statement and three guiding personality attributes.\n2. Visual direction covering colour palette, typographic character, and photography principles.\n3. Tone-of-voice guidelines with two concrete copy rewrites (generic clinic copy vs. Stride & Spine voice).\n4. Recommended five-page website sitemap with primary visitor goal per page.',
          },
        ],
        intentPreservation: {
          status: 'preserved',
          summary:
            'Captures your calm, private-practice ambition and integrates your explicit Stride & Spine Clinic constraints.',
          originalObjective:
            'Produce a creative brief for the visual identity and website of a calm physiotherapy clinic for runners and cyclists.',
          interpretedObjective:
            'Create an editorial brand identity and website brief anchored in clinical trust and calm endurance focus.',
          preservedRequirements: [
            'Targeted at runners and cyclists',
            'Calm, private-practice atmosphere',
            'Covers both visual identity and website direction',
            'Adheres to UK healthcare clarity standards',
          ],
          materialDifferences: [],
        },
        terminology: [
          {
            id: 'term-ia',
            term: 'Information architecture',
            definition:
              'The deliberate organisation of pages, navigation, and content so visitors can find answers and book appointments without confusion.',
            whyItMatters:
              'Ensures the website brief guides layout and booking clarity, not just visual colours.',
          },
        ],
        assumptions: [
          {
            id: 'asm-local-seo',
            statement: 'Clients will primarily discover the clinic through local search and running club referrals.',
            rationale: 'Independent physiotherapy practices draw from a geographic catchment area.',
            status: 'confirmed',
          },
        ],
        recommendations: [
          {
            id: 'rec-clinician-bios',
            suggestion: 'Feature transparent clinician credentials and running/cycling backgrounds prominently.',
            whyItMatters: 'Endurance athletes trust practitioners who visibly understand training loads.',
            included: false,
          },
        ],
        quality: {
          intentFidelity: { level: 'High', note: 'Faithfully preserves tone and audience.' },
          completeness: { level: 'Strong', note: 'Covers strategy, visual rules, voice, and sitemap.' },
          clarity: { level: 'High', note: 'Clear, accessible creative brief format.' },
          actionability: { level: 'Strong', note: 'Ready to generate studio-grade brand direction.' },
          domainRelevance: { level: 'High', note: 'Respects clinical communication standards.' },
        },
      },
    ],
  },
];
