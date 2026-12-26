export type DestinationId =
  | 'ChatGPT'
  | 'Claude'
  | 'Gemini'
  | 'Cursor'
  | 'Lovable'
  | 'Bolt'
  | 'Replit'
  | 'v0';

export type ExperienceMode = 'quick' | 'deep';

export interface PhraseMapping {
  raw: string;
  translated: string;
  category: 'domain' | 'requirement' | 'constraint';
}

export interface HeroTransformation {
  id: string;
  label: string;
  discipline: string;
  originalThought: string;
  translation: string;
  mappings: PhraseMapping[];
  destination: DestinationId;
  studioPresetId: string;
}

export interface CommunicationGap {
  id: string;
  domain: string;
  whatPeopleType: string;
  whatGetsLost: string[];
  resultingOutput: string;
  incantReframe: string;
}

export interface ProcessStage {
  number: string;
  name: string;
  summary: string;
  detail: string;
  traceLabel: string;
  traceContent: string[];
}

export interface DisciplineItem {
  id: string;
  name: string;
  index: string;
  ordinaryThought: string;
  incantTranslation: string;
  detectedContext: string;
  studioPresetId: string;
}

export interface DestinationProfile {
  id: DestinationId;
  category: string;
  focus: string;
  adaptationNote: string;
  sampleOutput: string;
}

export interface TerminologyEntry {
  term: string;
  fromPhrase: string;
  definition: string;
}

export interface StudioTranslation {
  id: string;
  title: string;
  originalRequest: string;
  detectedDiscipline: string;
  secondaryContext: string;
  interpretedObjective: string;
  quickInstruction: string;
  deepInstruction: string;
  requirements: string[];
  constraints: string[];
  assumptions: string[];
  terminology: TerminologyEntry[];
  recommendedDestination: DestinationId;
}

export const HERO_TRANSFORMATIONS: HeroTransformation[] = [
  {
    id: 'group-buying',
    label: 'Product concept',
    discipline: 'Software Development · Consumer Commerce',
    originalThought:
      'I want to build an app where people can buy things together.',
    translation:
      'A collaborative group purchasing platform with shared order management, participant contributions, payment allocation and transparent order tracking.',
    mappings: [
      {
        raw: 'an app',
        translated: 'collaborative group purchasing platform',
        category: 'domain',
      },
      {
        raw: 'people can buy things together',
        translated: 'shared order management & participant contributions',
        category: 'requirement',
      },
      {
        raw: 'implicit fairness',
        translated: 'payment allocation & transparent order tracking',
        category: 'constraint',
      },
    ],
    destination: 'Lovable',
    studioPresetId: 'group-purchasing',
  },
  {
    id: 'pricing-reset',
    label: 'Business strategy',
    discipline: 'Business Strategy · Commercial Pricing',
    originalThought:
      'Help me figure out if we should charge more without losing our smaller customers.',
    translation:
      'A tiered pricing restructuring analysis evaluating value-metric segmentation, price-elasticity thresholds, legacy-plan grandfathering and churn-mitigation messaging for SMB cohorts.',
    mappings: [
      {
        raw: 'charge more',
        translated: 'tiered pricing restructuring & value-metric segmentation',
        category: 'domain',
      },
      {
        raw: 'without losing smaller customers',
        translated: 'legacy-plan grandfathering & SMB churn mitigation',
        category: 'constraint',
      },
      {
        raw: 'figure out if we should',
        translated: 'price-elasticity sensitivity modelling',
        category: 'requirement',
      },
    ],
    destination: 'Claude',
    studioPresetId: 'pricing-strategy',
  },
  {
    id: 'editorial-rebrand',
    label: 'Creative direction',
    discipline: 'Design · Brand & Editorial Systems',
    originalThought:
      'Make our packaging feel calmer and more expensive, not loud like other coffee brands.',
    translation:
      'A restrained tactile packaging architecture anchored in uncoated natural paper stocks, high-contrast serif typography, generous negative space and muted earth tones that signal craft provenance over retail novelty.',
    mappings: [
      {
        raw: 'calmer and more expensive',
        translated: 'restrained tactile architecture & generous negative space',
        category: 'domain',
      },
      {
        raw: 'not loud like other brands',
        translated: 'anti-novelty visual differentiation & muted palette',
        category: 'constraint',
      },
      {
        raw: 'coffee packaging',
        translated: 'uncoated stocks signalling craft provenance',
        category: 'requirement',
      },
    ],
    destination: 'ChatGPT',
    studioPresetId: 'brand-packaging',
  },
  {
    id: 'instagram-marketing',
    label: 'Marketing',
    discipline: 'Marketing · Social Growth & Content',
    originalThought: 'Help me promote my hair business on Instagram.',
    translation:
      'An organic Instagram growth strategy structured around distinct content pillars, short-form Reel hook retention, clear profile positioning and a low-friction DM-to-booking conversion funnel.',
    mappings: [
      {
        raw: 'promote my hair business',
        translated: 'content pillars & organic conversion funnel',
        category: 'domain',
      },
      {
        raw: 'on Instagram',
        translated: 'short-form Reel hook retention & profile positioning',
        category: 'requirement',
      },
      {
        raw: 'no paid budget mentioned',
        translated: 'organic-first tactics before paid amplification',
        category: 'constraint',
      },
    ],
    destination: 'ChatGPT',
    studioPresetId: 'instagram-hair-marketing',
  },
  {
    id: 'nigeria-food-prices',
    label: 'Research',
    discipline: 'Research · Economic & Market Analysis',
    originalThought:
      'I want to understand why food prices keep increasing in Nigeria.',
    translation:
      'A structured economic breakdown separating cost-push inflation, FX pass-through on imported inputs, transport and insecurity disruptions, and post-harvest logistics losses driving sustained food price growth in Nigeria.',
    mappings: [
      {
        raw: 'why food prices keep increasing',
        translated: 'cost-push inflation & FX pass-through drivers',
        category: 'domain',
      },
      {
        raw: 'in Nigeria',
        translated: 'country-specific transport, fuel & harvest constraints',
        category: 'requirement',
      },
      {
        raw: 'understand clearly',
        translated: 'evidence-grounded structure over generic summaries',
        category: 'constraint',
      },
    ],
    destination: 'Claude',
    studioPresetId: 'nigeria-food-prices',
  },
];

export const COMMUNICATION_GAPS: CommunicationGap[] = [
  {
    id: 'business',
    domain: 'Business',
    whatPeopleType: '“Write a go-to-market plan for our new B2B product.”',
    whatGetsLost: [
      'Target buyer persona & deal size',
      'Sales motion (PLG vs. outbound enterprise)',
      'Budget ceiling & 90-day validation milestones',
    ],
    resultingOutput:
      'Generic 12-point textbook checklist that could apply to any company on earth.',
    incantReframe:
      'Structures ICP definition, channel sequencing, messaging hierarchy, conversion hypotheses and measurable 90-day launch criteria.',
  },
  {
    id: 'software',
    domain: 'Software Development',
    whatPeopleType: '“Build a booking page that works smoothly on mobile.”',
    whatGetsLost: [
      'Timezone & double-booking conflict rules',
      'Cancellation window & deposit policy',
      'Accessibility, state persistence & edge cases',
    ],
    resultingOutput:
      'A brittle static calendar form that breaks as soon as two users pick the same slot.',
    incantReframe:
      'Specifies concurrency locking, IANA timezone normalization, responsive touch-target geometry, confirmation states and error recovery.',
  },
  {
    id: 'creative',
    domain: 'Creative Work',
    whatPeopleType: '“Write launch copy that sounds smart and fresh.”',
    whatGetsLost: [
      'Audience sophistication & prior beliefs',
      'Rhetorical posture & banned clichés',
      'Format cadence across headline, subhead and CTA',
    ],
    resultingOutput:
      'Hyperbolic marketing prose full of hollow superlatives and interchangeable phrases.',
    incantReframe:
      'Establishes editorial register, lexical exclusions, rhythm constraints, evidence anchors and concrete reader outcomes.',
  },
  {
    id: 'problem-solving',
    domain: 'Professional Problem-Solving',
    whatPeopleType: '“Analyse why our team keeps missing project deadlines.”',
    whatGetsLost: [
      'Distinction between scoping errors and capacity bottlenecks',
      'Decision rights & review handoff latency',
      'Actionable diagnostic framework vs. surface advice',
    ],
    resultingOutput:
      'Surface-level productivity tips about holding shorter meetings and using better checklists.',
    incantReframe:
      'Frames root-cause operational diagnosis across estimation variance, dependency queues, approval friction and accountability loops.',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: '01',
    name: 'Express',
    summary: 'Describe your idea naturally.',
    detail:
      'Write the way you actually think — rough commercial goals, everyday phrasing, half-formed constraints. No prompt formulas or specialist vocabulary required.',
    traceLabel: 'Raw human expression',
    traceContent: [
      '“Help me figure out if we should raise prices without losing our smaller customers.”',
      'Tone: Exploratory · Specificity: Broad · Unstated: Value metric, retention guardrails, transition policy',
    ],
  },
  {
    number: '02',
    name: 'Interpret',
    summary:
      'Identify intent, discipline, context, requirements and constraints.',
    detail:
      'INCANT reads beneath surface phrasing to surface the commercial domain, customer cohorts, operational boundaries and exact professional terminology.',
    traceLabel: 'Structured interpretation',
    traceContent: [
      'Discipline: Business Strategy · Commercial Pricing & SaaS Retention',
      'Core dimensions: Usage-based cohort segmentation, value-metric realignment, elasticity bounds',
      'Constraints: Protect SMB net dollar retention; avoid punitive paywalling of daily workflows',
    ],
  },
  {
    number: '03',
    name: 'Translate',
    summary:
      'Generate structured, professional, AI-ready instructions that preserve the original intent.',
    detail:
      'Produce a clear, disciplined specification preserving your commercial aim while giving AI every structural cue it needs to execute well on the first pass.',
    traceLabel: 'AI-ready instruction',
    traceContent: [
      'Develop a tiered pricing restructuring analysis covering value-metric segmentation, price-elasticity bounds, 12-month SMB legacy grandfathering options and transparent churn-mitigation messaging.',
    ],
  },
];

export const DISCIPLINES: DisciplineItem[] = [
  {
    id: 'software-development',
    index: '01',
    name: 'Software Development',
    ordinaryThought:
      'I want to build an app where people can buy things together.',
    incantTranslation:
      'A collaborative group purchasing platform with shared order management, participant contributions, payment allocation and transparent order tracking.',
    detectedContext: 'Product Architecture · Transactional State & UX',
    studioPresetId: 'group-purchasing',
  },
  {
    id: 'business-strategy',
    index: '02',
    name: 'Business Strategy',
    ordinaryThought:
      'Help me figure out if we should raise prices without losing our smaller customers.',
    incantTranslation:
      'A segmented pricing transition model covering value-metric realignment, SMB grandfathering rules, elasticity sensitivity bounds and retention communication.',
    detectedContext: 'Commercial Strategy · Retention & Unit Economics',
    studioPresetId: 'pricing-strategy',
  },
  {
    id: 'marketing',
    index: '03',
    name: 'Marketing',
    ordinaryThought:
      'We need people to actually care about our quarterly report instead of ignoring the email.',
    incantTranslation:
      'An insight-led editorial distribution campaign translating proprietary quarterly findings into sharp executive hooks, segmented narrative briefs and measurable reader engagement triggers.',
    detectedContext: 'Editorial Growth · Audience Positioning',
    studioPresetId: 'editorial-campaign',
  },
  {
    id: 'design',
    index: '04',
    name: 'Design',
    ordinaryThought:
      'Make our packaging feel calmer and more expensive, not loud like other coffee brands.',
    incantTranslation:
      'A restrained tactile packaging system utilizing uncoated substrates, disciplined serif hierarchy, calibrated negative space and muted earth tones that communicate provenance.',
    detectedContext: 'Brand Systems · Packaging & Art Direction',
    studioPresetId: 'brand-packaging',
  },
  {
    id: 'finance',
    index: '05',
    name: 'Finance',
    ordinaryThought:
      'Check if we have enough cash to hire three engineers before our next funding round.',
    incantTranslation:
      'A 18-month cash-runway sensitivity forecast incorporating fully burdened engineering payroll, onboarding ramp lag, base/downside revenue variance and minimum liquidity buffers.',
    detectedContext: 'FP&A · Runway & Headcount Modelling',
    studioPresetId: 'runway-model',
  },
  {
    id: 'research',
    index: '06',
    name: 'Research',
    ordinaryThought:
      'Compare how different European cities actually reduced downtown car traffic.',
    incantTranslation:
      'A comparative urban policy synthesis evaluating congestion pricing, low-emission zones and modal-shift interventions across European municipalities using peer-reviewed outcome metrics.',
    detectedContext: 'Policy Synthesis · Comparative Methodology',
    studioPresetId: 'urban-research',
  },
  {
    id: 'education',
    index: '07',
    name: 'Education',
    ordinaryThought:
      'Explain compound interest to teenagers in a way that actually sticks.',
    incantTranslation:
      'A scaffolded secondary-level financial literacy lesson pairing visual doubling-time heuristics, relatable 10-year comparison scenarios and formative misconception checks.',
    detectedContext: 'Instructional Design · Adolescent Pedagogy',
    studioPresetId: 'curriculum-design',
  },
  {
    id: 'engineering',
    index: '08',
    name: 'Engineering',
    ordinaryThought:
      'Our battery enclosure gets too hot when fast charging in summer.',
    incantTranslation:
      'A thermal management failure-mode review evaluating conductive heat paths, ambient 45°C derating curves, enclosure airflow impedance and material thermal conductivity trade-offs.',
    detectedContext: 'Hardware & Thermal Engineering · FMEA',
    studioPresetId: 'thermal-review',
  },
  {
    id: 'creative-work',
    index: '09',
    name: 'Creative Work',
    ordinaryThought:
      'Write a short film opening where two siblings haven’t spoken in years without spelling it out.',
    incantTranslation:
      'A three-minute dramatic cold open driven by subtextual blocking, domestic micro-actions and asymmetrical dialogue pacing that conveys estrangement without explicit exposition.',
    detectedContext: 'Screenwriting · Subtext & Visual Economy',
    studioPresetId: 'screenplay-open',
  },
  {
    id: 'data-analysis',
    index: '10',
    name: 'Data Analysis',
    ordinaryThought:
      'Find out why repeat orders dropped last month even though traffic went up.',
    incantTranslation:
      'A cohort retention and funnel decomposition analysis isolating acquisition-mix shifts, post-purchase fulfillment latency and SKU stockout effects on 30-day repeat purchase rates.',
    detectedContext: 'Product Analytics · Cohort Decomposition',
    studioPresetId: 'retention-analysis',
  },
];

export const DESTINATIONS: DestinationProfile[] = [
  {
    id: 'ChatGPT',
    category: 'Conversational & Broad Reasoning',
    focus: 'Clear role framing, material direction and explicit anti-cliché boundaries.',
    adaptationNote:
      'Structures creative intent into an executive packaging brief with verifiable deliverables.',
    sampleOutput: `Role: Packaging Creative Director.
Objective: Develop a restrained, tactile packaging direction for a specialty coffee roaster that signals calm provenance over loud retail novelty.
Specify: Uncoated natural paper stock, high-contrast serif origin hierarchy, muted earth SKU coding and shelf legibility at 2 meters.`,
  },
  {
    id: 'Claude',
    category: 'Nuanced Synthesis & Architectural Writing',
    focus: 'XML-delimited aesthetic constraints and tactile materiality priorities.',
    adaptationNote:
      'Separates aesthetic intent, print specifications and visual exclusions cleanly.',
    sampleOutput: `<intent>
Art-direct a quiet editorial coffee packaging system anchored in uncoated cotton stock, disciplined serif typography and generous negative space.
</intent>
<constraints>
Avoid bright retail novelty, glossy laminates and ornamental clutter. Preserve mono-material recyclability and clean overprint space for harvest dates.
</constraints>`,
  },
  {
    id: 'Gemini',
    category: 'Multimodal Analysis & Structured Synthesis',
    focus: 'Structured print, substrate and typographic trade-off comparison.',
    adaptationNote:
      'Organizes packaging decisions into scannable material, typography and SKU dimensions.',
    sampleOutput: `Task: Produce a specialty coffee packaging architecture brief.
1. Substrate & Finish: Uncoated cotton or kraft pouch with blind-debossed mark.
2. Typography: Serif origin headline paired with monospace altitude, varietal and roast-date ledger.
3. SKU System: Subtle mineral tonal shifts across an 80% warm neutral canvas.`,
  },
  {
    id: 'Cursor',
    category: 'Codebase-Aware Software Engineering',
    focus: 'Tokenized design system schema for digital storefront & print-label parity.',
    adaptationNote:
      'Translates tactile packaging language into structured design tokens and label templates.',
    sampleOutput: `Define a reusable coffee-packaging label token schema and SVG print template.
Tokens: { substrate: '#F3F0E8', ink: '#171817', originFont: 'serif', metaFont: 'mono', marginRatio: 0.18 }
Invariants: Enforce 2m retail legibility scale and variable roast-date overprint slot without shifting label grid.`,
  },
  {
    id: 'Lovable',
    category: 'Full-Stack Application Generation',
    focus: 'Interactive packaging configurator & brand showcase experience.',
    adaptationNote:
      'Maps editorial packaging restraint into concrete views, material previews and states.',
    sampleOutput: `Build an editorial specialty coffee packaging lookbook and SKU label previewer.
Views: Front-panel specimen with live origin/process metadata, uncoated vs. recycled kraft finish switcher, and side-by-side shelf-distance contrast preview.`,
  },
  {
    id: 'Bolt',
    category: 'Rapid Full-Stack Prototyping',
    focus: 'Self-contained label generator with realistic single-origin seed data.',
    adaptationNote:
      'Prioritizes immediate visual validation across multiple coffee origins and roast profiles.',
    sampleOutput: `Prototype an interactive minimalist coffee bag label studio with 3 pre-loaded single-origin coffees.
Allow toggling uncoated paper tones, adjusting serif headline scale and previewing a restrained blind-deboss emblem across muted botanical SKU bands.`,
  },
  {
    id: 'Replit',
    category: 'End-to-End Deployed Workspace',
    focus: 'Print-ready label metadata pipeline and studio approval workflow.',
    adaptationNote:
      'Structures harvest metadata inputs and consistent print-layout export contracts.',
    sampleOutput: `Build a small-batch coffee packaging specification workspace.
Schema: OriginLot { name, region, altitudeMeters, process, roastDate, tonalAccent }
Output: Deterministic front-label composition enforcing 80% neutral canvas, monospace harvest metadata and recyclable pouch compliance checklist.`,
  },
  {
    id: 'v0',
    category: 'Component & Interface Architecture',
    focus: 'Precision label grid and tactile product-card composition.',
    adaptationNote:
      'Focuses on typographic balance, negative-space proportion and quiet surface contrast.',
    sampleOutput: `Design a restrained Coffee Origin Packaging Label component.
Hierarchy: Top blind-debossed monogram, generous vertical whitespace, high-contrast serif origin title, hairline divider, and a tabular monospace harvest ledger (Altitude · Varietal · Process · Roast Date) anchored to the lower baseline.`,
  },
];

export const STUDIO_PRESETS: StudioTranslation[] = [
  {
    id: 'group-purchasing',
    title: 'Collaborative group purchasing app',
    originalRequest:
      'I want to build an app where people can buy things together.',
    detectedDiscipline: 'Software Development',
    secondaryContext: 'Consumer Commerce · Shared Ledger UX',
    interpretedObjective:
      'Enable small groups to coordinate a single shared purchase without manual spreadsheet tracking, awkward payment chasing, or opaque order updates.',
    quickInstruction:
      'Design a collaborative group purchasing platform with shared order management, participant contributions, automated payment allocation and transparent order tracking.',
    deepInstruction: `Design and specify a collaborative group purchasing platform enabling a host and invited participants to combine individual items into a single coordinated order.

Core Workflow:
1. Shared Order Creation — Host initializes an order with vendor context, shared shipping/tax rules and a participation cutoff timestamp.
2. Participant Contributions — Members join via link, add itemized selections and immediately see their estimated share update in real time.
3. Payment Allocation — Calculate exact per-participant totals using proportional fee distribution with deterministic cent-rounding so total collected equals vendor invoice exactly.
4. Transparent Order Tracking — Surface auditable payment states (Pledged, Paid, Settled) and unified fulfillment milestones to every participant.

Edge Cases to Handle:
- Minimum order threshold not met prior to cutoff (automatic graceful cancellation).
- Host item substitution or partial vendor refund allocation.`,
    requirements: [
      'Shared order workspace with real-time participant item list',
      'Automated per-participant cost and shared-fee allocation',
      'Clear role distinction between Order Host and Contributors',
      'Unified milestone timeline from open pledge to delivery',
    ],
    constraints: [
      'Zero rounding discrepancies across split totals (exact cent parity)',
      'Frictionless participant join flow without mandatory lengthy onboarding',
      'Explicit cutoff lock preventing post-settlement cart edits',
    ],
    assumptions: [
      'Groups typically range from 3 to 20 participants per order',
      'One organizer places the consolidated merchant checkout after settlement',
      'Currency is uniform within a single shared order',
    ],
    terminology: [
      {
        term: 'Group purchasing platform',
        fromPhrase: 'app where people buy things together',
        definition:
          'Multi-buyer commerce workflow pooling individual demand into a single transaction.',
      },
      {
        term: 'Payment allocation',
        fromPhrase: 'splitting the cost fairly',
        definition:
          'Itemized calculation distributing base goods plus proportional tax and shipping.',
      },
      {
        term: 'Order settlement lock',
        fromPhrase: 'finishing the order',
        definition:
          'Immutable cutoff state preventing further edits while funds reconcile.',
      },
      {
        term: 'Transparent order tracking',
        fromPhrase: 'everyone knows what is happening',
        definition:
          'Shared visibility into contribution status, payment clearance and delivery stages.',
      },
    ],
    recommendedDestination: 'Lovable',
  },
  {
    id: 'pricing-strategy',
    title: 'SMB-safe pricing restructuring',
    originalRequest:
      'Help me figure out if we should raise prices without losing our smaller customers.',
    detectedDiscipline: 'Business Strategy',
    secondaryContext: 'Commercial Pricing · SaaS Retention',
    interpretedObjective:
      'Evaluate upward price repositioning to capture enterprise value while protecting retention and goodwill among price-sensitive small-business accounts.',
    quickInstruction:
      'Develop a tiered pricing restructuring analysis covering value-metric segmentation, price-elasticity bounds, SMB grandfathering options and churn-mitigation messaging.',
    deepInstruction: `Conduct a structured commercial pricing restructuring evaluation to increase average revenue per account (ARPA) without triggering unacceptable churn in smaller customer segments.

Analytical Scope:
1. Cohort Segmentation — Separate accounts by usage intensity, feature adoption depth and historical willingness-to-pay rather than company headcount alone.
2. Value-Metric Alignment — Identify a scaling metric that grows naturally with customer value so entry-tier pricing stays accessible while high-usage accounts expand.
3. Transition Policy — Compare 12-month legacy grandfathering, early-renewal lock-ins and feature-gated new tiers.
4. Communication Playbook — Draft transparent advance-notice messaging emphasizing concrete value delivered and clear upgrade pathways.

Deliverable: Executive decision matrix comparing Revenue Upside, Expected Churn Impact and Operational Complexity across three pricing scenarios.`,
    requirements: [
      'Segment-level price elasticity and churn tolerance bounds',
      'Value-metric recommendation separating entry and growth tiers',
      'Legacy customer grandfathering and notice-period mechanics',
      'Customer-facing announcement framework avoiding defensive framing',
    ],
    constraints: [
      'Protect net dollar retention above baseline across SMB cohort',
      'Avoid punitive paywalling of core workflows existing users rely on daily',
      'Implementable within existing billing infrastructure in one quarter',
    ],
    assumptions: [
      'Current pricing has remained unchanged for at least 12–18 months',
      'Usage data exists to distinguish casual small accounts from power teams',
      'Annual contracts can serve as a voluntary price-lock bridge',
    ],
    terminology: [
      {
        term: 'Value-metric segmentation',
        fromPhrase: 'charging fair amounts for small vs big users',
        definition:
          'Anchoring price tiers to the unit of value customers actually consume.',
      },
      {
        term: 'Legacy grandfathering',
        fromPhrase: 'not losing smaller customers',
        definition:
          'Preserving existing pricing temporarily or permanently for current subscribers.',
      },
      {
        term: 'Price-elasticity threshold',
        fromPhrase: 'how much we can raise prices',
        definition:
          'The point where marginal churn revenue losses outweigh price increase gains.',
      },
    ],
    recommendedDestination: 'Claude',
  },
  {
    id: 'brand-packaging',
    title: 'Quiet editorial coffee packaging',
    originalRequest:
      'Make our packaging feel calmer and more expensive, not loud like other coffee brands.',
    detectedDiscipline: 'Design',
    secondaryContext: 'Brand Identity · Tactile Packaging',
    interpretedObjective:
      'Art-direct a specialty coffee packaging system that commands premium shelf authority through typographic restraint and tactile materiality rather than visual noise.',
    quickInstruction:
      'Create a restrained tactile packaging design brief anchored in uncoated natural paper stocks, high-contrast serif typography, generous negative space and muted earth tones communicating craft provenance.',
    deepInstruction: `Develop a comprehensive creative and structural packaging direction for a specialty coffee roaster positioning around calm editorial authority and material craft.

Visual & Material System:
1. Substrate & Print Finish — Specify tactile uncoated cotton or recycled kraft stock, blind debossed brand emblem and restrained matte foil or single-ink pigment accents.
2. Typographic Hierarchy — Establish an architectural label grid pairing an editorial serif origin title with monospace harvest metadata (altitude, varietal, process, roast date).
3. Color Restraint — Maintain an 80% warm neutral canvas with muted botanical or mineral color coding strictly to distinguish roast profiles.
4. Shelf Differentiation — Rely on calm negative space and disciplined alignment to stand apart from saturated specialty-coffee graphics.

Deliverable: Creative direction brief including front-panel wireframe hierarchy, material specification notes and explicit anti-cliché guardrails.`,
    requirements: [
      'Front-panel information hierarchy balancing origin story and brew clarity',
      'Material, ink and tactile finish recommendations',
      'Modular color-coding rule for SKU expansion across single origins',
      'Clear typographic and visual exclusions preventing retail clutter',
    ],
    constraints: [
      'Must remain legible from 2 meters on retail shelving',
      'Accommodate variable harvest/roast dates via clean stamp or overprint label',
      'Recyclable or compostable mono-material pouch compatibility',
    ],
    assumptions: [
      'Sold across both boutique specialty cafes and direct-to-consumer subscriptions',
      'Unit print runs start at mid-volume digital or flexo production',
      'Brand tone prioritizes provenance and calm ritual over novelty',
    ],
    terminology: [
      {
        term: 'Uncoated tactile substrate',
        fromPhrase: 'feel more expensive',
        definition:
          'Textured, non-glossy paper stock communicating material authenticity by touch.',
      },
      {
        term: 'Blind debossing',
        fromPhrase: 'subtle craft detail',
        definition:
          'Recessed impression pressed into stock without ink for quiet physical depth.',
      },
      {
        term: 'SKU differentiation system',
        fromPhrase: 'different coffees without looking loud',
        definition:
          'Disciplined layout rule separating products via subtle tonal shifts.',
      },
    ],
    recommendedDestination: 'ChatGPT',
  },
  {
    id: 'retention-analysis',
    title: 'Repeat-order drop diagnosis',
    originalRequest:
      'Find out why repeat orders dropped last month even though traffic went up.',
    detectedDiscipline: 'Data Analysis',
    secondaryContext: 'E-Commerce Analytics · Cohort Retention',
    interpretedObjective:
      'Isolate whether the recent repeat-order decline reflects acquisition-channel dilution, operational fulfillment friction, or product-assortment availability.',
    quickInstruction:
      'Design a cohort retention and funnel decomposition analysis isolating acquisition-mix shifts, fulfillment latency and SKU stockout impacts on 30-day repeat purchase rates.',
    deepInstruction: `Construct a diagnostic data analysis plan to explain a divergence between rising top-of-funnel traffic and declining monthly repeat order rates.

Diagnostic Decomposition:
1. Cohort Mix Normalization — Disaggregate repeat rate by acquisition channel and first-order discount depth to test whether traffic growth diluted buyer intent.
2. Post-Purchase Experience Audit — Correlate 30-day reorder probability against delivery delay quantiles, damaged-item tickets and support response time.
3. Assortment & Replenishment Check — Measure stockout rates on top replenishment SKUs during the typical 21–35 day reorder window.
4. Output Structure — Define exact SQL/notebook metrics, confounding variables to control for, and a prioritized hypothesis ranking.`,
    requirements: [
      'Channel-adjusted vs. blended repeat purchase rate comparison',
      'Fulfillment latency and customer-support correlation checks',
      'Top-SKU stockout exposure during active reorder windows',
      'Ranked root-cause table separating signal from seasonal noise',
    ],
    constraints: [
      'Avoid attributing causation to blended averages without cohort control',
      'Account for calendar-day differences and promotional timing shifts',
      'Present findings in decision-ready executive summary format',
    ],
    assumptions: [
      'Order-level transaction logs include customer ID, channel attribution and delivery timestamps',
      'Typical product replenishment cycle falls between 20 and 45 days',
      'Traffic increase originated from a recent campaign or organic spike',
    ],
    terminology: [
      {
        term: 'Acquisition-mix dilution',
        fromPhrase: 'traffic went up but fewer came back',
        definition:
          'Influx of lower-intent visitors lowering aggregate repeat averages.',
      },
      {
        term: 'Cohort decomposition',
        fromPhrase: 'separating what actually changed',
        definition:
          'Grouping buyers by join window and attributes to isolate behavioral shifts.',
      },
      {
        term: 'Replenishment window',
        fromPhrase: 'when customers normally buy again',
        definition:
          'Expected elapsed interval between first purchase and repeat order.',
      },
    ],
    recommendedDestination: 'Gemini',
  },
  {
    id: 'instagram-hair-marketing',
    title: 'Instagram growth plan for hair business',
    originalRequest: 'Help me promote my hair business on Instagram.',
    detectedDiscipline: 'Marketing',
    secondaryContext: 'Social Growth · Organic Content Funnel',
    interpretedObjective:
      'Build a practical, repeatable Instagram promotion plan that turns views into genuine customer inquiries and bookings without relying on unconfirmed ad spend.',
    quickInstruction:
      'Create a concise, organic Instagram promotion plan for a hair business covering profile optimization, three weekly content pillars, short-form Reel hook ideas and a simple DM-to-order call to action.',
    deepInstruction: `Develop a practical organic Instagram growth and conversion plan tailored for a hair business.

Core Strategy:
1. Profile Positioning — Clarify the niche, location/delivery coverage, proof highlights and a single clear booking or ordering CTA in the bio.
2. Content Pillars — Rotate between educational care tips, transformation/result showcases and trust-building social proof so posts serve both discovery and conversion.
3. Short-Form Reel Structure — Lead with a strong visual or problem-statement hook in the first 2 seconds to improve watch-time retention and reach.
4. Conversion Funnel — Pair Stories and pinned posts with low-friction DM prompts that turn engaged viewers into inquiries without pushy sales language.

Execution Rhythm:
- Propose a realistic weekly posting schedule manageable for a small team or solo owner.
- Separate immediate organic tactics from optional paid promotion tests.`,
    requirements: [
      'Promote a hair business specifically on Instagram',
      'Provide practical content ideas and a clear posting cadence',
      'Include simple ways to convert viewers into inquiries or sales',
    ],
    constraints: [
      'Keep tactics organic-first since ad budget is unconfirmed',
      'Maintain a realistic workload for a small business',
    ],
    assumptions: [
      'Primary offer (salon services vs. wigs/extensions vs. hair-care products) is still open',
      'Starting without paid advertising spend until organic posts validate demand',
    ],
    terminology: [
      {
        term: 'Content pillars',
        fromPhrase: 'what to post about',
        definition:
          'Three to four repeating themes that balance discovery, education and sales.',
      },
      {
        term: 'Hook retention',
        fromPhrase: 'getting people to keep watching',
        definition:
          'Keeping viewers engaged past the opening 2–3 seconds of a Reel or video.',
      },
      {
        term: 'Organic conversion funnel',
        fromPhrase: 'turning followers into buyers',
        definition:
          'The natural path from discovering a post to checking the profile, messaging and purchasing.',
      },
    ],
    recommendedDestination: 'ChatGPT',
  },
  {
    id: 'nigeria-food-prices',
    title: 'Nigeria food price inflation analysis',
    originalRequest:
      'I want to understand why food prices keep increasing in Nigeria.',
    detectedDiscipline: 'Research',
    secondaryContext: 'Macroeconomics · Agricultural Supply Chains',
    interpretedObjective:
      'Produce a clear, balanced research breakdown explaining the structural, macroeconomic and supply-chain drivers behind sustained food price increases in Nigeria.',
    quickInstruction:
      'Explain the main macroeconomic, agricultural and supply-chain factors driving persistent food price inflation in Nigeria, distinguishing short-term shocks from structural bottlenecks in plain language.',
    deepInstruction: `Conduct a balanced, plain-language economic analysis of why food prices continue rising in Nigeria.

Analytical Structure:
1. Macroeconomic Drivers — Examine exchange-rate pass-through on imported fertilizers, machinery and processed staples alongside broad monetary inflation.
2. Energy & Transport Costs — Trace how fuel subsidy adjustments and diesel costs compound farm-to-market haulage expenses.
3. Supply-Side & Security Constraints — Cover rural insecurity affecting planting cycles, weather/climate variability and seasonal output gaps.
4. Structural Supply-Chain Losses — Analyze storage shortages, cold-chain gaps and post-harvest spoilage that shrink marketable supply.

Presentation Standards:
- Distinguish clearly between structural long-term causes and recent policy or market shocks.
- Flag areas where regional prices differ sharply across states or staple crops.`,
    requirements: [
      'Explain the core causes of rising food prices specifically in Nigeria',
      'Balance macroeconomic drivers with practical on-the-ground supply factors',
    ],
    constraints: [
      'Remain neutral, evidence-grounded and easy for a non-economist to follow',
      'Avoid attributing the entire trend to a single factor',
    ],
    assumptions: [
      'Covering recent multi-year trends across general staples rather than one specific crop',
      'Written for informed general comprehension rather than academic econometrics',
    ],
    terminology: [
      {
        term: 'Cost-push inflation',
        fromPhrase: 'things cost more to produce and move',
        definition:
          'Price increases triggered by rising production inputs like fuel, fertilizer and labor.',
      },
      {
        term: 'FX pass-through',
        fromPhrase: 'weak currency making food expensive',
        definition:
          'How exchange-rate depreciation raises local prices for imported inputs and staples.',
      },
      {
        term: 'Post-harvest logistics loss',
        fromPhrase: 'food spoiling before reaching the market',
        definition:
          'Crop loss during storage and transport that reduces supply and pushes retail prices up.',
      },
    ],
    recommendedDestination: 'Claude',
  },
  {
    id: 'calculus-beginner',
    title: 'Beginner guide to calculus',
    originalRequest: "Explain calculus to me like I'm a beginner.",
    detectedDiscipline: 'Education',
    secondaryContext: 'Mathematics · Conceptual Intuition',
    interpretedObjective:
      'Build genuine intuition for what calculus is really about before introducing equations, symbols or memorization rules.',
    quickInstruction:
      'Explain the core ideas of calculus for a complete beginner using everyday analogies to introduce limits, derivatives and integrals without heavy notation or proofs.',
    deepInstruction: `Teach the foundational intuition of calculus to someone encountering it for the first time.

Teaching Sequence:
1. Why Calculus Exists — Contrast static arithmetic with problems involving continuous motion and change.
2. Derivatives as Instantaneous Rate of Change — Use a familiar analogy (a car speedometer vs. average trip speed) before showing slope notation.
3. Integrals as Accumulation — Explain adding up infinitely thin slices (like distance traveled from a changing speed curve).
4. Intuitive Limits & Connection — Show how zooming in closely makes curved change look straight, and briefly connect derivatives and integrals as reverse operations.

Pedagogical Check:
- Keep symbols minimal until the plain-language idea clicks.
- End with 2 short intuition check questions the reader can answer mentally.`,
    requirements: [
      'Explain the core concepts of calculus accurately',
      'Keep the tone and pacing approachable for a complete beginner',
    ],
    constraints: [
      'No heavy formal proofs or unexplained jargon upfront',
      'Anchor concepts in concrete everyday analogies first',
    ],
    assumptions: [
      'Reader is comfortable with basic algebra and everyday graphs (unconfirmed)',
      'Goal is conceptual understanding rather than exam-specific problem drilling',
    ],
    terminology: [
      {
        term: 'Instantaneous rate of change',
        fromPhrase: 'how fast something changes right now',
        definition:
          'What a derivative measures — the exact speed or slope at a single moment.',
      },
      {
        term: 'Accumulation (integral)',
        fromPhrase: 'adding everything up over time',
        definition:
          'Total built up from continuously changing pieces, like total distance from speed.',
      },
      {
        term: 'Intuitive limit',
        fromPhrase: 'zooming in closer and closer',
        definition:
          'The value a process approaches smoothly as steps get infinitely small.',
      },
    ],
    recommendedDestination: 'Gemini',
  },
];

/**
 * Formats any StudioTranslation cleanly for a chosen AI destination
 * without implying live external API connections.
 */
export function formatInstructionForDestination(
  translation: StudioTranslation,
  destination: DestinationId,
  mode: ExperienceMode,
  includeAssumptions: boolean
): string {
  const baseText =
    mode === 'quick'
      ? translation.quickInstruction
      : translation.deepInstruction;

  const reqBlock = translation.requirements.map((r) => `- ${r}`).join('\n');
  const conBlock = translation.constraints.map((c) => `- ${c}`).join('\n');
  const asmBlock = includeAssumptions
    ? `\n\nWorking Assumptions:\n${translation.assumptions.map((a) => `- ${a}`).join('\n')}`
    : '';

  if (mode === 'quick') {
    switch (destination) {
      case 'Claude':
        return `<objective>\n${baseText}\n</objective>\n<discipline>${translation.detectedDiscipline}</discipline>${
          includeAssumptions
            ? `\n<assumptions>\n${translation.assumptions.map((a) => `- ${a}`).join('\n')}\n</assumptions>`
            : ''
        }`;
      case 'Cursor':
        return `// Target: ${translation.detectedDiscipline}\n${baseText}\n\nConstraints:\n${conBlock}`;
      case 'v0':
        return `Interface & Product Brief:\n${baseText}\n\nKey Functional Elements:\n${reqBlock}`;
      default:
        return `${baseText}${asmBlock}`;
    }
  }

  switch (destination) {
    case 'Claude':
      return `<context>\nDiscipline: ${translation.detectedDiscipline} (${translation.secondaryContext})\nObjective: ${translation.interpretedObjective}\n</context>\n\n<instruction>\n${baseText}\n</instruction>\n\n<requirements>\n${reqBlock}\n</requirements>\n\n<constraints>\n${conBlock}\n</constraints>${
        includeAssumptions
          ? `\n\n<assumptions>\n${translation.assumptions.map((a) => `- ${a}`).join('\n')}\n</assumptions>`
          : ''
      }`;
    case 'Cursor':
      return `Technical Specification — ${translation.title}\nDomain: ${translation.detectedDiscipline}\n\n${baseText}\n\nAcceptance Criteria:\n${reqBlock}\n\nSystem Invariants & Constraints:\n${conBlock}${asmBlock}`;
    case 'v0':
      return `UI & Experience Architecture — ${translation.title}\n\n${baseText}\n\nRequired Interface Modules:\n${reqBlock}\n\nDesign & Interaction Constraints:\n${conBlock}${asmBlock}`;
    case 'Lovable':
    case 'Bolt':
    case 'Replit':
      return `Application Blueprint (${destination}) — ${translation.title}\n\n${baseText}\n\nCore Capabilities:\n${reqBlock}\n\nGuardrails:\n${conBlock}${asmBlock}`;
    case 'Gemini':
      return `Structured Brief — ${translation.detectedDiscipline}\nObjective: ${translation.interpretedObjective}\n\n${baseText}\n\nKey Requirements:\n${reqBlock}\n\nBoundaries & Constraints:\n${conBlock}${asmBlock}`;
    case 'ChatGPT':
    default:
      return `Role & Discipline: Senior ${translation.detectedDiscipline} Specialist\nObjective: ${translation.interpretedObjective}\n\n${baseText}\n\nRequirements:\n${reqBlock}\n\nConstraints:\n${conBlock}${asmBlock}`;
  }
}

/**
 * Deterministic client-side intent interpreter for user-entered custom thoughts
 * inside the interactive Product Preview studio. Clearly isolated for easy replacement.
 */
export function interpretCustomThought(rawInput: string): StudioTranslation {
  const cleaned = rawInput.trim();
  const lower = cleaned.toLowerCase();

  let discipline = 'Product & Systems Strategy';
  let secondaryContext = 'Structured Specification · General Intent';
  let recommendedDestination: DestinationId = 'ChatGPT';
  let terminology: TerminologyEntry[] = [
    {
      term: 'Acceptance criteria',
      fromPhrase: 'what good looks like',
      definition: 'Explicit observable conditions verifying the output satisfies intent.',
    },
    {
      term: 'Scope boundaries',
      fromPhrase: 'staying focused',
      definition: 'Clear exclusions preventing over-broad or diluted responses.',
    },
    {
      term: 'Domain framing',
      fromPhrase: 'understanding the context',
      definition: 'Establishing the professional lens and audience expectations upfront.',
    },
  ];

  if (
    /\b(app|website|code|api|dashboard|platform|software|feature|tool|mobile|database|react)\b/.test(
      lower
    )
  ) {
    discipline = 'Software Development';
    secondaryContext = 'Application Architecture & UX';
    recommendedDestination = 'Cursor';
    terminology = [
      {
        term: 'Functional specification',
        fromPhrase: 'how the app should work',
        definition: 'Concrete mapping of user workflows, data states and system rules.',
      },
      {
        term: 'Edge-case handling',
        fromPhrase: 'making it work smoothly',
        definition: 'Explicit recovery behavior for empty, concurrent, or invalid states.',
      },
      {
        term: 'Information architecture',
        fromPhrase: 'how screens are organized',
        definition: 'Structural hierarchy guiding navigation and task completion.',
      },
    ];
  } else if (
    /\b(market|campaign|brand|copy|launch|audience|newsletter|content|seo|ad)\b/.test(
      lower
    )
  ) {
    discipline = 'Marketing';
    secondaryContext = 'Positioning & Editorial Messaging';
    recommendedDestination = 'Claude';
    terminology = [
      {
        term: 'Audience positioning',
        fromPhrase: 'getting people to care',
        definition: 'Anchoring message relevance to a specific reader tension and outcome.',
      },
      {
        term: 'Editorial register',
        fromPhrase: 'the right tone',
        definition: 'Controlled vocabulary, rhythm and rhetorical restraint across channels.',
      },
      {
        term: 'Conversion hypothesis',
        fromPhrase: 'making it work',
        definition: 'Measurable reader action validating message resonance.',
      },
    ];
  } else if (
    /\b(design|logo|packaging|layout|typography|color|colour|ui|visual|aesthetic)\b/.test(
      lower
    )
  ) {
    discipline = 'Design';
    secondaryContext = 'Visual Systems & Art Direction';
    recommendedDestination = 'v0';
    terminology = [
      {
        term: 'Visual hierarchy',
        fromPhrase: 'making it clear and refined',
        definition: 'Deliberate scale, contrast and spatial sequencing guiding attention.',
      },
      {
        term: 'Material restraint',
        fromPhrase: 'not loud or cluttered',
        definition: 'Disciplined surface, color and typographic limits preserving calm clarity.',
      },
      {
        term: 'Grid proportion',
        fromPhrase: 'well balanced layout',
        definition: 'Consistent alignment rules across desktop and mobile viewports.',
      },
    ];
  } else if (
    /\b(price|pricing|revenue|cash|budget|finance|forecast|profit|investor|hire|runway)\b/.test(
      lower
    )
  ) {
    discipline = 'Finance';
    secondaryContext = 'Commercial Modelling & Decision Analysis';
    recommendedDestination = 'Claude';
    terminology = [
      {
        term: 'Sensitivity modelling',
        fromPhrase: 'checking if it works out',
        definition: 'Testing base, conservative and downside scenarios against key variables.',
      },
      {
        term: 'Unit economics',
        fromPhrase: 'making money sustainably',
        definition: 'Margin and payback balance per customer or operational unit.',
      },
      {
        term: 'Liquidity buffer',
        fromPhrase: 'staying safe on cash',
        definition: 'Minimum reserve threshold protecting against timing variance.',
      },
    ];
  } else if (
    /\b(data|metric|analytics|drop|churn|cohort|conversion|report|research|study)\b/.test(
      lower
    )
  ) {
    discipline = 'Data Analysis';
    secondaryContext = 'Diagnostic Evaluation & Synthesis';
    recommendedDestination = 'Gemini';
    terminology = [
      {
        term: 'Root-cause decomposition',
        fromPhrase: 'finding out why',
        definition: 'Breaking aggregate changes into isolated behavioral and mix drivers.',
      },
      {
        term: 'Confounding variables',
        fromPhrase: 'avoiding misleading conclusions',
        definition: 'External shifts controlled for before inferring causation.',
      },
      {
        term: 'Decision threshold',
        fromPhrase: 'what to do next',
        definition: 'Concrete metric signal triggering a specific operational action.',
      },
    ];
  } else if (
    /\b(teach|course|lesson|student|explain|workshop|learn|curriculum)\b/.test(
      lower
    )
  ) {
    discipline = 'Education';
    secondaryContext = 'Instructional Design & Clarity';
    recommendedDestination = 'ChatGPT';
    terminology = [
      {
        term: 'Scaffolded progression',
        fromPhrase: 'explaining step by step',
        definition: 'Sequencing concepts from intuitive anchors to formal mastery.',
      },
      {
        term: 'Misconception check',
        fromPhrase: 'making sure it sticks',
        definition: 'Targeted diagnostic prompts resolving common mental errors early.',
      },
    ];
  }

  const normalizedSentence = cleaned.replace(/[.?!]+$/, '');
  const shortTitle =
    normalizedSentence.length > 44
      ? `${normalizedSentence.slice(0, 44).trim()}…`
      : normalizedSentence;

  return {
    id: 'custom-request',
    title: shortTitle || 'Custom intent translation',
    originalRequest: cleaned,
    detectedDiscipline: discipline,
    secondaryContext,
    interpretedObjective: `Translate the stated intention (“${normalizedSentence}”) into an unambiguous, execution-ready ${discipline.toLowerCase()} specification with explicit structure, constraints and success criteria.`,
    quickInstruction: `Produce a structured ${discipline.toLowerCase()} plan addressing the following objective: ${normalizedSentence}. Define the core deliverables, key constraints, practical trade-offs and immediate next steps in clear, specific language.`,
    deepInstruction: `Develop a comprehensive, domain-rigorous ${discipline.toLowerCase()} specification grounded in the user's original intent: “${normalizedSentence}.”

Structured Execution Framework:
1. Objective & Context — Clarify the primary outcome, target audience and operational setting before proposing solutions.
2. Core Architecture / Approach — Break the solution into logically sequenced components with explicit responsibilities and rationale.
3. Quality & Risk Guardrails — Anticipate common failure modes, ambiguity traps and resource constraints.
4. Actionable Deliverable — Output concrete, directly usable artifacts rather than high-level commentary.`,
    requirements: [
      `Directly preserve the user's underlying goal: “${normalizedSentence}”`,
      `Apply standard ${discipline.toLowerCase()} structure and precise domain terminology`,
      'Provide concrete, verifiable deliverables instead of generic advice',
      'Surface key trade-offs and recommended defaults explicitly',
    ],
    constraints: [
      'Avoid filler introductions, vague buzzwords and ungrounded assumptions',
      'Keep structure scannable with explicit section boundaries',
      'Flag any missing inputs that materially alter the recommendation',
    ],
    assumptions: [
      'The user prefers practical, implementation-ready clarity over theoretical breadth',
      'Output should be directly usable with minimal follow-up clarification',
      'Domain terminology should clarify precision without introducing unnecessary jargon',
    ],
    terminology,
    recommendedDestination,
  };
}

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: string;
  annualPrice: string;
  unit: string;
  features: string[];
  ctaLabel: string;
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'individual',
    name: 'Individual',
    tagline: 'For everyday thinkers translating ideas into clear AI instructions.',
    monthlyPrice: '$0',
    annualPrice: '$0',
    unit: 'forever',
    features: [
      'Unlimited Quick translations',
      '10 Deep specifications per month',
      'Formatting for all 8 AI destinations',
      'Plain-language terminology breakdown',
    ],
    ctaLabel: 'Start free',
  },
  {
    id: 'practice',
    name: 'Practice',
    tagline: 'For independent professionals, founders, writers and builders.',
    monthlyPrice: '$18',
    annualPrice: '$14',
    unit: 'per month',
    highlighted: true,
    features: [
      'Unlimited Quick & Deep translations',
      'Interactive assumption & constraint editor',
      'Personal discipline library & saved briefs',
      'Destination-specific structural presets',
    ],
    ctaLabel: 'Request early access',
  },
  {
    id: 'studio',
    name: 'Studio',
    tagline: 'For design, product and strategy teams working across disciplines.',
    monthlyPrice: '$42',
    annualPrice: '$34',
    unit: 'per seat / mo',
    features: [
      'Everything in Practice',
      'Shared house terminology & brand voice rules',
      'Collaborative intent-brief library',
      'Custom destination formatting templates',
    ],
    ctaLabel: 'Contact studio team',
  },
];
