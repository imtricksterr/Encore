import Link from "next/link";
import { signInWithGitHub } from "@/app/actions/auth";
import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";
import { getFriendActivity, type FriendActivity } from "@/lib/activity";
import { formatDate } from "@/lib/format";
import { getCurrentUser } from "@/lib/session";
import { displayName } from "@/lib/users";

function getSubject(activity: FriendActivity, viewerId: string) {
  switch (activity.kind) {
    case "review":
    case "favoriteAlbum":
      return {
        verb: activity.kind === "review" ? "rated" : "added a favorite album:",
        name: activity.album.title,
        href: `/albums/${activity.album.id}`,
        image: activity.album.coverUrl,
        rounded: "rounded-md",
      };
    case "favoriteArtist":
      return {
        verb: "added a favorite artist:",
        name: activity.artist.name,
        href: `/artists/${activity.artist.id}`,
        image: activity.artist.imageUrl,
        rounded: "rounded-full",
      };
    case "follow":
      return {
        verb: "followed",
        name: activity.following.id === viewerId ? "you" : displayName(activity.following),
        href: `/users/${activity.following.id}`,
        image: activity.following.image,
        rounded: "rounded-full",
      };
  }
}

export async function FriendFeed() {
  const viewerId = (await getCurrentUser())?.id;

  if (!viewerId) {
    return (
      <form action={signInWithGitHub.bind(null, "/")} className="text-muted">
        <button className="cursor-pointer text-foreground underline">Sign in</button> to see what
        your friends are rating.
      </form>
    );
  }

  const activities = await getFriendActivity(viewerId);

  if (activities.length === 0) {
    return (
      <p className="text-muted">
        Nothing here yet.{" "}
        <Link href="/people" className="text-foreground underline">
          Find people to follow
        </Link>{" "}
        to see their ratings and favorites.
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-line">
      {activities.map((activity) => {
        const subject = getSubject(activity, viewerId);
        return (
          <li key={activity.key} className="flex gap-4 py-4">
            <div className="w-16 shrink-0">
              <Artwork
                src={subject.image}
                name={subject.name}
                sizes="64px"
                rounded={subject.rounded}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="wrap-anywhere">
                <Link href={`/users/${activity.user.id}`} className="font-medium hover:underline">
                  {displayName(activity.user)}
                </Link>{" "}
                <span className="text-muted">{subject.verb}</span>{" "}
                <Link href={subject.href} className="font-medium hover:underline">
                  {subject.name}
                </Link>
              </p>
              <div className="flex flex-wrap items-center gap-x-3 text-sm">
                {activity.kind === "review" && activity.rating && (
                  <StarRating rating={activity.rating} />
                )}
                <span className="text-muted">{formatDate(activity.createdAt, "DAY")}</span>
              </div>
              {activity.kind === "review" && activity.body && (
                <p className="line-clamp-3 max-w-prose pt-1 whitespace-pre-line wrap-anywhere">
                  {activity.body}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
