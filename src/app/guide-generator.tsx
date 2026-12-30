"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, LoaderCircle, Search } from "lucide-react";
import type { OAuthGuideData } from "@/types/guide";
import GuideView from "./guide-view";

type GenerateResponse = {
  slug?: string;
  saved?: boolean;
  guide?: OAuthGuideData;
  warning?: string;
  error?: string;
};

type State =
  | { status: "idle" }
  | { status: "loading"; query: string }
  | { status: "error"; message: string }
  | { status: "saved"; slug: string }
  | { status: "signed-out" }
  | { status: "unsaved"; guide: OAuthGuideData; warning?: string };

async function requestGuide(query: string): Promise<State> {
  let res: Response;
  try {
    res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
  } catch {
    return {
      status: "error",
      message: "The connection dropped before the guide was ready. Check your network and try again.",
    };
  }

  if (res.status === 401) return { status: "signed-out" };

  // A host timeout can return an HTML page instead of JSON.
  const body: GenerateResponse | null = await res.json().catch(() => null);
  if (!res.ok || !body?.guide) {
    return {
      status: "error",
      message: body?.error ?? `The server stopped before the guide was ready (HTTP ${res.status}). Try again.`,
    };
  }
  if (body.saved && body.slug) return { status: "saved", slug: body.slug };
  return { status: "unsaved", guide: body.guide, warning: body.warning };
}

export default function GuideGenerator({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [state, setState] = useState<State>({ status: "idle" });
  const loading = state.status === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || loading) return;
    setState({ status: "loading", query: trimmed });
    const result = await requestGuide(trimmed);
    if (result.status === "saved" || result.status === "signed-out") {
      router.push(
        result.status === "saved"
          ? `/guides/${result.slug}`
          : `/login?app=${encodeURIComponent(trimmed)}`
      );
      setState({ status: "idle" }); // so coming back here doesn't show stale progress
      return;
    }
    setState(result);
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-8 max-w-2xl">
        <label htmlFor="query" className="text-sm font-medium">
          App name or website
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Notion, or hubspot.com"
            autoComplete="off"
            required
            maxLength={200}
            className="h-12 w-full min-w-0 rounded-lg sm:flex-1 border border-line bg-surface px-4 placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />
            ) : (
              <Search aria-hidden className="size-4" />
            )}
            {loading ? "Researching" : "Create guide"}
          </button>
        </div>
      </form>

      <div role="status">{loading && <Progress query={state.query} />}</div>

      {state.status === "error" && (
        <div role="alert" className="mt-10 flex max-w-2xl gap-3 rounded-lg bg-warn-soft p-4 text-warn">
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div className="min-w-0">
            <p className="font-medium">The guide couldn&apos;t be created</p>
            <p className="mt-1 text-sm leading-6 break-words">{state.message}</p>
          </div>
        </div>
      )}

      {state.status === "unsaved" && <GuideView guide={state.guide} warning={state.warning} />}
    </>
  );
}

function Progress({ query }: { query: string }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsed = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="mt-10 max-w-2xl rounded-lg border border-line bg-surface p-5">
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 font-medium break-words">Researching {query}</p>
        <span aria-hidden className="font-mono text-sm text-muted tabular-nums">
          {elapsed}
        </span>
      </div>
      <div aria-hidden className="mt-4 h-1 overflow-hidden rounded-full bg-accent-soft">
        <div className="h-full w-1/4 rounded-full bg-accent motion-safe:animate-slide" />
      </div>
      <p className="mt-4 text-sm leading-6 text-muted">
        Searching the official docs, then writing the steps and checking the portal link. This
        usually takes one to two minutes, so keep this page open.
      </p>
    </div>
  );
}
