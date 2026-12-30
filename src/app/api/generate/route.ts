import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { GuideSchema } from "@/lib/guide-schema";
import { createAuthClient } from "@/lib/auth";
import { countGuidesCreatedSince, findSavedGuide } from "@/lib/guides";
import { inspectPortalUrl } from "@/lib/portal-check";
import { DAY_MS, MAX_GUIDES_PER_DAY, startsInLastDay, takeSlot } from "@/lib/rate-limit";
import { slugify } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase-admin";
import { OAuthGuideData } from "@/types/guide";

const anthropic = new Anthropic(); // reads ANTHROPIC_API_KEY

const MODEL = "claude-sonnet-5-6";
const MAX_RESEARCH_TURNS = 4;

// If a safety classifier declines a request, the API retries it on an earlier Sonnet.
const REFUSAL_FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
};

async function research(prompt: string): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: prompt }];
  let container: string | undefined;
  let text = "";

  for (let turn = 0; turn < MAX_RESEARCH_TURNS; turn++) {
    const response = await anthropic.beta.messages
      .stream({
        ...REFUSAL_FALLBACK,
        model: MODEL,
        max_tokens: 32000,
        output_config: { effort: "medium" },
        tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 8 }],
        messages,
        ...(container ? { container } : {}),
      })
      .finalMessage();

    for (const block of response.content) {
      if (block.type === "text") text += block.text;
    }

    if (response.stop_reason === "end_turn" && text.trim()) return text;
    if (response.stop_reason !== "pause_turn") {
      throw new Error(`Research did not finish (${response.stop_reason}).`);
    }

    // Long searches can pause; sending the response back unchanged resumes them.
    messages.push({ role: "assistant", content: response.content });
    container = response.container?.id ?? container;
  }

  throw new Error("Research took too many turns to finish.");
}

async function structureGuide(prompt: string) {
  const response = await anthropic.beta.messages.parse({
    ...REFUSAL_FALLBACK,
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: "low", format: betaZodOutputFormat(GuideSchema) },
    messages: [{ role: "user", content: prompt }],
  });

  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    throw new Error(`Could not structure the guide (${response.stop_reason}).`);
  }
  return response.parsed_output;
}

// Generations running in this process, which the daily count can't see yet.
let inFlight = 0;

function tooManyRequests(error: string, retryAfterSeconds: number) {
  return NextResponse.json(
    { error },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
  );
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query || query.length > 200) {
    return NextResponse.json(
      { error: "Please provide an app name or website (up to 200 characters)." },
      { status: 400 }
    );
  }

  try {
    // Saved guides are free to serve, so they need no account and skip the limits below.
    const existing = await findSavedGuide(query);
    if (existing) {
      return NextResponse.json({ slug: existing.slug, guide: existing, saved: true, reused: true });
    }

    const auth = await createAuthClient();
    const { data: session } = await auth.auth.getUser();
    if (!session.user) {
      return NextResponse.json({ error: "Sign in to create a new guide." }, { status: 401 });
    }

    // Created before any paid work, so a missing key fails without spending credits.
    const admin = createAdminClient();

    const createdToday = await countGuidesCreatedSince(new Date(Date.now() - DAY_MS));
    if (Math.max(createdToday + inFlight, startsInLastDay()) >= MAX_GUIDES_PER_DAY) {
      return tooManyRequests(
        "The daily limit for new guides has been reached. Saved guides still work. Try a new app tomorrow.",
        DAY_MS / 1000
      );
    }

    // Limit the address as well as the account, because new accounts are free to make.
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const slot = takeSlot([`user:${session.user.id}`, `ip:${ip}`]);
    if (!slot.allowed) {
      const minutes = Math.ceil(slot.retryAfterSeconds / 60);
      return tooManyRequests(
        `You've reached the hourly limit for new guides. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}. Saved guides still work.`,
        slot.retryAfterSeconds
      );
    }

    inFlight++;
    try {
      return await generateGuide(query, admin);
    } finally {
      inFlight--;
    }
  } catch (err) {
    console.error("Generate error:", err);
    return NextResponse.json(
      { error: (err instanceof Error && err.message) || "Failed to generate guide." },
      { status: 500 }
    );
  }
}

async function generateGuide(query: string, admin: ReturnType<typeof createAdminClient>) {
  // Step 1: Research with Claude + web search
  const researchPrompt = `
You are an expert Developer Relations engineer investigating how to create and get approval for a custom OAuth 2.0 app for: "${query}".
The developer is connecting this app to an AI agent platform (like Composio, default redirect URI: https://backend.composio.dev/api/v3/toolkits/auth/callback).

Search official developer documentation and return a thorough, honest research brief covering:
1. Exact official Developer Portal URL where OAuth apps are created.
2. Whether OAuth 2.0 is supported, and if there are confusing app types (e.g., Internal vs Public, OAuth App vs Marketplace App).
3. Active setup time vs. Approval/Review wait time (be realistic; distinguish test mode vs. public production).
4. Hard blockers (paid tier required, security audit, privacy policy URL, verified domain, partner approval).
5. Exact step-by-step setup instructions, noting where the Redirect URI goes and any non-obvious gotchas.
6. What an AI agent can automate/draft vs. where a human developer must take over.
7. Cite exact source URLs for every claim. If approval time or a requirement is not explicitly documented, state that it is UNVERIFIED.
`;

  const researchText = await research(researchPrompt);

  // Step 2: Structure into JSON matching GuideSchema
  const structurePrompt = `
Convert the following OAuth research brief for "${query}" into a structured setup guide.
Do NOT invent facts. If something was not confirmed in the research, mark its evidence status as "Unverified".
Use "{{REDIRECT_URI}}" as a placeholder inside instructions wherever the developer needs to paste their callback URL.

Research Brief:
${researchText}
`;

  const structured = await structureGuide(structurePrompt);
  const slug = slugify(structured.appName || query);

  // Step 3: Live Portal Inspection
  const { verified, reachability } = await inspectPortalUrl(
    structured.developerPortalUrl || structured.website
  );

  const parsed: OAuthGuideData = {
    ...structured,
    slug,
    portalReachability: reachability,
    // Add the live portal check to the evidence ledger
    evidenceLedger: [
      {
        claim: `Developer portal URL (${reachability.url}) reachability check`,
        status: verified ? "Verified Live" : "Unverified",
        sourceUrl: reachability.url,
        note: reachability.note,
      },
      ...structured.evidenceLedger,
    ],
  };

  // Step 4: Save to Supabase (upsert by slug)
  const { error } = await admin.from("guides").upsert(
    {
      slug,
      app_name: parsed.appName,
      website: parsed.website,
      difficulty: parsed.difficulty,
      active_setup_time: parsed.activeSetupTime,
      approval_wait_time: parsed.approvalWaitTime,
      is_seeded: false,
      data: parsed,
    },
    { onConflict: "slug" }
  );

  if (error) {
    console.error("Supabase save error:", error);
    // Still return the guide so the generation isn't wasted, but tell the caller it wasn't saved.
    return NextResponse.json({
      slug,
      guide: parsed,
      saved: false,
      warning: "Guide was generated but could not be saved.",
    });
  }

  return NextResponse.json({ slug, guide: parsed, saved: true });
}
