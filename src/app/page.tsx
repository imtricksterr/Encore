import { Suspense } from "react";
import { FriendFeed } from "@/components/friend-feed";
import { NewReleases } from "@/components/new-releases";
import { Trending } from "@/components/trending";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <h1 className="sr-only">Encore</h1>
      <NewReleases />
      <Trending />
      <section className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Friend activity</h2>
        <Suspense fallback={<p className="text-muted">Loading activity...</p>}>
          <FriendFeed />
        </Suspense>
      </section>
    </main>
  );
}
