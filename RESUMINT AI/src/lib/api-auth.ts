import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

export type ApiAuthResult =
  | {
      ok: true;
      supabase: SupabaseClient;
      user: User;
    }
  | {
      ok: false;
      response: NextResponse;
    };

export async function requireApiAuth(): Promise<ApiAuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment variables.",
        },
        { status: 503 }
      ),
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unable to initialize authentication service." },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required. Please sign in to continue." },
        { status: 401 }
      ),
    };
  }

  return { ok: true, supabase, user };
}

export async function ensureUserProfileRow(
  supabase: SupabaseClient,
  user: User
) {
  const displayName =
    (typeof user.user_metadata?.name === "string" && user.user_metadata.name.trim()) ||
    (user.email ? user.email.split("@")[0] : "Professional User");

  await supabase.from("users").upsert(
    {
      id: user.id,
      email: user.email || "",
      name: displayName,
    },
    { onConflict: "id", ignoreDuplicates: true }
  );
}
