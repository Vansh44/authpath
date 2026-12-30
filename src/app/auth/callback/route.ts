import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createAuthClient } from "@/lib/auth";

/** Google sign-in ends here. Swaps the one-time code for a session, then returns to the app. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const app = (params.get("app") ?? "").slice(0, 200);
  const code = params.get("code");

  if (code) {
    const supabase = await createAuthClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(app ? `/?app=${encodeURIComponent(app)}` : "/");
    console.error("Google login error:", error.code, error.message);
  } else {
    console.error("Google login error:", params.get("error_code"), params.get("error_description"));
  }

  redirect(`/login?${new URLSearchParams({ error: "google", app })}`);
}
