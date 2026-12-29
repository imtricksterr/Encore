import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signInWithGitHub } from "@/app/actions/auth";
import { RecommendationGrid } from "@/components/recommendation-grid";
import { getCurrentUser } from "@/lib/session";
import { getRecommendations } from "@/lib/taste";

export const metadata: Metadata = { title: "For you | Encore" };

async function Recommendations() {
  const viewerId = (await getCurrentUser())?.id;

  if (!viewerId) {
    return (
      <form action={signInWithGitHub.bind(null, "/for-you")} className="text-muted">
        <button className="cursor-pointer text-foreground underline">Sign in</button> to get picks
        based on your ratings and favorites.
      </form>
    );
  }

  const recommendations = await getRecommendations(viewerId);

  if (recommendations.length === 0) {
    return (
      <p className="text-muted">
        Nothing to suggest yet. Rate an album you like or favorite an artist, starting from the{" "}
        <Link href="/artists" className="text-foreground underline">
          artists page
        </Link>
        .
      </p>
    );
  }

  return <RecommendationGrid recommendations={recommendations} />;
}

export default function ForYouPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold tracking-tight">What should I listen to next?</h1>
        <p className="text-muted">Picked from your ratings and favorites.</p>
      </div>
      <Suspense fallback={<p className="text-muted">Finding albums...</p>}>
        <Recommendations />
      </Suspense>
    </main>
  );
}
