import { requireUser } from "@/lib/auth/session";
import { getPlan, planName, limitsFor } from "@/lib/plans";
import { canSeeMarketInsights } from "@/lib/access";
import { getT } from "@/i18n/server";
import { DashboardNav } from "@/components/dashboard/nav";
import { TEAM_PLANS } from "@/lib/team-plans";
import { VerifyBanner } from "@/components/dashboard/verify-banner";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const plan = getPlan(user.plan);
  return (
    <div className="container-x grid grid-cols-1 gap-8 py-8 lg:grid-cols-[230px_1fr] lg:gap-12 lg:py-12 print:block print:p-0">
      <div className="print:hidden">
        <DashboardNav role={user.role} planName={planName(plan, await getT())} insights={canSeeMarketInsights(user)} analytics={limitsFor(user).analytics} team={user.role === "CLIENT" && (!!user.teamOwner || TEAM_PLANS.includes(user.plan))} />
      </div>
      <div className="min-w-0">
        {!user.emailVerifiedAt && <div className="print:hidden"><VerifyBanner email={user.email} /></div>}
        {children}
      </div>
    </div>
  );
}
