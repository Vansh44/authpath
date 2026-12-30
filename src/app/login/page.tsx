import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "./login-form";

export const metadata: Metadata = { title: "Sign in | OAuth Launchpad" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-12 sm:py-20">
      <Suspense fallback={<p className="text-muted">Loading</p>}>
        {searchParams.then(({ app, error }) => (
          <LoginForm
            app={typeof app === "string" ? app.slice(0, 200) : ""}
            googleFailed={error === "google"}
          />
        ))}
      </Suspense>
    </main>
  );
}
