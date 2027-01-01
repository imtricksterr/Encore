"use client";

import { useActionState } from "react";
import { replaceRecoveryCode } from "@/app/actions/recovery";
import { PASSWORD_MAX, type AccountState } from "@/lib/account-rules";

export function ReplaceCodeForm({ returnTo }: { returnTo: string }) {
  const [state, submit, isPending] = useActionState<AccountState, FormData>(
    replaceRecoveryCode,
    {},
  );

  return (
    <form action={submit} className="flex flex-col gap-4">
      <input type="hidden" name="from" value={returnTo} />
      <p className="text-center text-muted">
        Enter your password to get a new recovery code. Your old code will stop working.
      </p>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={PASSWORD_MAX}
          required
          className="w-full rounded-lg border border-line bg-surface px-4 py-2.5"
        />
      </label>
      <p aria-live="polite" className="text-sm empty:hidden">
        {state.error}
      </p>
      <button
        disabled={isPending}
        className="cursor-pointer rounded-full bg-accent px-5 py-3 font-medium text-on-accent transition hover:opacity-80 disabled:opacity-50"
      >
        {isPending ? "One moment..." : "Get a new code"}
      </button>
    </form>
  );
}
