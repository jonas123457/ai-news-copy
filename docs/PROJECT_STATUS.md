# Project Status

> ⚠️ **AI: This is the ONLY status document. Update this file, do not create new ones!**

## 🎯 Project Overview

| Field | Value |
|-------|-------|
| **Project Idea** | AI News Hub + Friday Tech Talk Generator — ranked AI developments, weekly summaries, and auto-generated 5-minute PowerPoint briefings |
| **User Level** | developer |
| **Created** | 2026-02-07 |
| **Last Updated** | 2026-08-19 11:20 |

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
- Local smoke test pending: Docker Desktop was not running on this machine.

---

## 📝 Session History

### Latest Session

**Date**: 2026-08-17 18:40

**Summary**: Built the complete AI News Hub MVP (hub UI, news pipeline, scoring, Friday briefing PPTX).

**Next Steps**: Local `docker compose up --build`, then add myGenAssist keys and `git push` to deploy.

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
