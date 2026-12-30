"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuthClient } from "@/lib/auth";

export type LoginState = { email: string; error?: string; notice?: string };

const LoginSchema = z.object({
  mode: z.enum(["signin", "signup"]),
  email: z.email(),
  password: z.string().min(1),
  app: z.string().max(200),
});

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password don't match an account.",
  email_not_confirmed: "Confirm your email first, using the link we sent you.",
  user_already_exists: "That email already has an account. Sign in instead.",
  email_exists: "That email already has an account. Sign in instead.",
  weak_password: "Choose a stronger password.",
  signup_disabled: "New accounts are turned off right now.",
  email_address_not_authorized: "We can't send a confirmation email to that address.",
  over_email_send_rate_limit: "Too many confirmation emails were sent. Try again in an hour.",
  over_request_rate_limit: "Too many attempts. Wait a few minutes and try again.",
};

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = LoginSchema.safeParse({
    mode: formData.get("mode"),
    email,
    password: formData.get("password"),
    app: formData.get("app") ?? "",
  });
  if (!parsed.success) return { email, error: "Enter a valid email and password." };

  const { mode, password, app } = parsed.data;
  if (mode === "signup" && password.length < 8) {
    return { email, error: "Use at least 8 characters for your password." };
  }

  const supabase = await createAuthClient();
  const { data, error } =
    mode === "signup"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error(`Login error (${mode}):`, error.code, error.message);
    return {
      email,
      error: ERROR_MESSAGES[error.code ?? ""] ?? "Something went wrong. Try again in a moment.",
    };
  }
  if (!data.session) {
    return { email, notice: "Check your email for a confirmation link, then sign in here." };
  }

  redirect(app ? `/?app=${encodeURIComponent(app)}` : "/");
}

export async function loginWithGoogle(formData: FormData) {
  const app = String(formData.get("app") ?? "").slice(0, 200);
  const failed = `/login?${new URLSearchParams({ error: "google", app })}`;

  // Supabase only returns visitors to addresses on its Redirect URLs list, so a forged origin fails.
  const origin = (await headers()).get("origin");
  if (!origin) redirect(failed);

  const supabase = await createAuthClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?${new URLSearchParams({ app })}` },
  });
  if (error) {
    console.error("Google login error:", error.code, error.message);
    redirect(failed);
  }
  redirect(data.url);
}

export async function logout() {
  const supabase = await createAuthClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
