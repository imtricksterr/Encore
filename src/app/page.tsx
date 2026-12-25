import Link from "next/link";
import { signInWithGitHub } from "@/app/actions/auth";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">encore</h1>
      <p className="max-w-md text-lg text-neutral-500">
        Track the albums you listen to. Rate, review, and share your taste in music.
      </p>
      <div className="flex gap-3">
        <form action={signInWithGitHub.bind(null, "/artists")}>
          <button className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-80">
            Get started
          </button>
        </form>
        <Link
          href="/artists"
          className="rounded-full border border-current px-5 py-2.5 text-sm font-medium transition hover:opacity-80"
        >
          Browse artists
        </Link>
      </div>
    </main>
  );
}
