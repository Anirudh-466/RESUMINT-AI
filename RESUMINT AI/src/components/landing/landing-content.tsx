"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CopyCheck,
  Download,
  FileSearch,
  FileText,
  GitCompareArrows,
  Layers,
  Menu,
  ShieldCheck,
  Sparkles,
  Type,
  X,
} from "lucide-react";
import { ResumintLogo } from "@/components/brand/logo";
import { SubtleReveal } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    number: "01",
    title: "Upload",
    description:
      "Upload your existing resume in PDF format. Files are validated and stored securely in private storage.",
  },
  {
    number: "02",
    title: "Analyse",
    description:
      "Our AI evaluates content quality, structure, repetition, grammar, professional relevance, and readability.",
  },
  {
    number: "03",
    title: "Refine",
    description:
      "Unnecessary content is filtered and important experience is professionally improved without altering facts.",
  },
  {
    number: "04",
    title: "Export",
    description:
      "Review side-by-side changes, select a corporate template, and download in PDF or DOCX format.",
  },
];

const FEATURES = [
  {
    icon: FileSearch,
    title: "Intelligent Resume Analysis",
    description:
      "Comprehensive editorial evaluation covering clarity, relevance, section placement, and content density.",
  },
  {
    icon: CopyCheck,
    title: "Repetition Detection",
    description:
      "Identifies duplicate bullet points, repeated skills, overlapping project descriptions, and redundant phrasing.",
  },
  {
    icon: Type,
    title: "Professional Language Refinement",
    description:
      "Corrects grammatical mistakes, replaces informal wording, and strengthens weak statements while keeping facts intact.",
  },
  {
    icon: Sparkles,
    title: "Content Optimization",
    description:
      "Converts lengthy paragraphs into concise, action-oriented bullet points that communicate real impact quickly.",
  },
  {
    icon: ShieldCheck,
    title: "ATS-Friendly Formatting",
    description:
      "Promotes standard headings, clean hierarchy, and selectable single-column text structures without cluttered graphics.",
  },
  {
    icon: Layers,
    title: "Skills Organization",
    description:
      "Groups existing technical skills and core competencies into coherent, scannable categories.",
  },
  {
    icon: Download,
    title: "Document Export",
    description:
      "Exports clean, multi-page A4 documents with selectable text in both PDF and editable DOCX formats.",
  },
  {
    icon: GitCompareArrows,
    title: "Before-and-After Comparison",
    description:
      "Inspect every single edit side-by-side with full control to accept changes, edit manually, or restore originals.",
  },
];

export function LandingContent() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#182230] flex flex-col">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <ResumintLogo href="/" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#667085]">
            <a href="#home" className="hover:text-[#14243A] transition-colors">
              Home
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#14243A] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="hover:text-[#14243A] transition-colors"
            >
              Features
            </a>
            <a href="#about" className="hover:text-[#14243A] transition-colors">
              About
            </a>
            <Link
              href="/login"
              className="hover:text-[#14243A] transition-colors"
            >
              Sign In
            </Link>
            <Link href="/register">
              <Button size="sm" variant="primary">
                Get Started
              </Button>
            </Link>
          </nav>

          <button
            className="md:hidden p-1.5 rounded-md border border-[#E4E7EC] text-[#182230]"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E4E7EC] bg-white px-4 py-4 space-y-3 text-sm font-medium">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1 text-[#182230]"
            >
              Home
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1 text-[#182230]"
            >
              How It Works
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1 text-[#182230]"
            >
              Features
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1 text-[#182230]"
            >
              About
            </a>
            <div className="flex items-center gap-3 pt-2 border-t border-[#E4E7EC]">
              <Link href="/login" className="flex-1">
                <Button variant="outline" className="w-full" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="flex-1">
                <Button variant="primary" className="w-full" size="sm">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="home" className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E4E7EC] bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] px-3 py-1 text-xs font-semibold tracking-[0.08em] uppercase text-[#203A5C] mb-6">
                  <span>Less Noise. More Impact.</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.12] tracking-[-0.025em] text-[#14243A]">
                  Your Experience Deserves a Better Presentation.
                </h1>

                <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#667085] max-w-xl">
                  Refine your existing resume with intelligent AI-powered
                  editing. Remove unnecessary content, improve professional
                  language and present your qualifications with clarity.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link href="/register">
                    <Button variant="primary" size="lg">
                      Refine Your Resume
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <a href="#features">
                    <Button variant="outline" size="lg">
                      Explore Features
                    </Button>
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#667085]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#16845B]" />
                    Zero fabricated facts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#16845B]" />
                    Private document storage
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-[#16845B]" />
                    PDF &amp; DOCX export
                  </span>
                </div>
              </div>

              {/* Realistic Document Transformation Visual */}
              <div className="lg:col-span-6">
                <div className="rounded-lg border border-[#E4E7EC] bg-[#F5F7FA] p-4 sm:p-6">
                  <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.06em] uppercase text-[#667085] mb-4">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-[#667085]" />
                      Original Resume
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#356AE6]" />
                    <span className="inline-flex items-center gap-1.5 text-[#2856C4]">
                      <FileSearch className="h-3.5 w-3.5" />
                      AI Analysis
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#16845B]" />
                    <span className="inline-flex items-center gap-1.5 text-[#16845B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Refined Resume
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
                    {/* Original Document Snippet */}
                    <div className="sm:col-span-5 rounded-md border border-[#E4E7EC] bg-white p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E4E7EC]">
                          <span className="text-[11px] font-semibold text-[#667085]">
                            DRAFT_v2.pdf
                          </span>
                          <span className="rounded bg-[#FEF3F2] px-1.5 py-0.5 text-[9px] font-semibold text-[#D64545]">
                            BEFORE
                          </span>
                        </div>
                        <div className="space-y-2.5 text-[11px] leading-relaxed text-[#667085]">
                          <p className="rounded bg-[#FFFAEB] border-l-2 border-[#D98A22] px-2 py-1 text-[#475467]">
                            Responsible for working on the backend APIs and also
                            helped the team with database queries and fixing
                            bugs every day.
                          </p>
                          <p className="rounded bg-[#FEF3F2] border-l-2 border-[#D64545] px-2 py-1 line-through decoration-[#D64545]/60 text-[#667085]">
                            Worked on backend API endpoints and bug fixing.
                          </p>
                          <p className="text-[10px] text-[#98A2B3]">
                            Skills: Python, SQL, Git, Python, teamwork, hard
                            worker, MS Word...
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-[#E4E7EC] text-[10px] text-[#667085]">
                        Verbose · Duplicate bullet · Mixed skills
                      </div>
                    </div>

                    {/* Refined Document Snippet */}
                    <div className="sm:col-span-7 rounded-md border border-[#14243A]/20 bg-white p-4 shadow-[0_6px_18px_rgba(20,36,58,0.07)] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2.5 mb-3 border-b-2 border-[#14243A]">
                          <div>
                            <p className="font-display text-xs font-bold text-[#14243A]">
                              A. SHARMA
                            </p>
                            <p className="text-[9.5px] text-[#667085]">
                              Backend Software Developer
                            </p>
                          </div>
                          <span className="rounded bg-[#ECFDF3] border border-[#ABEFC6] px-1.5 py-0.5 text-[9px] font-semibold text-[#16845B]">
                            REFINED
                          </span>
                        </div>

                        <p className="text-[9px] font-bold tracking-[0.08em] uppercase text-[#14243A] mb-1">
                          Work Experience
                        </p>
                        <ul className="list-disc pl-3.5 space-y-1.5 text-[11px] leading-relaxed text-[#182230]">
                          <li>
                            Developed and maintained backend APIs, optimized
                            database queries, and resolved production defects.
                          </li>
                          <li>
                            Collaborated with engineering teammates to sustain
                            reliable daily service operations.
                          </li>
                        </ul>

                        <p className="text-[9px] font-bold tracking-[0.08em] uppercase text-[#14243A] mt-3 mb-1">
                          Technical Skills
                        </p>
                        <p className="text-[10.5px] text-[#182230]">
                          <strong className="font-semibold">Languages:</strong>{" "}
                          Python, SQL{" "}
                          <span className="text-[#CBD5E1] mx-1">|</span>
                          <strong className="font-semibold">Tools:</strong> Git
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#E4E7EC] flex items-center justify-between text-[10px] text-[#16845B] font-medium">
                        <span>Concise · Deduplicated · Structured</span>
                        <span>A4 Ready</span>
                      </div>
                    </div>
                  </div>

                  {/* Editorial pipeline bar */}
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded border border-[#E4E7EC] bg-white px-2.5 py-2">
                      <p className="text-[10px] font-semibold text-[#182230]">
                        Repetition Flagged
                      </p>
                      <p className="text-[10px] text-[#667085]">
                        Duplicate entries merged
                      </p>
                    </div>
                    <div className="rounded border border-[#E4E7EC] bg-white px-2.5 py-2">
                      <p className="text-[10px] font-semibold text-[#182230]">
                        Language Edited
                      </p>
                      <p className="text-[10px] text-[#667085]">
                        Clear corporate tone
                      </p>
                    </div>
                    <div className="rounded border border-[#E4E7EC] bg-white px-2.5 py-2">
                      <p className="text-[10px] font-semibold text-[#182230]">
                        Facts Preserved
                      </p>
                      <p className="text-[10px] text-[#667085]">
                        No invented claims
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 lg:py-22 border-b border-[#E4E7EC]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SubtleReveal>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#356AE6]">
                  Structured Workflow
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14243A]">
                  How It Works
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#667085]">
                  Designed around improving your existing document—not starting
                  from a blank template.
                </p>
              </div>
            </SubtleReveal>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {STEPS.map((step, i) => (
                <SubtleReveal key={step.number} delay={i * 0.05}>
                  <div className="h-full rounded-lg border border-[#E4E7EC] bg-white p-6 flex flex-col">
                    <span className="font-mono text-xs font-bold tracking-[0.1em] text-[#356AE6]">
                      STEP {step.number}
                    </span>
                    <h3 className="mt-3 font-display text-lg font-semibold text-[#14243A]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                      {step.description}
                    </p>
                  </div>
                </SubtleReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 lg:py-22 bg-white border-b border-[#E4E7EC]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SubtleReveal>
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#356AE6]">
                  Editorial Capabilities
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14243A]">
                  Built Like a Senior Resume Editor
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#667085]">
                  Every stage focuses on clarity, accuracy, hierarchy, and
                  company-ready document quality.
                </p>
              </div>
            </SubtleReveal>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {FEATURES.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <SubtleReveal key={feat.title} delay={i * 0.03}>
                    <div className="h-full rounded-lg border border-[#E4E7EC] bg-[#F5F7FA]/55 p-5 hover:bg-white hover:border-[#C7D7FE] transition-colors">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E4E7EC] bg-white text-[#14243A]">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="mt-4 font-display text-[15px] font-semibold text-[#182230]">
                        {feat.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">
                        {feat.description}
                      </p>
                    </div>
                  </SubtleReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section id="about" className="py-16 lg:py-22 border-b border-[#E4E7EC]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-lg border border-[#E4E7EC] bg-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#16845B]">
                  Editorial Integrity
                </p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#14243A]">
                  Professional Presentation. Authentic Information.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#667085]">
                  RESUMINT improves how your experience is presented without
                  changing the facts behind it. We never invent job titles,
                  metrics, skills, or credentials—and any ambiguous detail is
                  flagged for your direct review.
                </p>
              </div>
              <div className="lg:col-span-5 space-y-3">
                {[
                  "Never fabricates experience, metrics, or skills",
                  "Preserves original meaning and employment timelines",
                  "Gives you full edit and restore control before export",
                  "Private user-scoped storage with permanent deletion",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-3 rounded-md border border-[#E4E7EC] bg-[#F5F7FA] px-4 py-3 text-sm text-[#182230]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#16845B] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-[#14243A] text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#93B4F5]">
              Upload. Refine. Impress.
            </p>
            <h2 className="mt-3 font-display text-2xl sm:text-4xl font-bold">
              Make Every Line of Your Resume Count.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75 max-w-xl mx-auto">
              Upload your current PDF resume and receive a structured analysis,
              refined corporate draft, side-by-side comparison, and print-ready
              exports.
            </p>
            <div className="mt-8">
              <Link href="/register">
                <Button variant="accent" size="lg">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E4E7EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <ResumintLogo showTagline />
            <p className="mt-2.5 text-xs text-[#667085]">
              &copy; {new Date().getFullYear()} RESUMINT AI. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#667085]">
            <a href="#about" className="hover:text-[#14243A]">
              About RESUMINT
            </a>
            <a href="#features" className="hover:text-[#14243A]">
              Features
            </a>
            <Link href="/privacy" className="hover:text-[#14243A]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#14243A]">
              Terms of Service
            </Link>
            <a
              href="mailto:support@resumintai.app"
              className="hover:text-[#14243A]"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
