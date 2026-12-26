import { signInWithGitHub } from "@/app/actions/auth";
import { setFollow } from "@/app/actions/follows";
import { FollowSubmit } from "@/components/follow-submit";
import { getCurrentUser } from "@/lib/session";
import { isFollowing } from "@/lib/users";

export async function FollowButton({ userId }: { userId: string }) {
  const viewer = await getCurrentUser();

  if (!viewer?.id) {
    return (
      <form action={signInWithGitHub.bind(null, `/users/${userId}`)}>
        <button className="cursor-pointer text-sm underline">Sign in to follow</button>
      </form>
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
