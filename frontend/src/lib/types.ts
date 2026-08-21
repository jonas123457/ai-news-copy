export type Article = {
  id: number;
  title: string;
  source: string;
  sourceType: string;
  sourceTier: number;
  url: string;
  imageUrl: string | null;
  publishedAt: string;
  summary: string | null;
  whyItMatters: string | null;
  executiveSummary: string | null;
  strategicRelevanceScore: number;
  innovationScore: number;
  businessImpactScore: number;
  enterpriseApplicabilityScore: number;
  governanceImpactScore: number;
  confidenceScore: number;
  digitalDisruptionScore: number;
  categoryTags: string[];
  recommendedAction: string;
  businessOpportunity: string | null;
  baybuddyImpact: string | null;
  executiveTakeaway: string | null;
  category: string;
  credibilityScore: number;
  relevanceScore: number;
  discussionScore: number;
  impactScore: number;
  finalScore: number;
  isInternal: boolean;
  createdAt: string;
};

export type BriefingSummary = {
  id: number;
  week: string;
  title: string;
  theme?: string | null;
  generatedAt: string;
};

export type Briefing = BriefingSummary & {
  weeklySummary: string | null;
  speakerNotes: string | null;
  discussionPrompt: string | null;
  watchNext: string | null;
  articles?: Article[];
};

export type LandingData = {
  week: string;
  lastUpdated: string | null;
  pipelineStatus: string | null;
  weeklySummary: string | null;
  thisWeek: Article[];
  topStories: Article[];
  latest: Article[];
  latestBriefing: BriefingSummary | null;
  archive: BriefingSummary[];
};

export type ArticleList = {
  items: Article[];
  total: number;
  page: number;
  pageSize: number;
};

export type UserProfile = {
  userId: string;
  name: string;
  isLocalDev: boolean;
};

export type TeamProfile = {
  id: number;
  name: string;
  strategicTopics: string[];
  businessContext: string[];
  exclusions: string[];
  preferredSources: string[];
  weightings: Record<string, number>;
  updatedAt?: string;
};
