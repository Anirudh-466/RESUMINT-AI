# Deployment & Operations Guide

RESUMINT AI supports **two deployment modes** from the same GitHub repository.

---

## Option 1: GitHub Pages (Instant, Free, Zero Backend)

Deploys the standalone interactive website (`index.html` + `assets/`) where users can paste/upload text, run rule-based editorial analysis, compare edits side-by-side, switch between all 3 A4 templates, and export PDF / Word (`.doc`) / `.txt` / JSON backup directly in their browser.

### Steps
1. Push this repository to GitHub on branch `main`:
   ```bash
   git add .
   git commit -m "Initial RESUMINT AI release"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. Open your repository on GitHub → **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Go to the **Actions** tab and run **Deploy Static Site to GitHub Pages** (it also runs automatically on every push to `main` touching `index.html`, `assets/`, etc.).
5. Your site will be live at `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`.

---

## Option 2: Full-Stack Next.js App (Auth, Storage & Gemini AI)

Enables user authentication, private PDF storage, server-side `unpdf` extraction, Google Gemini AI analysis & refinement, and server-generated `pdf-lib` / `docx` exports.

### 1. Provision Supabase
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Auth → URL Configuration**, add:
   - **Site URL**: `http://localhost:3000` (and your production URL)
   - **Redirect URLs**:
     - `http://localhost:3000/api/auth/callback`
     - `http://localhost:3000/reset-password`

### 2. Run Locally
```bash
npm install
cp .env.example .env.local
```
Fill in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
Then start the server:
```bash
npm run dev
```

### 3. Deploy to Vercel
1. Import your GitHub repository into [Vercel](https://vercel.com).
2. Add the same environment variables from `.env.example` in **Project Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_APP_URL` to your Vercel domain.
4. Click **Deploy**.
