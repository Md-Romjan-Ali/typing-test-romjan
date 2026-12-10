import Link from "next/link";

export const metadata = {
  title: "Privacy policy",
  description: "How Keystroke handles your typing test data and preferences.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
      <div className="eyebrow"><span className="status-dot" /> Your data, your device</div>
      <h1 className="page-title mt-4">Privacy <span className="accent-text">policy.</span></h1>
      <p className="mt-3 text-sm text-muted">Last updated: December 10, 2026</p>
      <div className="prose-copy mt-9 space-y-7">
        <section>
          <h2>Information stored in your browser</h2>
          <p>Keystroke stores your typing test history, theme choice, and sound preference in your browser&apos;s local storage. This information is used only to show your personal best and remember your settings. It is not sent to a server.</p>
        </section>
        <section>
          <h2>Typing content</h2>
          <p>Text you type during a test is processed in your browser to calculate the results. Custom text is not saved as part of your history.</p>
        </section>
        <section>
          <h2>Leaderboard</h2>
          <p>The public-looking leaderboard on this demo uses clearly labeled sample entries. Your local personal best is shown only in your own browser; there is no account or online leaderboard submission.</p>
        </section>
        <section>
          <h2>Your choices</h2>
          <p>You can clear Keystroke&apos;s saved data at any time by clearing this site&apos;s local storage through your browser settings.</p>
        </section>
        <p>Questions? Visit <Link href="/about">About Keystroke</Link>.</p>
      </div>
    </article>
  );
}
