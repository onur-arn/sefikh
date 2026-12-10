import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { sha256 } from "@/lib/auth/crypto";
import { db } from "@/lib/db";
import { Button, ButtonLink } from "@/components/ui/button";
import { acceptInviteAction } from "@/app/(app)/dashboard/team/actions";
import { TEAM_PLANS } from "@/lib/team-plans";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Join a team"), robots: { index: false } };
}

export default async function JoinTeamPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tr = await getT();
  const { token } = await searchParams;
  const invite = typeof token === "string" && token ? await db.teamInvite.findUnique({ where: { tokenHash: sha256(token) }, include: { team: { include: { owner: { select: { name: true, plan: true, clientProfile: { select: { studioName: true } } } } } } } }) : null;
  const valid = invite && !invite.acceptedAt && invite.expiresAt > new Date() && TEAM_PLANS.includes(invite.team.owner.plan);
  const user = await getCurrentUser();
  const owner = invite ? invite.team.owner.clientProfile?.studioName || invite.team.owner.name : "";
  const here = `/team/join?token=${typeof token === "string" ? token : ""}`;

  let body: React.ReactNode;
  if (!valid) body = <p className="mt-4 text-sm text-muted">{tr("This invitation is no longer valid. Ask the person who invited you to send a new one.")}</p>;
  else if (!user)
    body = (
      <>
        <p className="mt-4 text-sm text-muted">{tr("Sign in with {email} to accept. No account yet? Create one with this address, confirm it, then open this link again.", { email: invite.email })}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={`/login?next=${encodeURIComponent(here)}`}>{tr("Sign in")}</ButtonLink>
          <ButtonLink href="/register?role=client" variant="secondary">{tr("Create an account")}</ButtonLink>
        </div>
      </>
    );
  else if (user.email.toLowerCase() !== invite.email) body = <p className="mt-4 text-sm text-muted">{tr("This invitation was sent to {email}. Sign in with that address to accept it.", { email: invite.email })}</p>;
  else if (user.role !== "CLIENT") body = <p className="mt-4 text-sm text-muted">{tr("Only creative accounts can join a team.")}</p>;
  else if (!user.emailVerifiedAt) body = <p className="mt-4 text-sm text-muted">{tr("Confirm your e-mail address first with the link we sent you, then open this invitation again.")}</p>;
  else
    body = (
      <form action={acceptInviteAction} className="mt-6">
        <input type="hidden" name="id" value={invite.id} />
        <p className="mb-6 text-sm text-muted">{tr("You will share the projects, documents, library of makers and conversations of {name}, with all the features of the Premium plan.", { name: owner })}</p>
        <Button type="submit">{tr("Join the team")}</Button>
      </form>
    );

  return (
    <div className="container-x max-w-xl py-20">
      <p className="eyebrow">{tr("Team invitation")}</p>
      <h1 className="display mt-3 text-4xl">{valid ? tr("Join {name} on SEFIKH", { name: owner }) : tr("Invitation expired")}</h1>
      {body}
    </div>
  );
}
