import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ResetForm } from "@/components/reset-form";
import { getCurrentUser } from "@/lib/session";
import { getSafePath } from "@/lib/sign-in";

export const metadata: Metadata = { title: "Forgot password | Encore" };

type SearchParams = PageProps<"/forgot-password">["searchParams"];

async function ResetOptions({ searchParams }: { searchParams: SearchParams }) {
  const returnTo = getSafePath((await searchParams).from);
  if (await getCurrentUser()) redirect(returnTo);
  return <ResetForm returnTo={returnTo} />;
}

export default function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-8 px-6 py-16">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Forgot password</h1>
        <p className="text-balance text-muted">
          Use the recovery code you saved to choose a new password.
        </p>
      </div>
      <Suspense fallback={<p className="text-center text-muted">Loading...</p>}>
        <ResetOptions searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
