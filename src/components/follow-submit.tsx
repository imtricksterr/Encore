"use client";

import { useFormStatus } from "react-dom";

export function FollowSubmit({ isFollowing }: { isFollowing: boolean }) {
  const { pending } = useFormStatus();
  const colors = isFollowing
    ? "border-line bg-surface hover:border-accent"
    : "border-accent bg-accent text-on-accent hover:opacity-80";

  return (
    <button
      disabled={pending}
      className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-medium transition disabled:opacity-50 ${colors}`}
    >
      {isFollowing ? "Unfollow" : "Follow"}
    </button>
  );
}
