import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DiscoverForm } from "@/components/discover-form";
import { getRemainingRequests } from "@/lib/discover-usage";
import { getCurrentUser } from "@/lib/session";
import { getSignInHref } from "@/lib/sign-in";

export const metadata: Metadata = { title: "Discover | Encore" };

async function Discover() {
  const viewerId = (await getCurrentUser())?.id;

  if (!viewerId) {
    return (
      <p className="text-muted">
        <Link href={getSignInHref("/discover")} className="text-foreground underline">
          Sign in
        </Link>{" "}
        to ask for
        music recommendations.
      </p>
    );
  }

  return <DiscoverForm remaining={await getRemainingRequests(viewerId)} />;
}

export default function DiscoverPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight">Discover</h1>
        <p className="text-muted">Describe what you&apos;re in the mood for and get albums to match.</p>
      </div>
      <Suspense fallback={<p className="text-muted">Loading...</p>}>
        <Discover />
      </Suspense>
    </main>
  );
}
