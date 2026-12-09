import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Account deleted"), robots: { index: false } };
}

export default async function AccountDeletedPage() {
  const tr = await getT();
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <h1 className="display text-4xl sm:text-5xl">{tr("Your account has been deleted.")}</h1>
      <p className="mt-4 max-w-md text-sm text-muted">{tr("Your account and its data have been permanently removed. Thank you for using SEFIKH.")}</p>
      <ButtonLink href="/" className="mt-10">
        {tr("Back to home")}</ButtonLink>
    </div>
  );
}
