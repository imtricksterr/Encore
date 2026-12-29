import Link from "next/link";
import { Suspense } from "react";
import { signInWithGitHub, signOutUser } from "@/app/actions/auth";
import { Artwork } from "@/components/artwork";
import { getCurrentUser } from "@/lib/session";
import { displayName } from "@/lib/users";

async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <form action={signInWithGitHub.bind(null, "/")}>
        <button className="cursor-pointer hover:underline">Sign in</button>
      </form>
    );
  }

  const name = displayName(user);

  return (
    <div className="flex items-center gap-4">
      <Link
        href={`/users/${user.id}`}
        className="flex items-center gap-2 font-medium hover:underline"
      >
        <span className="w-7 text-xs">
          <Artwork src={user.image ?? null} name={name} sizes="28px" rounded="rounded-full" />
        </span>
        <span className="sr-only sm:not-sr-only">{name}</span>
      </Link>
      <form action={signOutUser}>
        <button className="cursor-pointer text-muted hover:underline">Sign out</button>
      </form>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <nav className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4 text-sm sm:gap-x-6">
        <Link href="/" className="font-display text-xl font-bold tracking-tight text-accent">
          encore
        </Link>
        <Link href="/artists" className="hover:underline">
          Artists
        </Link>
        <Link href="/people" className="hover:underline">
          People
        </Link>
        <Link href="/for-you" className="hover:underline">
          For you
        </Link>
        <Link href="/discover" className="hover:underline">
          Discover
        </Link>
        <div className="ml-auto">
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}
