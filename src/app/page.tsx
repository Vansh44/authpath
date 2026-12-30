import { Suspense } from "react";
import GuideGenerator from "./guide-generator";
import Library from "./library";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-20">
      <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Set up an OAuth app with any service
      </h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">
        Name the service. You get the setup steps, how long approval takes, what an agent can do for
        you, and which claims the docs back up.
      </p>
      <Suspense fallback={<div className="mt-8 h-20" />}>
        {searchParams.then(({ app }) => {
          const initialQuery = typeof app === "string" ? app.slice(0, 200) : "";
          return <GuideGenerator key={initialQuery} initialQuery={initialQuery} />;
        })}
      </Suspense>
      <section className="mt-16">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Guide library</h2>
        <Suspense fallback={<p className="text-muted">Loading guides</p>}>
          <Library />
        </Suspense>
      </section>
    </main>
  );
}
