-- AI News Hub — initial schema (first boot only)
-- Schema only. No data rows.

CREATE TABLE IF NOT EXISTS articles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    source VARCHAR(200) NOT NULL,
    source_type VARCHAR(80) NOT NULL,
    source_tier SMALLINT NOT NULL,
    url TEXT NOT NULL,
    image_url TEXT,
    published_at TIMESTAMPTZ NOT NULL,
    summary TEXT,
    why_it_matters TEXT,
    category VARCHAR(80) NOT NULL,
    credibility_score NUMERIC(4, 2) NOT NULL,
    relevance_score NUMERIC(4, 2) NOT NULL,
    discussion_score NUMERIC(4, 2) NOT NULL,
    impact_score NUMERIC(4, 2) NOT NULL,
    final_score NUMERIC(5, 2) NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT FALSE,
    is_seed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT articles_url_unique UNIQUE (url)
);

CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_final_score ON articles (final_score DESC);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles (category);
CREATE INDEX IF NOT EXISTS idx_articles_source ON articles (source);
CREATE INDEX IF NOT EXISTS idx_articles_week_rank ON articles (published_at DESC, final_score DESC);

CREATE TABLE IF NOT EXISTS briefings (
    id SERIAL PRIMARY KEY,
    week VARCHAR(16) NOT NULL,
    title VARCHAR(300) NOT NULL,
    theme TEXT,
    weekly_summary TEXT,
    speaker_notes TEXT,
    discussion_prompt TEXT,
    watch_next TEXT,
    presentation_path TEXT,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    generated_by VARCHAR(200),
    CONSTRAINT briefings_week_unique UNIQUE (week)
);

CREATE TABLE IF NOT EXISTS briefing_articles (
    briefing_id INTEGER NOT NULL REFERENCES briefings (id) ON DELETE CASCADE,
    article_id INTEGER NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
    slide_order INTEGER NOT NULL,
    PRIMARY KEY (briefing_id, article_id)
);

CREATE INDEX IF NOT EXISTS idx_briefing_articles_order
    ON briefing_articles (briefing_id, slide_order);

CREATE TABLE IF NOT EXISTS weekly_summaries (
    id SERIAL PRIMARY KEY,
    week VARCHAR(16) NOT NULL,
    summary TEXT NOT NULL,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT weekly_summaries_week_unique UNIQUE (week)
);

CREATE TABLE IF NOT EXISTS pipeline_runs (
    id SERIAL PRIMARY KEY,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    finished_at TIMESTAMPTZ,
    status VARCHAR(40) NOT NULL,
    articles_fetched INTEGER NOT NULL DEFAULT 0,
    articles_stored INTEGER NOT NULL DEFAULT 0,
    error_message TEXT
);
