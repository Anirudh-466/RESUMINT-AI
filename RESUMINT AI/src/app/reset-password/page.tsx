"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import { ResumintLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/motion";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateErr } = await supabase.auth.updateUser({
        password,
      });
      if (updateErr) {
        setError(updateErr.message);
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <header className="h-16 border-b border-[#E4E7EC] bg-white px-4 sm:px-8 flex items-center">
        <ResumintLogo href="/" />
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <PageTransition className="w-full max-w-md">
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-7 sm:p-8 shadow-xs">
            <h1 className="font-display text-2xl font-bold text-[#14243A]">
              Set a new password
            </h1>
            <p className="mt-1 text-sm text-[#667085] mb-6">
              Choose a strong password for your RESUMINT AI account.
            </p>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-3 py-2.5 text-sm text-[#D64545]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-3 text-sm text-[#16845B]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Password updated successfully. Redirecting to your
                    workspace...
                  </span>
                </div>
                <Link href="/dashboard">
                  <Button className="w-full">Go to Dashboard</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 rounded-md border border-[#E4E7EC] pl-9 pr-3 text-sm focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#182230] mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-[#98A2B3] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      className="w-full h-10 rounded-md border border-[#E4E7EC] pl-9 pr-3 text-sm focus:border-[#356AE6] focus:outline-none focus:ring-2 focus:ring-[#356AE6]/15"
                    />
                  </div>
                </div>
                <Button type="submit" loading={loading} className="w-full">
                  Update Password
                </Button>
              </form>
            )}
          </div>
        </PageTransition>
      </main>
    </div>
  );
}
