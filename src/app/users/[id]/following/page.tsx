import type { Metadata } from "next";
import { Suspense } from "react";
import { Connections } from "@/components/connections";

export const metadata: Metadata = { title: "Following | Encore" };

export default function FollowingPage({ params }: PageProps<"/users/[id]/following">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <Suspense fallback={<p className="text-muted">Loading people...</p>}>
        <Connections params={params} kind="following" />
      </Suspense>
    </main>
  );
}
