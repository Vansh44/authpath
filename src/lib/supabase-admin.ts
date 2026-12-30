import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Full access that bypasses row-level security. Use it only for writes the server has authorized. */
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("New guides can't be saved: the server is missing SUPABASE_SECRET_KEY.");
  }
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
