const { subDays } = require('date-fns');

const SEED_ARTICLES = [
  {
    title: 'Northstar Lab opens Sample Model Atlas-7 for internal evaluation',
    source: 'Northstar Lab',
    sourceType: 'AI Lab',
    sourceTier: 1,
    url: 'https://example.test/seed/atlas-7',
    publishedAt: subDays(new Date(), 1),
    summary: 'A fictional frontier lab released Atlas-7 for controlled evaluation, with stronger tool use and a narrower system card than last year.',
    whyItMatters: 'If a lab ships a more capable agent loop, teams need a plan for evaluation, access control, and fallback when the model is wrong.',
    category: 'AI Labs',
    impactScore: 9.1,
    relevanceScore: 8.6,
    discussionScore: 8.2
  },
  {
    title: 'Harbor Institute reports a mock agent benchmark record on Office Tasks-100',
    source: 'Harbor Institute',
    sourceType: 'Research Institute',
    sourceTier: 2,
    url: 'https://example.test/seed/office-tasks-100',
    publishedAt: subDays(new Date(), 2),
    summary: 'Researchers published an obviously fake benchmark where a planning agent completed 71% of multi-step office tasks, up from 54% last quarter.',
    whyItMatters: 'Benchmark jumps change what “good enough” means for copilots that touch real documents and calendars.',
    category: 'Research',
    impactScore: 8.4,
    relevanceScore: 8.0,
    discussionScore: 7.6
  },
  {
    title: 'OpenFrame ships a sample toolkit for tracing multi-agent runs',
    source: 'OpenFrame Engineering',
    sourceType: 'Enterprise Vendor',
    sourceTier: 3,
    url: 'https://example.test/seed/openframe-tracing',
    publishedAt: subDays(new Date(), 2),
    summary: 'A sample open-source tracing layer records tool calls, retries, and human approvals so teams can debug agent loops without reading raw logs.',
    whyItMatters: 'Agent systems fail in the glue. Shared traces make incidents reviewable instead of anecdotal.',
    category: 'Engineering',
    impactScore: 7.8,
    relevanceScore: 8.4,
    discussionScore: 7.1
  },
  {
    title: 'Globex Industries publishes a fictional 12-month AI productivity study',
    source: 'Globex Insights',
    sourceType: 'Enterprise Vendor',
    sourceTier: 4,
    url: 'https://example.test/seed/globex-productivity',
    publishedAt: subDays(new Date(), 3),
    summary: 'A made-up enterprise study claims knowledge workers saved 4.2 hours a week when copilots were paired with process redesign, not chat alone.',
    whyItMatters: 'ROI stories that isolate the tool from the workflow overstate value. This is a reminder to measure process change, not prompt volume.',
    category: 'Enterprise',
    impactScore: 7.5,
    relevanceScore: 8.8,
    discussionScore: 8.0
  },
  {
    title: 'Example Commission issues a sample guidance note on general-purpose AI duties',
    source: 'Example Commission',
    sourceType: 'Government',
    sourceTier: 5,
    url: 'https://example.test/seed/gpai-duties',
    publishedAt: subDays(new Date(), 4),
    summary: 'A fictional regulator clarified who counts as a provider versus a deployer when an internal team fine-tunes a general-purpose model.',
    whyItMatters: 'Role definitions decide documentation, monitoring, and vendor contract language long before an audit arrives.',
    category: 'Regulation',
    impactScore: 8.7,
    relevanceScore: 8.1,
    discussionScore: 7.4
  },
  {
    title: 'Redwood Safety Desk describes a prompt-injection drill for internal agents',
    source: 'Redwood Safety Desk',
    sourceType: 'Research Institute',
    sourceTier: 6,
    url: 'https://example.test/seed/injection-drill',
    publishedAt: subDays(new Date(), 5),
    summary: 'A sample safety write-up walks through an agent that followed hidden instructions in a retrieved document and emailed a fake vendor.',
    whyItMatters: 'If agents can act, retrieval is now an attack surface. Tabletop drills belong next to model evals.',
    category: 'Safety & Security',
    impactScore: 8.2,
    relevanceScore: 8.5,
    discussionScore: 8.8
  },
  {
    title: 'Cedar Bio publishes a mock paper on generative models for trial protocol drafting',
    source: 'Cedar Bio Journal',
    sourceType: 'Research Institute',
    sourceTier: 7,
    url: 'https://example.test/seed/protocol-drafting',
    publishedAt: subDays(new Date(), 5),
    summary: 'A fictional life-science journal reports that a drafting model cut first-pass protocol time by 30% when a clinician remained the author of record.',
    whyItMatters: 'Healthcare AI value shows up in cycle time only when authorship, review, and validation stay with the human expert.',
    category: 'Healthcare & Pharma',
    impactScore: 7.9,
    relevanceScore: 9.0,
    discussionScore: 7.3
  },
  {
    title: 'Sample keynote recap: agents move from demos to production constraints',
    source: 'North Conference Blog',
    sourceType: 'Conference',
    sourceTier: 10,
    url: 'https://example.test/seed/north-conference',
    publishedAt: subDays(new Date(), 6),
    summary: 'A made-up conference recap argued that 2026 talks clustered around eval harnesses, cost ceilings, and human-in-the-loop design rather than new model names.',
    whyItMatters: 'The conversation is shifting from “what can it do” to “what can we operate.” That is the right frame for a Friday tech talk.',
    category: 'Conferences',
    impactScore: 7.2,
    relevanceScore: 7.4,
    discussionScore: 7.8
  }
];

module.exports = { SEED_ARTICLES };
