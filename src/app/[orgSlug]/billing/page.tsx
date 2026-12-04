import { requireOrg } from "@/lib/session";
import BillingActions from "./BillingActions";
import { openBillingPortal, startCheckout } from "./actions";

export default async function BillingPage({
  params,
  searchParams,
}: {
  params: { orgSlug: string };
  searchParams: { success?: string; canceled?: string };
}) {
  const { organization, role } = await requireOrg(params.orgSlug);
  const isOwner = role === "OWNER";

  if (!isOwner) {
    return (
      <div className="rounded-lg border border-white/10 bg-slate-900/60 p-6">
        <h1 className="text-xl font-semibold text-slate-100">Billing</h1>
        <p className="mt-2 text-sm text-slate-300">Only the owner can manage billing.</p>
      </div>
    );
  }

  const upgradeAction = startCheckout.bind(null, params.orgSlug);
  const portalAction = openBillingPortal.bind(null, params.orgSlug);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-100">Billing</h1>
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            organization.plan === "PRO"
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-white/10 text-slate-100"
          }`}
        >
          {organization.plan}
        </span>
      </div>

      {searchParams.success ? (
        <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {organization.plan === "FREE"
            ? "Updating your plan... refresh in a few seconds."
            : "Payment received, your plan will update in a few seconds."}
        </div>
      ) : null}
      {searchParams.canceled ? (
        <div className="rounded-md border border-white/10 bg-slate-900/50 p-3 text-sm text-slate-100">
          Checkout canceled.
        </div>
      ) : null}

      <div className="rounded-lg border border-white/10 bg-slate-900/60 p-6">
        <h2 className="text-sm font-medium text-slate-200">Current plan</h2>
        <p className="mt-2 text-2xl font-semibold text-slate-100">{organization.plan}</p>
        {organization.stripeCurrentPeriodEnd ? (
          <p className="mt-1 text-sm text-slate-300">
            Current period ends: {organization.stripeCurrentPeriodEnd.toISOString().slice(0, 10)}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-white/10 bg-slate-900/60 p-6">
          <h3 className="text-lg font-semibold text-slate-100">FREE</h3>
          <p className="mt-1 text-sm text-slate-300">Up to 5 invoices per month</p>
          <ul className="mt-3 space-y-1 text-sm text-slate-100">
            <li>• 5 invoices / month</li>
            <li>• Core features</li>
          </ul>
        </div>
        <div className="rounded-lg border border-white/10 bg-slate-900/60 p-6">
          <h3 className="text-lg font-semibold text-slate-100">PRO</h3>
          <p className="mt-1 text-sm text-slate-300">Unlimited invoices, GBP 9 per month</p>
          <ul className="mt-3 space-y-1 text-sm text-slate-100">
            <li>• Unlimited invoices</li>
            <li>• GBP 9 / month</li>
          </ul>
        </div>
      </div>

      <div className="rounded-lg border border-white/10 bg-slate-900/60 p-6">
        {organization.plan === "FREE" ? (
          <BillingActions action={upgradeAction} label="Upgrade to PRO" />
        ) : (
          <BillingActions action={portalAction} label="Manage subscription" />
        )}
      </div>
    </div>
  );
}
