import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { canManageTeam, teamOverview } from "@/lib/team";
import { EXTRA_SEAT_PRICE } from "@/lib/team-plans";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/misc";
import { cancelInviteAction, leaveTeamAction, removeMemberAction } from "./actions";
import { InviteForm } from "./invite-form";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("My team"), robots: { index: false } };
}

export default async function TeamPage() {
  const tr = await getT();
  const user = await requireUser("/dashboard/team");

  // Membre invité : il voit à quelle équipe il appartient et peut la quitter.
  if (user.teamOwner) {
    return (
      <>
        <header className="mb-8">
          <h1 className="display text-4xl sm:text-5xl">{tr("My team")}</h1>
        </header>
        <Card className="p-6">
          <p className="text-sm">{tr("You are a member of the team of {name}. You share their projects, documents, library of makers and conversations; the subscription is managed by {name}.", { name: user.teamOwner.name })}</p>
          <form action={leaveTeamAction} className="mt-5">
            <Button type="submit" variant="secondary">{tr("Leave the team")}</Button>
          </form>
        </Card>
      </>
    );
  }

  if (!canManageTeam(user)) {
    return (
      <>
        <header className="mb-8">
          <h1 className="display text-4xl sm:text-5xl">{tr("My team")}</h1>
        </header>
        <Card className="p-6">
          <p className="text-sm">{tr("The Premium plan includes 3 user accesses: invite your colleagues to share your projects, documents, library of makers and conversations.")}</p>
          <ButtonLink href="/subscription?for=creative" className="mt-5">{tr("See plans")}</ButtonLink>
        </Card>
      </>
    );
  }

  const { members, invites, seats, used } = await teamOverview(user.id);
  const full = used >= seats;
  return (
    <>
      <header className="mb-8">
        <h1 className="display text-4xl sm:text-5xl">{tr("My team")}</h1>
        <p className="mt-2 text-sm text-muted">{tr("Your team shares your projects, documents, library of makers and conversations. Each member signs in with their own account.")}</p>
      </header>

      <Card className="p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="display text-2xl">{tr("Accesses")}</h2>
          <p className="text-sm tabular-nums text-muted">{tr("{used} of {seats} accesses used", { used, seats })}</p>
        </div>
        <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
          <li className="flex items-center justify-between gap-4 py-3">
            <span>
              {user.name} <span className="text-muted">· {user.email}</span>
            </span>
            <span className="text-[12px] text-muted">{tr("Holder")}</span>
          </li>
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                {m.user.name} <span className="text-muted">· {m.user.email}</span>
              </span>
              <form action={removeMemberAction}>
                <input type="hidden" name="id" value={m.id} />
                <button type="submit" className="text-[12px] text-danger underline-offset-4 hover:underline">{tr("Remove")}</button>
              </form>
            </li>
          ))}
          {invites.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-4 py-3">
              <span className="text-muted">
                {i.email} · {tr("Invitation sent, valid until {date}", { date: tr.date(i.expiresAt) })}
              </span>
              <form action={cancelInviteAction}>
                <input type="hidden" name="id" value={i.id} />
                <button type="submit" className="text-[12px] text-muted underline-offset-4 hover:underline">{tr("Cancel")}</button>
              </form>
            </li>
          ))}
        </ul>

        <h3 className="mt-8 text-sm font-medium">{tr("Invite a colleague")}</h3>
        <InviteForm disabled={full} />
        <p className="mt-4 text-[12px] text-muted">
          {full
            ? tr("All your accesses are in use. To add one (€{price} / month per access), write to us at contact@sefikh.com.", { price: EXTRA_SEAT_PRICE })
            : tr("3 accesses are included in your plan, yours included. Then €{price} / month per additional access.", { price: EXTRA_SEAT_PRICE })}
        </p>
      </Card>
    </>
  );
}
