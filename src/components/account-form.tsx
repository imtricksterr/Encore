"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInWithPassword, signUp } from "@/app/actions/accounts";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  USERNAME_MAX,
  USERNAME_MIN,
  type AccountState,
} from "@/lib/account-rules";

const INPUT = "w-full rounded-lg border border-line bg-surface px-4 py-2.5";

export function AccountForm({ mode, returnTo }: { mode: "sign-in" | "sign-up"; returnTo: string }) {
  const isNew = mode === "sign-up";
  const [state, submit, isPending] = useActionState<AccountState, FormData>(
    isNew ? signUp : signInWithPassword,
    {},
  );

  return (
    <form action={submit} className="flex flex-col gap-4">
      <input type="hidden" name="from" value={returnTo} />
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Username
        <input
          key={state.username}
          name="username"
          defaultValue={state.username}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          minLength={isNew ? USERNAME_MIN : undefined}
          maxLength={USERNAME_MAX}
          required
          className={INPUT}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? PASSWORD_MIN : undefined}
          maxLength={PASSWORD_MAX}
          required
          className={INPUT}
        />
      </label>
      {isNew && (
        <p className="text-xs text-muted">
          At least {PASSWORD_MIN} characters. Next, you&apos;ll get a recovery code in case you
          forget it.
        </p>
      )}
      {!isNew && (
        <Link
          href={`/forgot-password?${new URLSearchParams({ from: returnTo })}`}
          className="self-start text-sm text-muted underline"
        >
          Forgot password?
        </Link>
      )}
      <p aria-live="polite" className="text-sm empty:hidden">
        {state.error}
      </p>
      <button
        disabled={isPending}
        className="cursor-pointer rounded-full bg-accent px-5 py-3 font-medium text-on-accent transition hover:opacity-80 disabled:opacity-50"
      >
        {isPending ? "One moment..." : isNew ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
