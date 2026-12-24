# RESUMINT AI

**Less Noise. More Impact.**

An AI-powered resume refinement and professionalization platform built with **zero fabrication** as a core principle: it improves how existing resumes are presented without ever inventing experience, titles, metrics, skills, or credentials.

This repository is **GitHub-ready** and supports **two operating modes**:

| Mode | What You Need | What Works |
| --- | --- | --- |
| **Standalone / GitHub Pages (`index.html`)** | Just a browser (or GitHub Pages) | Instant landing page, file/text workspace, rule-based repetition & phrasing analysis, before-and-after diff with accept/restore, 3 live A4 templates, live editor, Print/PDF, Word (`.doc`), `.txt` & JSON export. Runs 100% locally in your browser. |
| **Full-Stack Next.js App (`src/`)** | Node.js + Supabase + Gemini API | Full authentication, private PDF storage with RLS, `unpdf` extraction, Gemini AI analysis & refinement, persistent dashboard & history, native `pdf-lib` & `docx` server exports. |

---

## Quick Start

### Option A — Open Instantly (Static Website)
Double-click [`index.html`](index.html) to open the working site directly in your browser, **or** deploy it automatically via **GitHub Actions → GitHub Pages** (see [`DEPLOYMENT.md`](DEPLOYMENT.md)).

### Option B — Run Full-Stack Next.js Locally
```bash
npm install
cp .env.example .env.local
# Fill in Supabase & GEMINI_API_KEY values in .env.local
# Run supabase/schema.sql in your Supabase SQL Editor
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

> **Windows PowerShell tip:** If `npm` is blocked by execution policy, use `npm.cmd install` and `npm.cmd run dev`.

---

## Templates

- **Template 01 — Corporate Professional**: Minimal typography, navy accent hierarchy, balanced spacing.
- **Template 02 — ATS Classic**: Strict single-column serif layout, standard headings, plain formatting.
- **Template 03 — Modern Executive**: Refined navy header banner, crisp section separation, executive hierarchy.

---

## Repository Structure

```text
├── index.html                  # Standalone working website (GitHub Pages entry point)
├── 404.html                    # Custom 404 page for GitHub Pages
├── privacy.html / terms.html   # Static legal pages
├── favicon.svg                 # Crisp brand icon
├── site.webmanifest            # Web app manifest
├── robots.txt / .nojekyll      # SEO & GitHub Pages config
├── assets/
│   ├── styles.css              # Design system & A4 print stylesheet
│   └── app.js                  # Interactive analyzer, editor, diff & export engine
├── .github/
│   ├── workflows/ci.yml        # CI: typecheck, lint & Next.js production build
│   ├── workflows/pages.yml     # CD: automatic GitHub Pages deployment
│   ├── ISSUE_TEMPLATE/         # Bug & feature report templates
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml          # Automated dependency updates
├── src/                        # Full-stack Next.js App Router application
├── supabase/schema.sql         # PostgreSQL schema, triggers & RLS storage policies
├── DEPLOYMENT.md               # GitHub Pages & Vercel + Supabase setup guide
├── CONTRIBUTING.md             # Contribution guidelines
├── SECURITY.md                 # Security & disclosure policy
└── LICENSE                     # MIT License
```

---

## Full-Stack Routes (Next.js App)

1. `/` — Landing Page
2. `/login`, `/register`, `/reset-password` — Auth flows
3. `/dashboard` — Workspace (stats, search, document table)
4. `/upload` — PDF upload & validation (10 MB limit, optional role/company/JD)
5. `/resumes/[id]/analysis` — 8-section AI analysis report
6. `/resumes/[id]/refine` — AI refinement pipeline
7. `/resumes/[id]/preview` — Live A4 preview, template switcher & editor
8. `/resumes/[id]/compare` — Side-by-side comparison (accept/restore/edit)
9. `/resumes/[id]/download` — Multi-page PDF & editable DOCX export
10. `/profile`, `/settings`, `/privacy`, `/terms`

---

## Security

- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-side environment variables and never exposed to client bundles.
- Never commit `.env.local` to GitHub.
- See [`SECURITY.md`](SECURITY.md) for reporting vulnerabilities.

## License

Licensed under the [MIT License](LICENSE).
