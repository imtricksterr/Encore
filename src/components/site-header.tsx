import Link from "next/link";
import { Suspense } from "react";
import { signInWithGitHub, signOutUser } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/session";

async function UserMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <form action={signInWithGitHub.bind(null, "/artists")}>
        <button className="cursor-pointer hover:underline">Sign in</button>
      </form>
    );
  }

  return (
    <form action={signOutUser} className="flex items-center gap-4">
      <span className="font-medium">{user.name ?? "Signed in"}</span>
      <button className="cursor-pointer text-neutral-500 hover:underline">Sign out</button>
    </form>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-neutral-500/20">
      <nav className="mx-auto flex w-full max-w-5xl items-center gap-6 px-6 py-4 text-sm">
        <Link href="/" className="text-lg font-bold tracking-tight">
          encore
        </Link>
        <Link href="/artists" className="hover:underline">
          Artists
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
