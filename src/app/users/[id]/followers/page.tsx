import type { Metadata } from "next";
import { Suspense } from "react";
import { Connections } from "@/components/connections";

export const metadata: Metadata = { title: "Followers | Encore" };

export default function FollowersPage({ params }: PageProps<"/users/[id]/followers">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <Suspense fallback={<p className="text-muted">Loading people...</p>}>
        <Connections params={params} kind="followers" />
      </Suspense>
    </main>
  );
}
