const DEFAULT_WEIGHTINGS = {
  enterpriseApplicability: 25,
  businessImpact: 25,
  strategicRelevance: 20,
  governanceImpact: 15,
  innovation: 15
};

const DEFAULT_PROFILE = {
  id: 1,
  name: 'Enterprise AI Strategic Intelligence',
  strategicTopics: ['Agentic AI', 'Enterprise AI', 'AI Governance', 'Responsible AI', 'AI Adoption', 'AI Literacy', 'AI Engineering', 'Copilot Ecosystem', 'Automation', 'Knowledge Management', 'AI Business Models', 'Digital Transformation', 'Organizational Change', 'Workforce Transformation', 'Innovation Management'],
  businessContext: ['Digital Disruption', 'Enterprise AI', 'Responsible AI', 'Innovation', 'Business Transformation'],
  exclusions: ['Consumer AI gossip', 'Celebrity AI news', 'AI art trends', 'Entertainment AI', 'Viral social media content', 'Low-impact product announcements'],
  preferredSources: ['OpenAI', 'Anthropic', 'Google DeepMind', 'Microsoft', 'Nvidia', 'Meta AI', 'Hugging Face', 'MIT Technology Review', 'Stanford HAI', 'McKinsey', 'Gartner', 'Deloitte', 'KPMG', 'EY', 'EU AI Office', 'OECD'],
  weightings: DEFAULT_WEIGHTINGS
};

function mapProfile(row) {
  if (!row) return DEFAULT_PROFILE;
  return {
    id: row.id,
    name: row.name,
    strategicTopics: row.strategic_topics || [],
    businessContext: row.business_context || [],
    exclusions: row.exclusions || [],
    preferredSources: row.preferred_sources || [],
    weightings: { ...DEFAULT_WEIGHTINGS, ...(row.weightings || {}) },
    updatedAt: row.updated_at
  };
}

async function getTeamProfile(pool) {
  const { rows } = await pool.query('SELECT * FROM team_intelligence_profiles WHERE id = 1');
  return mapProfile(rows[0]);
}

async function updateTeamProfile(pool, input) {
  const profile = { ...DEFAULT_PROFILE, ...input, weightings: { ...DEFAULT_WEIGHTINGS, ...(input.weightings || {}) } };
  const { rows } = await pool.query(
    `INSERT INTO team_intelligence_profiles (id, name, strategic_topics, business_context, exclusions, preferred_sources, weightings, updated_at)
     VALUES (1, $1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, strategic_topics = EXCLUDED.strategic_topics,
       business_context = EXCLUDED.business_context, exclusions = EXCLUDED.exclusions,
       preferred_sources = EXCLUDED.preferred_sources, weightings = EXCLUDED.weightings, updated_at = NOW()
     RETURNING *`,
    [profile.name, profile.strategicTopics, profile.businessContext, profile.exclusions, profile.preferredSources, profile.weightings]
  );
  return mapProfile(rows[0]);
}

module.exports = { DEFAULT_PROFILE, getTeamProfile, updateTeamProfile };