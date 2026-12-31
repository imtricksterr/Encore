import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountOptions } from "@/components/account-options";

export const metadata: Metadata = { title: "Sign in | Encore" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-8 px-6 py-16">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Sign in</h1>
        <p className="text-balance text-muted">Rate albums, pick favorites, and follow friends.</p>
      </div>
      <Suspense fallback={<p className="text-center text-muted">Loading...</p>}>
        <AccountOptions mode="sign-in" searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
