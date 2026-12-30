"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { login, loginWithGoogle, type LoginState } from "./actions";

const INPUT_CLASS =
  "mt-2 h-12 w-full rounded-lg border border-line bg-surface px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function LoginForm({ app, googleFailed }: { app: string; googleFailed: boolean }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, { email: "" });
  const isSignup = mode === "signup";

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">
        {isSignup ? "Create an account" : "Sign in"}
      </h1>
      <p className="mt-3 leading-7 text-muted">
        {app
          ? `There's no saved guide for ${app} yet. Sign in to create it.`
          : "You only need an account to create new guides. Saved guides are open to everyone."}
      </p>

      {googleFailed && (
        <p role="alert" className="mt-6 rounded-lg bg-warn-soft p-4 text-sm leading-6 text-warn">
          Google sign-in didn&apos;t finish. Try again, or use your email.
        </p>
      )}

      <form action={loginWithGoogle} className="mt-8">
        <input type="hidden" name="app" value={app} />
        <GoogleButton />
      </form>

      <div className="mt-6 flex items-center gap-4 text-sm text-muted">
        <span aria-hidden className="h-px flex-1 bg-line" />
        or
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>

      <form action={formAction} className="mt-6">
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="app" value={app} />

        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className={INPUT_CLASS}
        />

        <label htmlFor="password" className="mt-5 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          required
          minLength={isSignup ? 8 : undefined}
          aria-describedby={isSignup ? "password-help" : undefined}
          className={INPUT_CLASS}
        />
        {isSignup && (
          <p id="password-help" className="mt-2 text-sm text-muted">
            At least 8 characters.
          </p>
        )}

        <div aria-live="polite">
          {state.error && !pending && (
            <p className="mt-5 rounded-lg bg-warn-soft p-4 text-sm leading-6 text-warn">{state.error}</p>
          )}
          {state.notice && !pending && (
            <p className="mt-5 rounded-lg bg-accent-soft p-4 text-sm leading-6">{state.notice}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-6 h-12 w-full cursor-pointer rounded-lg bg-accent px-5 font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-muted">
        {isSignup ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => setMode(isSignup ? "signin" : "signup")}
          className="cursor-pointer text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </button>
      </p>
    </>
  );
}

function GoogleButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-line bg-surface px-5 font-medium hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-5">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
        />
      </svg>
      Continue with Google
    </button>
  );
}
