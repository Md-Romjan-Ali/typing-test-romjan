import { FiActivity, FiHeart, FiTarget } from "react-icons/fi";

const principles = [
  { icon: FiTarget, title: "Progress over pressure", text: "Build a steady, comfortable rhythm. The strongest results come from practice that feels sustainable." },
  { icon: FiActivity, title: "Feedback that helps", text: "Clear, honest measurements make it easier to notice improvement and decide what to work on next." },
  { icon: FiHeart, title: "Private by design", text: "Your history and preferences stay in your browser. You can practice without creating an account." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-16 sm:px-8">
      <div className="eyebrow"><span className="status-dot" /> About Keystroke</div>
      <h1 className="page-title mt-4">Practice should feel <span className="accent-text">good.</span></h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
        Keystroke is a simple, focused space to measure your typing speed and build a more confident daily habit. No account, distractions, or pressure — just you and the next sentence.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {principles.map(({ icon: Icon, title, text }) => (
          <article className="practice-card" key={title}>
            <span className="practice-icon"><Icon aria-hidden="true" /></span>
            <h2 className="mt-5 text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
          </article>
        ))}
      </div>
      <div className="surface-panel mt-8 p-6 sm:p-8">
        <h2 className="text-lg font-semibold">How we calculate speed</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          WPM is calculated from correctly typed characters divided by five, then divided by elapsed minutes. Raw WPM uses all typed characters, including mistakes. Accuracy is the share of typed characters that match the prompt.
        </p>
      </div>
    </div>
  );
}
