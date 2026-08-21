const { SOURCE_TRUST } = require('./taxonomy');

const IMPACT_WEIGHT = 0.4;
const CREDIBILITY_WEIGHT = 0.25;
const RELEVANCE_WEIGHT = 0.2;
const DISCUSSION_WEIGHT = 0.15;

const IMPACT_KEYWORDS = [
  'release', 'launch', 'model', 'breakthrough', 'benchmark', 'regulation',
  'act', 'safety', 'agent', 'open source', 'open-source', 'gpt', 'claude',
  'gemini', 'frontier', 'recall', 'approval', 'trial'
];

function clampScore(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return 5;
  return Math.max(0, Math.min(10, Math.round(n * 100) / 100));
}

function sourceCredibility(sourceType) {
  return SOURCE_TRUST[sourceType] ?? 6;
}

function recencyBoost(publishedAt) {
  const ageHours = (Date.now() - new Date(publishedAt).getTime()) / 36e5;
  if (ageHours < 24) return 1.5;
  if (ageHours < 72) return 1;
  if (ageHours < 168) return 0.4;
  return 0;
}

function keywordHits(text) {
  const hay = (text || '').toLowerCase();
  return IMPACT_KEYWORDS.reduce((count, word) => (
    hay.includes(word) ? count + 1 : count
  ), 0);
}

function heuristicScores({ title, content, sourceType, publishedAt }) {
  const credibilityScore = sourceCredibility(sourceType);
  const hits = keywordHits(`${title} ${content}`);
  const impactScore = clampScore(5.5 + hits * 0.6 + recencyBoost(publishedAt));
  const relevanceScore = clampScore(6 + Math.min(hits, 4) * 0.5);
  const discussionScore = clampScore(
    5 + (/\?|vs\.|debate|why|should/i.test(title) ? 1.5 : 0) + Math.min(hits, 3) * 0.4
  );

  return {
    credibilityScore,
    impactScore,
    relevanceScore,
    discussionScore,
    finalScore: finalScore({
      impactScore,
      credibilityScore,
      relevanceScore,
      discussionScore
    })
  };
}

function finalScore({ impactScore, credibilityScore, relevanceScore, discussionScore }) {
  return clampScore(
    IMPACT_WEIGHT * impactScore
    + CREDIBILITY_WEIGHT * credibilityScore
    + RELEVANCE_WEIGHT * relevanceScore
    + DISCUSSION_WEIGHT * discussionScore
  );
}

function profileScore(text, terms) {
  const hay = (text || '').toLowerCase();
  return Math.min(100, terms.reduce((score, term) => (
    hay.includes(term.toLowerCase()) ? score + 18 : score
  ), 0));
}

function strategicScores({ title, content, source, profile }) {
  const text = `${title} ${content}`;
  const exclusionHits = profile.exclusions.filter((term) => text.toLowerCase().includes(term.toLowerCase())).length;
  const sourceBoost = profile.preferredSources.some((name) => source.name.toLowerCase().includes(name.toLowerCase())) ? 12 : 0;
  const strategicRelevance = Math.min(100, 25 + profileScore(text, profile.strategicTopics) + sourceBoost);
  const businessImpact = Math.min(100, 22 + profileScore(text, profile.businessContext) + (source.tier <= 4 ? 10 : 0));
  const enterpriseApplicability = Math.min(100, 24 + profileScore(text, ['enterprise', 'workflow', 'productivity', 'assistant', 'agent', 'automation', 'business']) + sourceBoost);
  const governanceImpact = Math.min(100, 20 + profileScore(text, ['governance', 'responsible', 'safety', 'compliance', 'risk', 'regulation', 'privacy', 'security']));
  const innovation = Math.min(100, 28 + profileScore(text, ['innovation', 'breakthrough', 'launch', 'research', 'prototype', 'open source', 'model']));
  const confidence = Math.max(35, Math.min(100, 58 + (source.tier <= 5 ? 20 : 8) - exclusionHits * 18));
  const weights = profile.weightings;
  const digitalDisruptionScore = Math.round(
    (enterpriseApplicability * weights.enterpriseApplicability
      + businessImpact * weights.businessImpact
      + strategicRelevance * weights.strategicRelevance
      + governanceImpact * weights.governanceImpact
      + innovation * weights.innovation) / 100
  );
  const recommendedAction = digitalDisruptionScore >= 82 ? 'Strategic Priority'
    : digitalDisruptionScore >= 70 ? 'Pilot'
      : digitalDisruptionScore >= 58 ? 'Investigate'
        : digitalDisruptionScore >= 45 ? 'Discuss' : 'Monitor';

  return {
    strategicRelevanceScore: strategicRelevance,
    innovationScore: innovation,
    businessImpactScore: businessImpact,
    enterpriseApplicabilityScore: enterpriseApplicability,
    governanceImpactScore: governanceImpact,
    confidenceScore: confidence,
    digitalDisruptionScore,
    recommendedAction
  };
}

function mergeLlmScores(base, llm) {
  const merged = {
    ...base,
    impactScore: clampScore(llm.impact ?? base.impactScore),
    relevanceScore: clampScore(llm.relevance ?? base.relevanceScore),
    discussionScore: clampScore(llm.discussion ?? base.discussionScore)
  };
  merged.finalScore = finalScore(merged);
  return merged;
}

module.exports = {
  clampScore,
  sourceCredibility,
  heuristicScores,
  finalScore,
  mergeLlmScores,
  strategicScores
};
