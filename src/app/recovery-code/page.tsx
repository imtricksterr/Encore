import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { finishRecoveryCode } from "@/app/actions/recovery";
import { CopyButton } from "@/components/copy-button";
import { ReplaceCodeForm } from "@/components/replace-code-form";
import { prisma } from "@/lib/prisma";
import { hashRecoveryCode, readShownRecoveryCode } from "@/lib/recovery-code";
import { getCurrentUser } from "@/lib/session";
import { getRecoveryCodeHref, getSafePath, getSignInHref } from "@/lib/sign-in";

export const metadata: Metadata = { title: "Recovery code | Encore" };

type SearchParams = PageProps<"/recovery-code">["searchParams"];

async function RecoveryCode({ searchParams }: { searchParams: SearchParams }) {
  const returnTo = getSafePath((await searchParams).from);
  const viewerId = (await getCurrentUser())?.id;
  if (!viewerId) redirect(getSignInHref(getRecoveryCodeHref(returnTo)));

  const [code, password] = await Promise.all([
    readShownRecoveryCode(),
    prisma.password.findUnique({ where: { userId: viewerId }, select: { recoveryHash: true } }),
  ]);

  if (!password) {
    return (
      <p className="text-center text-muted">
        You don&apos;t need a recovery code, because your account doesn&apos;t use a password.
      </p>
    );
  }
  if (!code || hashRecoveryCode(viewerId, code) !== password.recoveryHash) {
    return <ReplaceCodeForm returnTo={returnTo} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-center text-balance text-muted">
        Save this somewhere safe. It&apos;s the only way back in if you forget your password, and
        you won&apos;t see it again.
      </p>
      <p className="rounded-lg border border-line bg-surface px-4 py-5 text-center font-mono text-lg font-semibold whitespace-nowrap select-all">
        {code}
      </p>
      <div className="flex flex-col gap-3">
        <CopyButton text={code} />
        <form action={finishRecoveryCode.bind(null, returnTo)}>
          <button className="w-full cursor-pointer rounded-full bg-accent px-5 py-3 font-medium text-on-accent transition hover:opacity-80">
            I&apos;ve saved it
          </button>
        </form>
      </div>
    </div>
  );
}

export default function RecoveryCodePage({ searchParams }: PageProps<"/recovery-code">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-8 px-6 py-16">
      <h1 className="text-center text-4xl font-bold tracking-tight">Recovery code</h1>
      <Suspense fallback={<p className="text-center text-muted">Loading...</p>}>
        <RecoveryCode searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
