import type { Metadata } from "next";
import Link from "next/link";
import { Download, Receipt } from "lucide-react";
import { BillingDetailsForm } from "@/components/billing/billing-details-form";
import { LegalDocForm } from "@/components/billing/legal-doc-form";
import { fileUrl } from "@/lib/utils";
import { billingParty } from "@/lib/invoices";
import { requireUser } from "@/lib/auth/session";
import { activeSubscription, expireSimulated, suspensionDate } from "@/lib/billing";
import { db } from "@/lib/db";
import { getPlan, planName } from "@/lib/plans";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/misc";
import { BillingControls } from "@/components/dashboard/billing-controls";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Plan & billing"), robots: { index: false } };
}

export default async function BillingPage() {
  const tr = await getT();
  const user = await requireUser("/dashboard/billing");
  if (user.teamOwner) {
    return (
      <>
        <header className="mb-8">
          <h1 className="display text-4xl sm:text-5xl">{tr("Plan & billing")}</h1>
        </header>
        <Card className="p-6">
          <p className="text-sm">{tr("Your Premium access is provided by the team of {name}, who manages the subscription and the invoices.", { name: user.teamOwner.name })}</p>
          <ButtonLink href="/dashboard/team" variant="secondary" className="mt-5">{tr("My team")}</ButtonLink>
        </Card>
      </>
    );
  }
  await expireSimulated(user.id);
  const [sub, payments, billing] = await Promise.all([activeSubscription(user.id), db.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 120 }), billingParty(user.id)]);
  const plan = getPlan(sub?.plan ?? user.plan);
  const legal = user.role === "PRO" && user.company ? await db.company.findUnique({ where: { id: user.company.id }, select: { independent: true, legalDocKey: true, legalDocName: true, legalDocAt: true } }) : null;
  const inCommitment = !!sub?.commitmentEndsAt && sub.commitmentEndsAt > new Date();
  // Paiement refusé : date de coupure (7 jours), ou accès déjà coupé.
  const unpaid = sub?.status === "PAST_DUE" && sub.pastDueSince ? { suspended: user.plan !== sub.plan, on: suspensionDate(sub.pastDueSince) } : null;

  return (
    <>
      <header className="mb-8">
        <h1 className="display text-4xl sm:text-5xl">{tr("Plan & billing")}</h1>
        <p className="mt-2 text-sm text-muted">{tr("Manage your subscription, payment methods and invoices.")}</p>
      </header>

      {unpaid && (
        <div role="alert" className="mb-6 border border-danger/40 bg-danger/5 px-5 py-4 text-sm text-danger">
          {unpaid.suspended
            ? tr("Your access is suspended because your last payment did not go through. Update your payment method to restore it.")
            : tr("Your last payment did not go through. Update your payment method before {date}, otherwise your access will be suspended.", { date: tr.date(unpaid.on) })}
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="flex-1">
            <p className="eyebrow">{tr("Current plan")}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className="display text-4xl">{planName(plan, tr)}</h2>
              {sub && <Badge tone={sub.status === "ACTIVE" ? (sub.cancelAtPeriodEnd ? "neutral" : "success") : "danger"}>{sub.status === "PAST_DUE" ? tr("Payment due") : sub.cancelAtPeriodEnd ? tr("Ends soon") : tr("Active")}</Badge>}
            </div>
            <p className="mt-1 text-sm text-muted">{tr(plan.tagline)}</p>
            {sub ? (
              <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-muted">{tr("Price")}</dt>
                  <dd className="mt-0.5 font-medium">{sub.term === "ANNUAL" ? tr("{amount} / year", { amount: tr.money(sub.amount, sub.currency) }) : tr("{amount} / month", { amount: tr.money(sub.amount, sub.currency) })}</dd>
                </div>
                <div>
                  <dt className="text-muted">{tr("Term")}</dt>
                  <dd className="mt-0.5 font-medium">{sub.term === "ANNUAL" ? tr("Annual billing") : tr("Monthly billing")}</dd>
                </div>
                <div>
                  <dt className="text-muted">{sub.cancelAtPeriodEnd ? tr("Ends on") : tr("Next payment")}</dt>
                  <dd className="mt-0.5 font-medium">{sub.currentPeriodEnd ? tr.date(sub.currentPeriodEnd) : "—"}</dd>
                </div>
                {inCommitment && (
                  <div className="sm:col-span-3">
                    <dt className="text-muted">{tr("Commitment")}</dt>
                    <dd className="mt-0.5">{tr("Until {date} — cancellation takes effect at that date.", { date: tr.date(sub.commitmentEndsAt!) })}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-6 text-sm">{tr("You are on the free plan. Upgrade at any time; monthly plans can be cancelled whenever you like.")}</p>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:w-56">
            <ButtonLink href={user.role === "PRO" ? "/upgrade" : "/subscription"}>{sub ? tr("Change plan") : tr("Upgrade")}</ButtonLink>
            {sub && <BillingControls cancelAtPeriodEnd={sub.cancelAtPeriodEnd} provider={sub.provider} hasCustomer={!!user.stripeCustomerId} />}
          </div>
        </div>
        {sub?.provider === "simulated" && <p className="mt-6 rounded-none bg-sand px-3 py-2 text-[12px] text-muted">{tr("Demo subscription (simulated payment, no real charge).")}</p>}
      </Card>

      <section className="mt-10">
        <h2 className="display text-3xl">{tr("Invoices & payments")}</h2>
        {payments.length === 0 ? (
          <p className="mt-4 rounded-none border border-dashed border-line p-10 text-center text-sm text-muted">{tr("No payment yet.")}</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-none border border-line bg-paper">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[12px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-3 font-medium">{tr("Date")}</th>
                  <th className="px-5 py-3 font-medium">{tr("Description")}</th>
                  <th className="px-5 py-3 font-medium">{tr("Amount")}</th>
                  <th className="px-5 py-3 font-medium">{tr("Status")}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-line/60 last:border-0">
                    <td className="px-5 py-3.5 whitespace-nowrap">{tr.date(p.createdAt)}</td>
                    <td className="px-5 py-3.5">{tr(p.description)}</td>
                    <td className="px-5 py-3.5 font-medium whitespace-nowrap">{tr.money(p.amount, p.currency)}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={p.status === "PAID" ? "success" : p.status === "FAILED" ? "danger" : "neutral"}>{p.status === "PAID" ? tr("Paid") : p.status === "FAILED" ? tr("Failed") : tr("Refunded")}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {p.status !== "FAILED" ? (
                        <Link href={`/dashboard/billing/invoices/${p.id}`} className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium underline decoration-brass underline-offset-4 hover:text-brass">
                          <Download className="size-3.5" /> {tr("Invoice (PDF)")}
                        </Link>
                      ) : (
                        <Receipt className="ml-auto size-4 text-line" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="display text-3xl">{tr("Billing details")}</h2>
        <p className="mt-1 text-sm text-muted">{tr("The company name, address and SIRET / VAT number printed on your SEFIKH invoices. If you leave them empty, we use the details of your profile.")}</p>
        <div className="mt-5">
          <BillingDetailsForm initial={{ company: billing.company, address: billing.address, vat: billing.vat }} />
        </div>
      </section>

      {legal && (
        <section className="mt-10">
          <h2 className="display text-3xl">{legal.independent ? tr("SIRENE notice (INSEE) or RNE extract") : tr("Kbis extract")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            {legal.independent
              ? tr("For sole traders and micro-entrepreneurs: your SIRENE registration notice (INSEE) or your extract from the National Business Register (RNE), less than 3 months old.")
              : tr("For companies (SARL, SAS…): your Kbis extract, less than 3 months old.")}{" "}
            {tr("The document is only visible to the SEFIKH team.")}
          </p>
          <div className="mt-5">
            <LegalDocForm current={legal.legalDocKey ? { name: legal.legalDocName ?? "document", url: fileUrl(legal.legalDocKey)!, date: tr.date(legal.legalDocAt!) } : null} />
          </div>
        </section>
      )}
    </>
  );
}
