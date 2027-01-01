"use client";

import { useActionState } from "react";
import { resetPassword } from "@/app/actions/recovery";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  RECOVERY_CODE_MAX,
  USERNAME_MAX,
  type AccountState,
} from "@/lib/account-rules";

const LABEL = "flex flex-col gap-1.5 text-sm font-medium";
const INPUT = "w-full rounded-lg border border-line bg-surface px-4 py-2.5";

export function ResetForm({ returnTo }: { returnTo: string }) {
  const [state, submit, isPending] = useActionState<AccountState, FormData>(resetPassword, {});

  return (
    <form action={submit} className="flex flex-col gap-4">
      <input type="hidden" name="from" value={returnTo} />
      <label className={LABEL}>
        Username
        <input
          key={state.username}
          name="username"
          defaultValue={state.username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={USERNAME_MAX}
          required
          className={INPUT}
        />
      </label>
      <label className={LABEL}>
        Recovery code
        <input
          name="code"
          placeholder="XXXX-XXXX-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={RECOVERY_CODE_MAX}
          required
          className={`${INPUT} font-mono placeholder:text-muted`}
        />
      </label>
      <label className={LABEL}>
        New password
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX}
          required
          className={INPUT}
        />
      </label>
      <p className="text-xs text-muted">This signs you out everywhere else.</p>
      <p aria-live="polite" className="text-sm empty:hidden">
        {state.error}
      </p>
      <button
        disabled={isPending}
        className="cursor-pointer rounded-full bg-accent px-5 py-3 font-medium text-on-accent transition hover:opacity-80 disabled:opacity-50"
      >
        {isPending ? "One moment..." : "Set new password"}
      </button>
    </form>
  );
}
