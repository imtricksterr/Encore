import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Artwork } from "@/components/artwork";
import { FollowButton } from "@/components/follow-button";
import { RecentActivity } from "@/components/recent-activity";
import { RecoveryCodeLink } from "@/components/recovery-code-link";
import { UserFavorites } from "@/components/user-favorites";
import { UserRatings } from "@/components/user-ratings";
import { displayName, getProfile } from "@/lib/users";

type UserPageProps = PageProps<"/users/[id]">;

export async function generateMetadata({ params }: UserPageProps): Promise<Metadata> {
  const profile = await getProfile((await params).id);
  return { title: `${profile ? displayName(profile) : "Person not found"} | Encore` };
}

async function Profile({ params }: Pick<UserPageProps, "params">) {
  const profile = await getProfile((await params).id);
  if (!profile) notFound();

  const name = displayName(profile);
  const { followers, following, reviews } = profile._count;

  return (
    <>
      <header className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-center">
          <div className="w-28 shrink-0">
            <Artwork src={profile.image} name={name} sizes="112px" rounded="rounded-full" />
          </div>
          <div className="flex min-w-0 flex-col items-start gap-3">
            <h1 className="text-4xl font-bold tracking-tight wrap-anywhere">{name}</h1>
            {profile.bio && <p className="max-w-prose">{profile.bio}</p>}
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <li>
                {reviews} {reviews === 1 ? "rating" : "ratings"}
              </li>
              <li>
                <Link href={`/users/${profile.id}/followers`} className="hover:underline">
                  {followers} {followers === 1 ? "follower" : "followers"}
                </Link>
              </li>
              <li>
                <Link href={`/users/${profile.id}/following`} className="hover:underline">
                  {following} following
                </Link>
              </li>
            </ul>
            <Suspense fallback={null}>
              <FollowButton userId={profile.id} />
              <RecoveryCodeLink userId={profile.id} />
            </Suspense>
          </div>
        </div>
        <RecentActivity userId={profile.id} />
      </header>
      <UserFavorites userId={profile.id} />
      <UserRatings userId={profile.id} />
    </>
  );
}

export default function UserPage({ params }: UserPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <Suspense fallback={<p className="text-muted">Loading profile...</p>}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}
