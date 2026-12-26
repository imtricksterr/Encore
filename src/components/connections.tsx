import Link from "next/link";
import { notFound } from "next/navigation";
import { PeopleList } from "@/components/people-list";
import { displayName, getFollowers, getFollowing, getProfile } from "@/lib/users";

type ConnectionsProps = {
  params: Promise<{ id: string }>;
  kind: "followers" | "following";
};

export async function Connections({ params, kind }: ConnectionsProps) {
  const profile = await getProfile((await params).id);
  if (!profile) notFound();

  const people =
    kind === "followers" ? await getFollowers(profile.id) : await getFollowing(profile.id);

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link href={`/users/${profile.id}`} className="text-sm text-muted hover:underline">
          {displayName(profile)}
        </Link>
        <h1 className="text-4xl font-bold tracking-tight">
          {kind === "followers" ? "Followers" : "Following"}
        </h1>
      </div>
      <PeopleList
        people={people}
        emptyText={kind === "followers" ? "No followers yet." : "Not following anyone yet."}
      />
    </>
  );
}
