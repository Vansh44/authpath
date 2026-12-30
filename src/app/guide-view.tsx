"use client";

import { useState, type ReactNode } from "react";
import { Bot, Check, Copy, ExternalLink, TriangleAlert, User } from "lucide-react";
import type { EvidenceStatus, OAuthGuideData, OAuthStep } from "@/types/guide";

const PLACEHOLDER = "{{REDIRECT_URI}}";
const DEFAULT_REDIRECT_URI = "https://backend.composio.dev/api/v3/toolkits/auth/callback";
// Fixed locale and time zone, so the server and browser render the same text.
const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export default function GuideView({
  guide,
  warning,
  shareable = false,
}: {
  guide: OAuthGuideData;
  warning?: string;
  /** Set when the guide is saved and the current address opens it. */
  shareable?: boolean;
}) {
  const [redirectInput, setRedirectInput] = useState(DEFAULT_REDIRECT_URI);
  const redirectUri = redirectInput.trim();
  const checkedAt = new Date(guide.portalReachability.checkedAt);
  const portal = guide.portalReachability;
  const portalVerified = guide.evidenceLedger[0]?.status === "Verified Live";

  return (
    <article className="mt-10">
      {warning && <Notice>{warning} Copy anything you need before you leave this page.</Notice>}

      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{guide.appName}</h1>
        <p className="mt-3 leading-7 text-muted">{guide.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          {shareable && <CopyButton label="Copy link to guide" getValue={() => window.location.href} />}
          {!Number.isNaN(checkedAt.getTime()) && (
            <p className="text-sm text-muted">Researched {DATE_FORMAT.format(checkedAt)}</p>
          )}
        </div>
      </header>

      <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-3">
        <Fact label="Difficulty">{guide.difficulty}</Fact>
        <Fact label="Setup time">{guide.activeSetupTime}</Fact>
        <Fact label="Approval wait">{guide.approvalWaitTime}</Fact>
      </dl>

      <div className="mt-8 rounded-lg border border-line bg-surface p-5">
        <h2 className="font-medium">Developer portal</h2>
        <p className="mt-1">
          <SourceLink url={portal.url} />
        </p>
        <p className={`mt-2 text-sm leading-6 ${portalVerified ? "text-muted" : "text-warn"}`}>
          {portal.note}
        </p>
      </div>

      {guide.hardBlockers.length > 0 && (
        <Section title="Before you start">
          <BulletList items={guide.hardBlockers} />
        </Section>
      )}

      <Section title="Steps">
        <div className="mb-6 max-w-2xl">
          <label htmlFor="redirect-uri" className="text-sm font-medium">
            Your redirect URI
          </label>
          <input
            id="redirect-uri"
            value={redirectInput}
            onChange={(event) => setRedirectInput(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            aria-describedby="redirect-uri-help"
            className="mt-2 h-11 w-full rounded-lg border border-line bg-surface px-4 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
          <p id="redirect-uri-help" className="mt-2 text-sm text-muted">
            Filled into the steps below. The default is Composio&apos;s callback.
          </p>
        </div>
        <ol className="divide-y divide-line border-y border-line">
          {guide.steps.map((step, index) => (
            <Step key={index} number={index + 1} step={step} redirectUri={redirectUri} />
          ))}
        </ol>
      </Section>

      <Section title="Who does what">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <Actor actor="Developer" />
            <BulletList items={guide.humanMustDo} />
          </div>
          <div>
            <Actor actor="Agent" />
            <BulletList items={guide.agentCanDo} />
          </div>
        </div>
      </Section>

      {guide.troubleshooting.length > 0 && (
        <Section title="If something goes wrong">
          <dl className="space-y-5">
            {guide.troubleshooting.map((item, index) => (
              <div key={index} className="max-w-2xl">
                <dt className="font-medium">{item.blocker}</dt>
                <dd className="mt-1 leading-7 text-muted">
                  <WithRedirectUri text={item.workaround} redirectUri={redirectUri} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section title="Evidence">
        <ul className="divide-y divide-line border-y border-line">
          {guide.evidenceLedger.map((item, index) => (
            <li key={index} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <div>
                <StatusTag status={item.status} />
              </div>
              <div className="min-w-0">
                <p className="leading-6 break-words">{item.claim}</p>
                {item.note && <p className="mt-1 text-sm leading-6 text-muted">{item.note}</p>}
                {item.sourceUrl && (
                  <p className="mt-1 text-sm">
                    <SourceLink url={item.sourceUrl} />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t-2 border-accent pt-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 leading-6 font-medium">{children}</dd>
    </div>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="mb-8 flex max-w-2xl gap-3 rounded-lg bg-warn-soft p-4 text-sm leading-6 text-warn">
      <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 max-w-2xl list-disc space-y-2 pl-5 leading-7 marker:text-muted">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

function Actor({ actor }: { actor: OAuthStep["actor"] }) {
  const isAgent = actor === "Agent";
  const Icon = isAgent ? Bot : User;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-sm font-medium ${
        isAgent ? "bg-accent-soft text-accent" : "border border-line text-foreground"
      }`}
    >
      <Icon aria-hidden className="size-3.5" />
      {isAgent ? "Agent" : "You"}
    </span>
  );
}

function Step({
  number,
  step,
  redirectUri,
}: {
  number: number;
  step: OAuthStep;
  redirectUri: string;
}) {
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-6">
      <span aria-hidden className="font-mono leading-7 text-muted">
        {number}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-lg leading-7 font-medium">{step.title}</h3>
          <Actor actor={step.actor} />
        </div>
        <p className="mt-2 max-w-2xl leading-7">
          <WithRedirectUri text={step.instruction} redirectUri={redirectUri} />
        </p>
        {step.usesRedirectUri && redirectUri && (
          <div className="mt-3">
            <CopyButton label="Copy redirect URI" getValue={() => redirectUri} />
          </div>
        )}
        {step.gotcha && (
          <p className="mt-3 flex max-w-2xl gap-2 text-sm leading-6 text-warn">
            <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0" />
            <span className="min-w-0">
              <WithRedirectUri text={step.gotcha} redirectUri={redirectUri} />
            </span>
          </p>
        )}
        {step.portalUrl && (
          <p className="mt-3 text-sm">
            <SourceLink url={step.portalUrl} />
          </p>
        )}
      </div>
    </li>
  );
}

function WithRedirectUri({ text, redirectUri }: { text: string; redirectUri: string }) {
  return text.split(PLACEHOLDER).map((part, index) => (
    <span key={index} className="break-words">
      {index > 0 && (
        <code className="rounded bg-accent-soft px-1 py-0.5 font-mono text-[0.85em] break-all">
          {redirectUri || "your redirect URI"}
        </code>
      )}
      {part}
    </span>
  ));
}

function CopyButton({ label, getValue }: { label: string; getValue: () => string }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(getValue());
      setResult("copied");
    } catch {
      setResult("failed");
    }
    setTimeout(() => setResult("idle"), 2000);
  }

  const Icon = result === "copied" ? Check : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-3 text-sm font-medium hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Icon aria-hidden className="size-4" />
      <span aria-live="polite">
        {result === "copied" ? "Copied" : result === "failed" ? "Couldn't copy" : label}
      </span>
    </button>
  );
}

const STATUS_STYLE: Record<EvidenceStatus, string> = {
  "Verified Live": "bg-accent text-accent-ink",
  "Doc-Backed": "bg-accent-soft text-accent",
  Unverified: "bg-warn-soft text-warn",
};

function StatusTag({ status }: { status: EvidenceStatus }) {
  return (
    <span className={`inline-block rounded-md px-2 py-0.5 text-sm font-medium whitespace-nowrap ${STATUS_STYLE[status]}`}>
      {status}
    </span>
  );
}

/** The model supplies these URLs, so only http(s) ones become links. */
function SourceLink({ url }: { url: string }) {
  if (!/^https?:\/\//i.test(url)) return <span className="break-all">{url}</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="break-all text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {url.replace(/^https?:\/\//i, "")}
      <ExternalLink aria-hidden className="ml-1 inline size-3.5" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
