import Link from "next/link";

export default function GuideNotFound() {
  return (
    <div className="mt-10">
      <h1 className="text-2xl font-semibold tracking-tight">There&apos;s no guide at this address</h1>
      <p className="mt-3 text-muted">
        <Link href="/" className="text-accent underline underline-offset-4">
          Search for the app
        </Link>{" "}
        to create one.
      </p>
    </div>
  );
}
