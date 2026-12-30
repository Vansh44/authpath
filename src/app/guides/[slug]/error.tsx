"use client";

export default function GuideError() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-2xl font-semibold tracking-tight">This guide couldn&apos;t be loaded</h1>
      <p className="mt-3 text-muted">The guide library can&apos;t be reached right now. Reload to try again.</p>
    </main>
  );
}
