import Link from "next/link";
import { connection } from "next/server";
import { listGuides, type GuideSummary } from "@/lib/guides";

export default async function Library() {
  await connection();

  let guides: GuideSummary[];
  try {
    guides = await listGuides();
  } catch {
    return <p className="text-muted">The guide library can&apos;t be reached right now. Reload to try again.</p>;
  }

  if (guides.length === 0) {
    return <p className="text-muted">No guides yet. Create the first one above.</p>;
  }

  return (
    <ul className="divide-y divide-line border-y border-line">
      {guides.map((guide) => (
        <li key={guide.slug}>
          <Link
            href={`/guides/${guide.slug}`}
            className="group grid gap-x-6 gap-y-1 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:grid-cols-[12rem_9rem_minmax(0,1fr)]"
          >
            <span className="font-medium group-hover:text-accent group-hover:underline group-hover:underline-offset-4">
              {guide.app_name}
            </span>
            <span className="text-sm leading-6">{guide.difficulty}</span>
            <span className="text-sm leading-6 text-muted">
              Approval wait: {guide.approval_wait_time}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
