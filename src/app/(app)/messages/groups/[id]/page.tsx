import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Settings2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { eligibleCompanies, getGroupForUser } from "@/lib/groups";
import { GroupChat } from "@/components/messages/group-chat";
import { GroupMembersForm } from "@/components/messages/group-members-form";
import { updateGroupMembersAction } from "../actions";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Project group"), robots: { index: false } };
}

export default async function GroupPage({ params }: PageProps<"/messages/groups/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/messages/groups/${id}`);
  const found = await getGroupForUser(user, id);
  if (!found) notFound();
  const { group, role } = found;
  const tr = await getT();
  const companies = role === "client" ? await eligibleCompanies(user.workspaceId, group.project.id) : [];
  // Un artisan déjà membre reste dans la liste même sans conversation.
  for (const m of group.members) if (!companies.some((c) => c.id === m.companyId)) companies.unshift({ id: m.companyId, name: m.company.name, detail: "", kind: "", rank: 2 });

  return (
    <div className="container-x py-10">
      <Link href="/messages/groups" className="folio inline-flex items-center gap-1.5 hover:text-ink">
        <ArrowLeft className="size-3.5" /> {tr("Project groups")}
      </Link>
      <header className="mt-4 flex flex-wrap items-end gap-4">
        <div className="mr-auto">
          <h1 className="display text-4xl">{group.name}</h1>
          <p className="mt-1 text-[13px] text-muted">
            {role === "client" ? (
              <Link href={`/dashboard/projects/${group.project.id}`} className="hover:underline">{tr("Project: {title}", { title: group.project.title })}</Link>
            ) : (
              tr("Project: {title}", { title: group.project.title })
            )}
            {" · "}
            {tr("{count} maker(s)", { count: group.members.length })}
          </p>
        </div>
        {role === "client" && (
          // Panneau flottant : il s'ouvre par-dessus la page sans la décaler.
          <details className="group relative">
            <summary className="flex h-10 cursor-pointer list-none items-center gap-2 border border-line bg-paper px-4 text-[13px] font-medium hover:border-ink/40 [&::-webkit-details-marker]:hidden">
              <Settings2 className="size-4" /> {tr("Manage the group")}
            </summary>
            <div className="absolute right-0 z-30 mt-2 w-[min(92vw,28rem)] border border-line bg-paper p-5 shadow-2xl">
              <GroupMembersForm action={updateGroupMembersAction} companies={companies} hidden={{ groupId: group.id }} defaultName={group.name} selected={group.members.map((m) => m.companyId)} submitLabel={tr("Save")} />
            </div>
          </details>
        )}
      </header>
      <div className="mt-8">
        <GroupChat groupId={group.id} />
      </div>
    </div>
  );
}
