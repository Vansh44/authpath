import { cache } from "react";
import type { OAuthGuideData } from "@/types/guide";
import { StoredGuideSchema } from "./guide-schema";
import { matchGuide } from "./slug";
import { supabase } from "./supabase";

export type GuideSummary = {
  slug: string;
  app_name: string;
  website: string | null;
  difficulty: string;
  active_setup_time: string;
  approval_wait_time: string;
};

function fail(action: string, error: { message: string }): never {
  console.error(`Supabase error while ${action}:`, error);
  throw new Error("The guide library can't be reached right now. Try again shortly.");
}

export async function listGuides(): Promise<GuideSummary[]> {
  const { data, error } = await supabase
    .from("guides")
    .select("slug, app_name, website, difficulty, active_setup_time, approval_wait_time")
    .order("app_name");
  if (error) fail("listing guides", error);
  return data;
}

/** Cached per request, so a page and its metadata share one query. */
export const getGuide = cache(async (slug: string): Promise<OAuthGuideData | null> => {
  const { data, error } = await supabase
    .from("guides")
    .select("data")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("loading a guide", error);
  if (!data) return null;

  const parsed = StoredGuideSchema.safeParse(data.data);
  if (!parsed.success) {
    console.error(`Stored guide "${slug}" is malformed:`, parsed.error.message);
    return null;
  }
  return { ...parsed.data, slug };
});

export async function findSavedGuide(query: string): Promise<OAuthGuideData | null> {
  const match = matchGuide(query, await listGuides());
  return match && getGuide(match.slug);
}

export async function countGuidesCreatedSince(since: Date): Promise<number> {
  const { count, error } = await supabase
    .from("guides")
    .select("slug", { count: "exact", head: true })
    .gte("created_at", since.toISOString());
  if (error || count === null) fail("counting guides", error ?? { message: "no count returned" });
  return count;
}
