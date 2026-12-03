import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Building2,
  CreditCard,
  FileText,
  ShieldCheck,
  ArrowRight,
  Play,
  CheckCircle2,
} from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { FadeInItem, FadeInStagger } from "@/components/MotionPrimitives";

const Hero3DScene = dynamic(() => import("@/components/landing/Hero3DScene"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full animate-pulse rounded-2xl bg-gradient-to-br from-indigo-100 via-violet-100 to-slate-100" />
  ),
});

const FEATURES = [
  {
    icon: Building2,
    title: "Multi-Tenant Workspaces",
    body: "Isolate every organization’s clients, projects, and invoices with scoped data access and clean workspace switching.",
    span: "md:col-span-4",
  },
  {
    icon: CreditCard,
    title: "Stripe Checkout & Webhooks",
    body: "Subscriptions and invoice payments via Stripe Checkout, with signed webhooks keeping plan and payment state in sync.",
    span: "md:col-span-2",
  },
  {
    icon: FileText,
    title: "Instant PDF & Email Delivery",
    body: "Render branded PDF invoices and email them with a public, tokenized payment link in one click.",
    span: "md:col-span-2",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    body: "Owner and member roles gate destructive actions, billing, and team management without leaking tenant data.",
    span: "md:col-span-4",
  },
];

const KPIS = [
  { label: "Total Revenue", value: "£24,500", tone: "text-emerald-600" },
  { label: "Pending", value: "£3,200", tone: "text-amber-600" },
  { label: "Overdue", value: "£1,150", tone: "text-rose-600" },
];

const BARS = [38, 52, 44, 68, 58, 82];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <BrandMark />
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <section
        className="border-b border-slate-200"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <FadeInStagger>
            <FadeInItem>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                B2B invoicing for modern teams
              </span>
            </FadeInItem>
            <FadeInItem>
              <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                Run billing, projects, and teams in one workspace
              </h1>
            </FadeInItem>
            <FadeInItem>
              <p className="mx-auto mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
                InvoiceFlow helps you manage clients, send professional invoices, and track revenue
                across organizations with clear role-based access.
              </p>
            </FadeInItem>
            <FadeInItem>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <Play className="h-4 w-4" />
                  Try Live Demo (1-Click)
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-lg px-6 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign In
                </Link>
              </div>
            </FadeInItem>
          </FadeInStagger>

          <div className="relative mx-auto mt-14 h-64 w-full max-w-3xl sm:h-80">
            <Hero3DScene />
          </div>

          <div className="mx-auto mt-14 max-w-4xl text-left">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <div className="ml-3 flex-1 truncate rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500">
                  app.invoiceflow.dev/demo-studio/dashboard
                </div>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-3">
                {KPIS.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-lg border border-slate-200/80 bg-white p-4 shadow-sm"
                  >
                    <p className="text-xs font-medium text-slate-600">{kpi.label}</p>
                    <p className={`mt-1 text-xl font-semibold tabular-nums ${kpi.tone}`}>
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">vs last month</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 px-5 pb-5 lg:grid-cols-3">
                <div className="rounded-lg border border-slate-200/80 bg-white p-4 shadow-sm lg:col-span-2">
                  <p className="text-xs font-semibold text-slate-800">Revenue last 6 months</p>
                  <div className="mt-3 flex h-32 items-end gap-2">
                    {BARS.map((height, idx) => (
                      <div
                        key={idx}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-indigo-500 to-indigo-400"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-800">Recent invoice</p>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Paid
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-900">INV-0005</p>
                  <p className="text-xs text-slate-600">Brightside Co</p>
                  <p className="mt-2 text-lg font-semibold tabular-nums text-slate-900">£1,440.00</p>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100">
                    <div className="h-1.5 w-full rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">
              Interactive product preview — sign in to explore the live demo workspace.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-2xl font-semibold text-slate-900">
          Built for teams that bill
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-600">
          A focused feature set that covers the full billing lifecycle without the bloat.
        </p>

        <FadeInStagger className="mt-10 grid gap-4 md:grid-cols-6">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <FadeInItem
                key={feature.title}
                className={`rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-slate-300 hover:shadow-md ${feature.span}`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{feature.body}</p>
              </FadeInItem>
            );
          })}
        </FadeInStagger>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-slate-900">Start invoicing in minutes</h2>
          <p className="max-w-xl text-sm text-slate-600">
            Create an account or jump straight into the seeded demo workspace with sample clients,
            projects, and invoices.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Play className="h-4 w-4" />
              Try Live Demo (1-Click)
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}