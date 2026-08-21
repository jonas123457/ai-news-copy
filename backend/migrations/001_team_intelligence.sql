CREATE TABLE IF NOT EXISTS team_intelligence_profiles (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name VARCHAR(200) NOT NULL,
    strategic_topics TEXT[] NOT NULL DEFAULT '{}',
    business_context TEXT[] NOT NULL DEFAULT '{}',
    exclusions TEXT[] NOT NULL DEFAULT '{}',
    preferred_sources TEXT[] NOT NULL DEFAULT '{}',
    weightings JSONB NOT NULL DEFAULT '{"enterpriseApplicability":25,"businessImpact":25,"strategicRelevance":20,"governanceImpact":15,"innovation":15}',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE articles
  ADD COLUMN IF NOT EXISTS executive_summary TEXT,
  ADD COLUMN IF NOT EXISTS strategic_relevance_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS innovation_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS business_impact_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS enterprise_applicability_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS governance_impact_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS confidence_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS digital_disruption_score NUMERIC(5, 2),
  ADD COLUMN IF NOT EXISTS category_tags TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS recommended_action VARCHAR(40),
  ADD COLUMN IF NOT EXISTS business_opportunity TEXT,
  ADD COLUMN IF NOT EXISTS baybuddy_impact TEXT,
  ADD COLUMN IF NOT EXISTS executive_takeaway TEXT;

CREATE INDEX IF NOT EXISTS idx_articles_digital_disruption_score
  ON articles (digital_disruption_score DESC NULLS LAST);

INSERT INTO team_intelligence_profiles (
  id, name, strategic_topics, business_context, exclusions, preferred_sources
) VALUES (
  1,
  'Enterprise AI Strategic Intelligence',
  ARRAY['Agentic AI','Enterprise AI','AI Governance','Responsible AI','AI Adoption','AI Literacy','AI Engineering','Copilot Ecosystem','Automation','Knowledge Management','AI Business Models','Digital Transformation','Organizational Change','Workforce Transformation','Innovation Management'],
  ARRAY['Digital Disruption','Enterprise AI','Responsible AI','Innovation','Business Transformation'],
  ARRAY['Consumer AI gossip','Celebrity AI news','AI art trends','Entertainment AI','Viral social media content','Low-impact product announcements'],
  ARRAY['OpenAI','Anthropic','Google DeepMind','Microsoft','Nvidia','Meta AI','Hugging Face','MIT Technology Review','Stanford HAI','McKinsey','Gartner','Deloitte','KPMG','EY','EU AI Office','OECD']
)
ON CONFLICT (id) DO NOTHING;