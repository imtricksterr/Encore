import Link from "next/link";
import { setFollow } from "@/app/actions/follows";
import { FollowSubmit } from "@/components/follow-submit";
import { getCurrentUser } from "@/lib/session";
import { getSignInHref } from "@/lib/sign-in";
import { isFollowing } from "@/lib/users";

export async function FollowButton({ userId }: { userId: string }) {
  const viewer = await getCurrentUser();

  if (!viewer?.id) {
    return (
      <Link href={getSignInHref(`/users/${userId}`)} className="text-sm underline">
        Sign in to follow
      </Link>
    );
  }
  if (viewer.id === userId) return null;

  const following = await isFollowing(viewer.id, userId);

  return (
    <form action={setFollow.bind(null, userId, !following)}>
      <FollowSubmit isFollowing={following} />
    </form>
  );
}
