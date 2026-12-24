import Link from "next/link";
import { ResumintLogo } from "@/components/brand/logo";

export default function TermsPage() {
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
              Legal Terms
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[#14243A]">
              Terms of Service
            </h1>
          </div>
          <section className="space-y-2 text-sm leading-relaxed text-[#475467]">
            <h2 className="font-display text-base font-semibold text-[#182230]">
              1. Editorial Assistance &amp; User Verification
            </h2>
            <p>
              RESUMINT AI assists users in editing and structuring existing resume documents. Users retain full
              responsibility for verifying the factual accuracy of every statement, date, credential, and title
              prior to submitting applications.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-[#475467]">
            <h2 className="font-display text-base font-semibold text-[#182230]">
              2. No Hiring or ATS Guarantees
            </h2>
            <p>
              Document readability evaluations check standard corporate headings and plain-text clarity. RESUMINT AI
              does not guarantee interviews, hiring outcomes, or compatibility with every applicant tracking system.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-[#475467]">
            <h2 className="font-display text-base font-semibold text-[#182230]">
              3. Acceptable Use
            </h2>
            <p>
              Only upload documents you own or are authorized to process. Automated abuse, unauthorized access attempts,
              or uploading malicious files is prohibited.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
