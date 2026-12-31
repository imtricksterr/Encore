"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function SignInSubmit({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={pending}
      className="w-full cursor-pointer rounded-full border border-line bg-surface px-5 py-3 font-medium transition hover:border-accent disabled:opacity-50"
    >
      {children}
    </button>
  );
}
