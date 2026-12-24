"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handlePasswordResetEmail() {
    setError(null);
    setMessage(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured.");
      return;
    }
    setResetLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user?.email) {
        setError("Could not determine your email address.");
        return;
      }
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        user.email,
        { redirectTo: `${window.location.origin}/reset-password` }
      );
      if (resetErr) {
        setError(resetErr.message);
        return;
      }
      setMessage(
        `A password reset link has been sent to ${user.email}.`
      );
    } finally {
      setResetLoading(false);
    }
  }

  async function handleDeleteAccount() {
    if (confirmText.trim() !== "DELETE") {
      setError('Type "DELETE" exactly to confirm permanent account deletion.');
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to delete account data.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while deleting your account.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AppShell pageTitle="Settings & Privacy">
      <PageTransition className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#14243A]">
            Settings &amp; Privacy
          </h2>
          <p className="mt-0.5 text-sm text-[#667085]">
            Review data privacy protections, security controls, and account
            deletion options.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#D64545]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {message && (
          <div className="flex items-center gap-2 rounded-md border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-3 text-sm text-[#16845B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Privacy Guarantees */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4.5 w-4.5 text-[#16845B]" />
              <CardTitle>Data Privacy &amp; Isolation</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[#475467]">
            <div className="flex items-start gap-3 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3.5">
              <Lock className="h-4 w-4 text-[#14243A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#182230]">
                  Private Document Storage
                </p>
                <p className="text-xs text-[#667085] mt-0.5">
                  Original PDFs and exported PDF/DOCX files reside in private
                  storage buckets scoped strictly to your user ID. Public access
                  is disabled.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3.5">
              <ShieldCheck className="h-4 w-4 text-[#14243A] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#182230]">
                  Row Level Security (RLS)
                </p>
                <p className="text-xs text-[#667085] mt-0.5">
                  Every database record (resumes, analysis reports, refined
                  drafts, and download history) is protected by Supabase
                  PostgreSQL RLS policies enforcing authenticated ownership.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security / Password */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4.5 w-4.5 text-[#14243A]" />
              <CardTitle>Password &amp; Authentication</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#182230]">
                Change Account Password
              </p>
              <p className="text-xs text-[#667085] mt-0.5">
                Receive a secure password reset link at your registered email
                address.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              loading={resetLoading}
              onClick={handlePasswordResetEmail}
            >
              Send Reset Link
            </Button>
          </CardContent>
        </Card>

        {/* Danger Zone: Account Deletion */}
        <Card className="border-[#FECDCA]">
          <CardHeader className="border-[#FECDCA] bg-[#FEF3F2]/60">
            <div className="flex items-center gap-2">
              <Trash2 className="h-4.5 w-4.5 text-[#D64545]" />
              <CardTitle className="text-[#D64545]">
                Delete Account &amp; All Data
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-[#475467]">
              This permanently removes your uploaded PDFs, extracted resume
              text, AI analysis reports, refined resumes, exported files, and
              download history. This action cannot be reversed.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder='Type "DELETE" to confirm'
                className="flex-1 h-10 rounded-md border border-[#FECDCA] bg-white px-3 text-sm focus:border-[#D64545] focus:outline-none"
              />
              <Button
                variant="danger"
                loading={deleting}
                disabled={confirmText.trim() !== "DELETE"}
                onClick={handleDeleteAccount}
              >
                <Trash2 className="h-4 w-4" />
                Permanently Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </PageTransition>
    </AppShell>
  );
}
