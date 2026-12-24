-- ============================================================
-- RESUMINT AI — Supabase PostgreSQL Schema & RLS Policies
-- ============================================================
-- Run this SQL inside your Supabase SQL Editor.
-- Creates: users, resumes, resume_analysis, refined_resumes,
--          download_history, private storage buckets & RLS policies.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. USERS PROFILE TABLE (linked to auth.users)
-- ------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;

drop policy if exists "Users can view own profile" on public.users;
create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

drop policy if exists "Users can delete own profile" on public.users;
create policy "Users can delete own profile"
  on public.users for delete
  using (auth.uid() = id);

-- Automatically create a public.users record on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do update
    set email = excluded.email,
        name = coalesce(nullif(excluded.name, ''), public.users.name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 2. RESUMES TABLE
-- ------------------------------------------------------------
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  original_filename text not null,
  original_file_path text not null,
  file_size_bytes integer not null default 0,
  extracted_text text,
  target_role text,
  target_company text,
  job_description text,
  upload_date timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  processing_status text not null default 'uploaded'
    check (processing_status in (
      'uploaded', 'extracting', 'analyzing', 'analyzed',
      'refining', 'refined', 'completed', 'failed'
    )),
  error_message text
);

create index if not exists idx_resumes_user_id on public.resumes (user_id);
create index if not exists idx_resumes_upload_date on public.resumes (upload_date desc);

alter table public.resumes enable row level security;

drop policy if exists "Users can view own resumes" on public.resumes;
create policy "Users can view own resumes"
  on public.resumes for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own resumes" on public.resumes;
create policy "Users can insert own resumes"
  on public.resumes for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own resumes" on public.resumes;
create policy "Users can update own resumes"
  on public.resumes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own resumes" on public.resumes;
create policy "Users can delete own resumes"
  on public.resumes for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 3. RESUME_ANALYSIS TABLE
-- ------------------------------------------------------------
create table if not exists public.resume_analysis (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null unique references public.resumes (id) on delete cascade,
  quality_assessment jsonb not null default '{}'::jsonb,
  repetition_report jsonb not null default '[]'::jsonb,
  grammar_report jsonb not null default '[]'::jsonb,
  structural_report jsonb not null default '{}'::jsonb,
  improvement_suggestions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_resume_analysis_resume_id on public.resume_analysis (resume_id);

alter table public.resume_analysis enable row level security;

drop policy if exists "Users can view own analysis" on public.resume_analysis;
create policy "Users can view own analysis"
  on public.resume_analysis for select
  using (
    exists (
      select 1 from public.resumes r
      where r.id = resume_analysis.resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own analysis" on public.resume_analysis;
create policy "Users can insert own analysis"
  on public.resume_analysis for insert
  with check (
    exists (
      select 1 from public.resumes r
      where r.id = resume_analysis.resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own analysis" on public.resume_analysis;
create policy "Users can update own analysis"
  on public.resume_analysis for update
  using (
    exists (
      select 1 from public.resumes r
      where r.id = resume_analysis.resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete own analysis" on public.resume_analysis;
create policy "Users can delete own analysis"
  on public.resume_analysis for delete
  using (
    exists (
      select 1 from public.resumes r
      where r.id = resume_analysis.resume_id and r.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- 4. REFINED_RESUMES TABLE
-- ------------------------------------------------------------
create table if not exists public.refined_resumes (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null unique references public.resumes (id) on delete cascade,
  refined_content jsonb not null default '{}'::jsonb,
  selected_template text not null default 'corporate-professional'
    check (selected_template in (
      'corporate-professional', 'ats-classic', 'modern-executive'
    )),
  pdf_file_path text,
  docx_file_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_refined_resumes_resume_id on public.refined_resumes (resume_id);

alter table public.refined_resumes enable row level security;

drop policy if exists "Users can view own refined resumes" on public.refined_resumes;
create policy "Users can view own refined resumes"
  on public.refined_resumes for select
  using (
    exists (
      select 1 from public.resumes r
      where r.id = refined_resumes.resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own refined resumes" on public.refined_resumes;
create policy "Users can insert own refined resumes"
  on public.refined_resumes for insert
  with check (
    exists (
      select 1 from public.resumes r
      where r.id = refined_resumes.resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own refined resumes" on public.refined_resumes;
create policy "Users can update own refined resumes"
  on public.refined_resumes for update
  using (
    exists (
      select 1 from public.resumes r
      where r.id = refined_resumes.resume_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete own refined resumes" on public.refined_resumes;
create policy "Users can delete own refined resumes"
  on public.refined_resumes for delete
  using (
    exists (
      select 1 from public.resumes r
      where r.id = refined_resumes.resume_id and r.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- 5. DOWNLOAD HISTORY TABLE (optional audit log for user)
-- ------------------------------------------------------------
create table if not exists public.download_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  resume_id uuid not null references public.resumes (id) on delete cascade,
  format text not null check (format in ('pdf', 'docx')),
  template_id text not null,
  downloaded_at timestamptz not null default now()
);

create index if not exists idx_download_history_user_id on public.download_history (user_id);

alter table public.download_history enable row level security;

drop policy if exists "Users can view own downloads" on public.download_history;
create policy "Users can view own downloads"
  on public.download_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own downloads" on public.download_history;
create policy "Users can insert own downloads"
  on public.download_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own downloads" on public.download_history;
create policy "Users can delete own downloads"
  on public.download_history for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 6. UPDATED_AT TRIGGER
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

drop trigger if exists trg_resumes_updated_at on public.resumes;
create trigger trg_resumes_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

drop trigger if exists trg_refined_resumes_updated_at on public.refined_resumes;
create trigger trg_refined_resumes_updated_at
  before update on public.refined_resumes
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 7. PRIVATE STORAGE BUCKETS & POLICIES
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('resumes-original', 'resumes-original', false, 10485760, array['application/pdf']),
  ('resumes-exported', 'resumes-exported', false, 15728640, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ])
on conflict (id) do nothing;

-- Original resumes bucket policies (scoped to folder = auth.uid())
drop policy if exists "Users can upload own original resumes" on storage.objects;
create policy "Users can upload own original resumes"
  on storage.objects for insert
  with check (
    bucket_id = 'resumes-original'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can read own original resumes" on storage.objects;
create policy "Users can read own original resumes"
  on storage.objects for select
  using (
    bucket_id = 'resumes-original'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own original resumes" on storage.objects;
create policy "Users can delete own original resumes"
  on storage.objects for delete
  using (
    bucket_id = 'resumes-original'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Exported resumes bucket policies (scoped to folder = auth.uid())
drop policy if exists "Users can upload own exported resumes" on storage.objects;
create policy "Users can upload own exported resumes"
  on storage.objects for insert
  with check (
    bucket_id = 'resumes-exported'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can read own exported resumes" on storage.objects;
create policy "Users can read own exported resumes"
  on storage.objects for select
  using (
    bucket_id = 'resumes-exported'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own exported resumes" on storage.objects;
create policy "Users can update own exported resumes"
  on storage.objects for update
  using (
    bucket_id = 'resumes-exported'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own exported resumes" on storage.objects;
create policy "Users can delete own exported resumes"
  on storage.objects for delete
  using (
    bucket_id = 'resumes-exported'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
