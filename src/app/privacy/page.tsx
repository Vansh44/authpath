import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Privacy policy | OAuth Launchpad" };

const CONTACT_EMAIL = "iamvanshgupta608@gmail.com";

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12 leading-7 sm:px-8 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy policy</h1>
      <p className="mt-3 text-muted">Last updated 30 December 2026</p>
      <p className="mt-6">
        OAuth Launchpad creates setup guides for OAuth apps. You can read saved guides without an
        account. You need one only to create a new guide.
      </p>

      <Section title="What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>If you sign in with Google:</strong> your name, email address, profile picture
            link and Google account ID.
          </li>
          <li>
            <strong>If you sign up with email:</strong> your email address and password. The password
            is stored only as a hash.
          </li>
          <li>
            <strong>When you sign in or create a guide:</strong> your IP address. We also store your
            browser type with your session.
          </li>
          <li>
            <strong>What you search for:</strong> the app name or website you enter.
          </li>
        </ul>
      </Section>

      <Section title="How we use it">
        <p>
          We use your account details to sign you in and show which account you are using. We use your
          account ID and IP address to limit how many guides can be created. We don&apos;t sell your
          data, show ads, or use Google account data for anything other than your account here.
        </p>
      </Section>

      <Section title="Guides are public">
        <p>
          Anyone can read a saved guide. Guides don&apos;t show who created them, and we don&apos;t
          save that with the guide. Don&apos;t enter personal or confidential information as an app
          name.
        </p>
      </Section>

      <Section title="Services that handle data for us">
        <ul className="list-disc space-y-2 pl-5">
          <li>Supabase stores accounts, sessions and guides.</li>
          <li>Vercel hosts the site and processes requests, including IP addresses.</li>
          <li>
            Anthropic receives the app name or website you enter, to research the guide. We don&apos;t
            send it your name, email address or Google account data.
          </li>
          <li>Google handles sign-in if you choose it.</li>
        </ul>
      </Section>

      <Section title="Cookies">
        <p>We use cookies only to sign you in and keep you signed in. We don&apos;t use tracking cookies.</p>
      </Section>

      <Section title="Keeping and deleting your data">
        <p>
          We keep your account until you ask us to delete it. To delete your account or ask for a copy
          of your data, email us from the address on the account. You can also remove this app&apos;s
          access in your Google account settings.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Email{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="break-words text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {CONTACT_EMAIL}
          </a>{" "}
          with any questions. If this policy changes, we&apos;ll update this page and the date at the
          top.
        </p>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
