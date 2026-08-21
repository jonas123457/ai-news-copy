# Project Status

> ⚠️ **AI: This is the ONLY status document. Update this file, do not create new ones!**

## 🎯 Project Overview

| Field | Value |
|-------|-------|
| **Project Idea** | AI News Hub + Friday Tech Talk Generator — ranked AI developments, weekly summaries, and auto-generated 5-minute PowerPoint briefings |
| **User Level** | developer |
| **Created** | 2026-02-07 |
| **Last Updated** | 2026-08-21 13:20 |

## 🏗️ Current Stack

| Component | Status | Details |
|-----------|--------|---------|
| **Frontend** | ✅ Complete | React + Vite + TypeScript + Tailwind. Apple-inspired hub with React Bits-style aurora, spotlight cards, and motion. |
| **Backend** | ✅ Complete | Node.js Express on 3000. RSS pipeline, scoring, MGA summaries, pptxgenjs briefings. |
| **Database** | ✅ Complete | PostgreSQL. articles, briefings, briefing_articles, weekly_summaries, pipeline_runs. |

## 🚀 Deployment Status

| Field | Value |
|-------|-------|
| **Status** | ⬜ Not deployed |
| **URL** | _Will be: https://dd-ainews.vibe.intranet.cnb_ |
| **Last Deploy** | - |

---

## ✅ Completed Tasks

- [x] MVP architecture: React/Vite frontend, Express backend, PostgreSQL (2026-08-17)
- [x] Article + briefing schema and parameterized APIs (2026-08-17)
- [x] Daily RSS pipeline with scoring and optional MGA enrichment (2026-08-17)
- [x] Friday Tech Talk PowerPoint generator (5 slides) saved under /data/briefings (2026-08-17)
- [x] Landing page: This Week, Top Stories, feed filters, briefing, archive (2026-08-17)
- [x] Visual refresh: Apple-inspired type/layout + React Bits-style aurora, spotlight, blur-fade (2026-08-19)
- [x] Local Docker Compose smoke test: frontend, backend, and PostgreSQL healthy (2026-08-21)

## 🔄 Currently In Progress

_Nothing in progress._

## 📋 Planned / Discussed

- Internal SharePoint / newsletter sources (INTERNAL badge already in the model)
- LinkedIn thought-leader posts via an approved whitelist only (no scrape)
- Wire `APP_SECRET_1` / `APP_API_KEY` / `APP_SECRET_2` for myGenAssist summaries in production

## ⚠️ Known Issues

- Next.js / Prisma / Server Actions were requested but are not allowed on this platform. Implemented as React+Vite, `pg`, and Express routes.
- RSS feeds that 404 are skipped; seed stories keep the hub usable on first boot.
- LLM enrichment degrades to heuristic summaries when `SECRET_1` + `API_KEY` are unset.
- nginx logs a harmless warning that the `user` directive is ignored for the non-root master process.

---

## 📝 Session History

### Latest Session

**Date**: 2026-08-21 13:20

**Summary**: Started the local Docker Compose stack and completed the smoke test. Frontend, backend, and PostgreSQL are healthy.

**Next Steps**: Review the running app at the Codespaces URL, then add myGenAssist keys and `git push` to deploy.

### Session - 2026-08-21 13:20

**What was done**:
- Built and started the frontend, backend, and PostgreSQL containers with Docker Compose
- Verified frontend HTTP 200 and backend `/health` response `{"status":"ok"}`
- Opened the running app at the Codespaces URL

**Issues encountered**:
- None

**Next steps discussed**:
- Review the running app
- Add MGA secrets for richer summaries
- Deploy with `git push`

### Session - 2026-08-19 15:30

**What was done**:
- Built and started the frontend, backend, and PostgreSQL containers with Docker Compose
- Verified frontend HTTP 200 and backend `/health` response `{"status":"ok"}`

**Issues encountered**:
- nginx reports a harmless non-root `user` directive warning

**Next steps discussed**:
- Review the running app at the local Codespaces URL
- Add MGA secrets for richer summaries
- Deploy with `git push`

### Session - 2026-08-17 18:40

**What was done**:
- Scaffolded frontend, backend, and PostgreSQL
- Implemented landing hub, article detail, briefing archive
- Implemented RSS ingest, ranking, weekly summary, PPTX generation

**Issues encountered**:
- Requested Next.js stack is incompatible with nginx static hosting

**Next steps discussed**:
- Test locally at http://localhost:8080
- Add MGA secrets for richer summaries
- Deploy with git push
