const CATEGORIES = [
  'AI Labs',
  'Research',
  'Engineering',
  'Enterprise',
  'Regulation',
  'Safety & Security',
  'Healthcare & Pharma',
  'Internal',
  'Thought Leadership',
  'Conferences'
];

const SOURCE_TRUST = {
  'AI Lab': 10,
  'Research Institute': 9,
  Government: 9,
  Conference: 8,
  'Enterprise Vendor': 8,
  'Major News Outlet': 7,
  'Thought Leader': 6,
  Internal: 10
};

const TIER_TO_SOURCE_TYPE = {
  1: 'AI Lab',
  2: 'Research Institute',
  3: 'Enterprise Vendor',
  4: 'Enterprise Vendor',
  5: 'Government',
  6: 'Research Institute',
  7: 'Research Institute',
  8: 'Internal',
  9: 'Thought Leader',
  10: 'Conference'
};

const TIER_TO_CATEGORY = {
  1: 'AI Labs',
  2: 'Research',
  3: 'Engineering',
  4: 'Enterprise',
  5: 'Regulation',
  6: 'Safety & Security',
  7: 'Healthcare & Pharma',
  8: 'Internal',
  9: 'Thought Leadership',
  10: 'Conferences'
};

module.exports = {
  CATEGORIES,
  SOURCE_TRUST,
  TIER_TO_SOURCE_TYPE,
  TIER_TO_CATEGORY
};
