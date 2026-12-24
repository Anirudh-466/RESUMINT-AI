import Link from "next/link";
import { ResumintLogo } from "@/components/brand/logo";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <header className="h-16 border-b border-[#E4E7EC] bg-white px-4 sm:px-8 flex items-center justify-between">
        <ResumintLogo href="/" />
        <Link href="/" className="text-sm font-medium text-[#203A5C] hover:text-[#356AE6]">
          Back to Home
        </Link>
      </header>
      <main className="flex-1 mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="rounded-lg border border-[#E4E7EC] bg-white p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#356AE6]">
              Legal &amp; Security
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#14243A]">
              Privacy Policy
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              RESUMINT AI is built around private document handling and strict user-level isolation.
            </p>
          </div>
          <section className="space-y-2 text-sm leading-relaxed text-[#475467]">
            <h2 className="font-display text-base font-semibold text-[#182230]">
              1. Document Privacy &amp; Access Control
            </h2>
            <p>
              Uploaded resumes and generated exports are stored inside private Supabase Storage buckets
              scoped strictly to your authenticated user ID. Database tables enforce Row Level Security (RLS)
              so no other user can view, modify, or download your files.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-[#475467]">
            <h2 className="font-display text-base font-semibold text-[#182230]">
              2. AI Processing Purpose
            </h2>
            <p>
              Extracted resume text is processed via the server-side Gemini API strictly to generate your
              requested analysis report and refined draft. Your resumes are not sold or used for unrelated purposes.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-[#475467]">
            <h2 className="font-display text-base font-semibold text-[#182230]">
              3. Permanent Deletion
            </h2>
            <p>
              You may permanently delete any uploaded resume, its analysis report, its exported files, or your
              entire account from the Dashboard or Settings page at any time.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
