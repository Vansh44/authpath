import Link from "next/link";
import { connection } from "next/server";
import { createAuthClient } from "@/lib/auth";
import { logout } from "./login/actions";

const LINK_CLASS =
  "cursor-pointer text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default async function AccountNav() {
  await connection(); // the session client reads the clock, which prerendering doesn't allow
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getClaims();

  if (!data) {
    return (
      <Link href="/login" className={LINK_CLASS}>
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-4">
      <span className="truncate text-muted">{data.claims.email}</span>
      <form action={logout} className="shrink-0">
        <button type="submit" className={LINK_CLASS}>
          Sign out
        </button>
      </form>
    </div>
  );
}
