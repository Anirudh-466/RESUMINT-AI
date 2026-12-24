# Security Policy

## Reporting a Vulnerability

If you discover a security issue in RESUMINT AI, please do **not** open a public GitHub issue with sensitive details.

Instead, report it privately via GitHub Security Advisories (**Security → Report a vulnerability**) or contact the repository maintainers directly.

## Key Security Practices

- Never commit `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, or `GEMINI_API_KEY` to Git.
- In full-stack mode, `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-side environment variables.
- All database tables in `supabase/schema.sql` enforce Row Level Security (RLS) scoped to `auth.uid()`.
- In standalone static mode (`index.html`), all processing stays inside the user's browser with zero server uploads.
