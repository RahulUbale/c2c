import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { QuickBookingWidget } from "@/components/booking/QuickBookingWidget";

const STEPS = [
  ["Screening", "Give blood, get an A1C screening result at no extra step."],
  ["Result", "A navigator releases your result with a clear explanation."],
  ["Understand", "Plain-language education about what your number means."],
  ["Choose Support", "A deterministic rule matches you to the right pathway."],
  ["Stay Engaged", "Daily check-ins and a real person in your corner."],
] as const;

export default function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
      <header className="flex items-center justify-between">
        <p className="text-lg font-bold text-navy-900">
          Connect2Care <span className="text-teal-600">Prevent</span>
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-teal-700"
          >
            Sign in
          </Link>
        </div>
      </header>

      <section className="mt-14 grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
            An elevated A1C result should lead somewhere.
          </h1>
          <p className="mt-4 text-navy-600">
            Blood donors receive an A1C screening result — and too often,
            nothing happens next. Connect2Care Prevent closes that gap with
            plain-language education, a clear prevention pathway, and a human
            navigator, supported by an AI companion for daily check-ins.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-navy-800 px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-navy-900"
            >
              Try the participant demo
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-navy-200 bg-white px-5 py-3 text-sm font-medium text-navy-800 hover:bg-navy-50"
            >
              Navigator view
            </Link>
          </div>

          <div aria-hidden="true" className="mt-8 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm border border-navy-100">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-navy-400">
                Sample A1C Result
              </p>
              <p className="text-2xl font-bold text-navy-900">6.1%</p>
            </div>
            <div className="border-l border-navy-100 pl-4 text-xs text-navy-600">
              <span className="font-semibold text-teal-700">Prediabetes Navigation Pathway</span>
              <p className="text-[11px] text-navy-400">Assigned deterministically — never by AI.</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <QuickBookingWidget />
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold text-navy-900">How it works</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-5">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <Card className="h-full p-4">
                <p className="text-xs font-semibold text-teal-700">
                  Step {i + 1}
                </p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  {title}
                </p>
                <p className="mt-1 text-xs text-navy-500">{body}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold text-navy-900">
            Why A1C follow-up matters
          </h2>
          <p className="mt-2 text-sm text-navy-600">
            A result in the 5.7%–6.4% range is an early, actionable signal.
            Structured prevention support during this window is one of the
            best-understood opportunities in preventive health — but only if
            people actually engage with it. This tool is about that engagement
            gap.
          </p>
        </Card>
        <Card>
          <h2 className="text-base font-semibold text-navy-900">
            Privacy and prototype limits
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-navy-600">
            <li>Every name, result, and message here is synthetic.</li>
            <li>
              Not HIPAA-compliant, not clinically validated, no live
              integrations — this is a research prototype.
            </li>
            <li>
              The AI companion organizes check-ins; it never diagnoses and
              never decides a pathway.
            </li>
            <li>
              In Ollama mode, AI runs entirely on the local machine — check-in
              text never leaves it.
            </li>
          </ul>
        </Card>
      </section>

      <footer className="mt-16 border-t border-navy-100 pt-6 pb-10 text-xs text-navy-400">
        Connect2Care Prevent — research prototype wordmark. Not affiliated with
        any institution. Synthetic data only.
      </footer>
    </main>
  );
}
