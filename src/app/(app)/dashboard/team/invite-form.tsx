"use client";

import { useFormAction } from "@/components/forms/use-form-action";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/field";
import { inviteMemberAction } from "./actions";
import { useT } from "@/i18n/client";

export function InviteForm({ disabled }: { disabled: boolean }) {
  const tr = useT();
  const [state, onSubmit, pending] = useFormAction(inviteMemberAction);
  return (
    <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
      <Field label={tr("E-mail of the person to invite")} error={state?.fieldErrors?.email}>
        <Input name="email" type="email" required autoComplete="off" disabled={disabled} placeholder="nom@agence.com" />
      </Field>
      <Button type="submit" loading={pending} disabled={disabled}>
        {tr("Send the invitation")}</Button>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  );
}
