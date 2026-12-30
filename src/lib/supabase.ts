import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Public, read-only access to guides. Saving goes through supabase-admin.ts. */
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
