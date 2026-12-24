# Contributing to RESUMINT AI

Thank you for helping improve RESUMINT AI. This repository supports two ways of running the platform:

1. **Standalone Static Site** (`index.html`, `assets/styles.css`, `assets/app.js`) — deployed via GitHub Pages.
2. **Full-Stack Next.js App** (`src/`, `supabase/`) — deployed via Vercel or any Node.js host with Supabase & Gemini API.

## Development Workflow

1. Fork the repository and create a branch:
   ```bash
   git checkout -b feat/your-change
   ```
2. Make your changes and test locally:
   - For static site changes: open `index.html` directly in your browser and test Upload/Paste, Analysis, Compare, Preview, and Export.
   - For Next.js app changes:
     ```bash
     npm install
     npm run typecheck
     npm run lint
     npm run build
     ```
3. Never commit secrets, `.env.local`, API keys, or personal resume PDFs.
4. Open a pull request using the PR template.

## Core Design Principles

- **Zero Fabrication:** Never invent skills, experience, dates, titles, or metrics on behalf of a user.
- **Privacy First:** Keep user data strictly isolated (browser-only in static mode; Supabase RLS in full-stack mode).
- **Corporate Clarity:** Keep the UI calm, structured, accessible, and print-ready.
