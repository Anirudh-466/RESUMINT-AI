"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Lock, Mail, User } from "lucide-react";
import { ResumintLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/motion";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!configured) {
      setError(
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { name: name.trim() },
          emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/dashboard`,
        },
      });

      if (signUpErr) {
        setError(signUpErr.message);
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccess(
          "Your account has been created. Please verify your email address using the link we sent before signing in."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account right now."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-between">
      <header className="h-16 border-b border-[#E4E7EC] bg-white px-4 sm:px-8 flex items-center justify-between">
        <ResumintLogo href="/" />
        <Link
          href="/login"
          className="text-sm font-medium text-[#203A5C] hover:text-[#356AE6]"
        >
          Sign in
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <PageTransition className="w-full max-w-md">
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-7 sm:p-8 shadow-[0_1px_3px_rgba(20,36,58,0.05)]">
            <div className="mb-6">
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#356AE6]">
                Get Started
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-bold text-[#14243A]">
                Create your account
              </h1>
              <p className="mt-1 text-sm text-[#667085]">
                Start refining your resume in a private, corporate-grade
                workspace.
              </p>
            </div>

            {!configured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#FEDF89] bg-[#FFFAEB] px-3.5 py-2.5 text-xs text-[#B56E14]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Supabase credentials are missing. Copy{" "}
                  <code className="font-mono font-semibold">.env.example</code>{" "}
                  to <code className="font-mono font-semibold">.env.local</code>{" "}
                  to enable registration.
                </span>
              </div>
            )}

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2.5 text-sm text-[#16845B]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold text-[#182230] mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white pl-9 pr-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#182230] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white pl-9 pr-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#182230] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white pl-9 pr-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-semibold text-[#182230] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white pl-9 pr-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full mt-2"
                loading={loading}
              >
                Create Account
              </Button>
            </form>

            <p className="mt-4 text-[11px] leading-relaxed text-[#667085] text-center">
              By registering, you agree to our{" "}
              <Link href="/terms" className="underline hover:text-[#14243A]">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline hover:text-[#14243A]">
                Privacy Policy
              </Link>
              .
            </p>

            <div className="mt-6 pt-5 border-t border-[#E4E7EC] text-center text-sm text-[#667085]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#14243A] hover:text-[#356AE6]"
              >
                Sign in
              </Link>
            </div>
          </div>
        </PageTransition>
      </main>

      <footer className="py-5 text-center text-xs text-[#667085]">
        &copy; {new Date().getFullYear()} RESUMINT AI &middot; Less Noise. More
        Impact.
      </footer>
    </div>
  );
}
