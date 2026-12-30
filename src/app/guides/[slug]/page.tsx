import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import GuideView from "@/app/guide-view";
import { getGuide } from "@/lib/guides";

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const guide = await getGuide(slug).catch(() => null);
  if (!guide) return { title: "Guide not found | OAuth Launchpad" };

  const title = `${guide.appName} OAuth app setup guide`;
  return {
    title: `${title} | OAuth Launchpad`,
    description: guide.summary,
    openGraph: { title, description: guide.summary },
  };
}

export default function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href="/"
        className="text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        All guides
      </Link>
      <Suspense fallback={<p className="mt-10 text-muted">Loading guide</p>}>
        {params.then(({ slug }) => (
          <SavedGuide slug={slug} />
        ))}
      </Suspense>
    </main>
  );
}

async function SavedGuide({ slug }: { slug: string }) {
  await connection();
  const guide = await getGuide(slug);
  if (!guide) notFound();
  return <GuideView guide={guide} shareable />;
}
