"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, CheckCircle2, Lock, Mail } from "lucide-react";
import { ResumintLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/motion";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "auth_callback_failed"
      ? "The authentication link expired or was invalid. Please sign in again."
      : null
  );
  const [message, setMessage] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      setError(
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr) {
        setError(authErr.message);
        return;
      }

      const safeNext = nextPath.startsWith("/") ? nextPath : "/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      setError(
        "Supabase is not configured. Configure environment variables to send password reset emails."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo }
      );
      if (resetErr) {
        setError(resetErr.message);
        return;
      }
      setMessage(
        "Password reset instructions have been sent to your email address."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to request a password reset."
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
          href="/register"
          className="text-sm font-medium text-[#203A5C] hover:text-[#356AE6]"
        >
          Create account
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <PageTransition className="w-full max-w-md">
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-7 sm:p-8 shadow-[0_1px_3px_rgba(20,36,58,0.05)]">
            <div className="mb-6">
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#356AE6]">
                {mode === "login" ? "Account Access" : "Account Recovery"}
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-bold text-[#14243A]">
                {mode === "login" ? "Sign in to RESUMINT AI" : "Reset your password"}
              </h1>
              <p className="mt-1 text-sm text-[#667085]">
                {mode === "login"
                  ? "Access your private resume refinement workspace."
                  : "Enter your email address to receive a password reset link."}
              </p>
            </div>

            {!configured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#FEDF89] bg-[#FFFAEB] px-3.5 py-2.5 text-xs text-[#B56E14]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Supabase credentials are missing. Copy{" "}
                  <code className="font-mono font-semibold">.env.example</code>{" "}
                  to <code className="font-mono font-semibold">.env.local</code>{" "}
                  and configure your project keys to enable sign-in.
                </span>
              </div>
            )}

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="mb-5 flex items-start gap-2.5 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2.5 text-sm text-[#16845B]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            )}

            <form
              onSubmit={mode === "login" ? handleLogin : handleForgotPassword}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#182230] mb-1.5"
                >
                  Work or Personal Email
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

              {mode === "login" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="password"
                      className="block text-xs font-semibold text-[#182230]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setError(null);
                        setMessage(null);
                      }}
                      className="text-xs font-medium text-[#356AE6] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-10 rounded-md border border-[#E4E7EC] bg-white pl-9 pr-3 text-sm text-[#182230] placeholder:text-[#98A2B3] focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full mt-2"
                loading={loading}
              >
                {mode === "login" ? "Sign In" : "Send Reset Link"}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E4E7EC] text-center text-sm text-[#667085]">
              {mode === "login" ? (
                <>
                  New to RESUMINT AI?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-[#14243A] hover:text-[#356AE6]"
                  >
                    Create an account
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setMessage(null);
                  }}
                  className="font-semibold text-[#14243A] hover:text-[#356AE6] cursor-pointer"
                >
                  Back to sign in
                </button>
              )}
            </div>
          </div>
        </PageTransition>
      </main>

      <footer className="py-5 text-center text-xs text-[#667085]">
        &copy; {new Date().getFullYear()} RESUMINT AI &middot; Private &amp;
        Encrypted Workspace
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
