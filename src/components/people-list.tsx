import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { displayName, type Person } from "@/lib/users";

export function PeopleList({ people, emptyText }: { people: Person[]; emptyText: string }) {
  if (people.length === 0) return <p className="text-muted">{emptyText}</p>;

  return (
    <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
      {people.map((person) => {
        const name = displayName(person);
        return (
          <li key={person.id}>
            <Link
              href={`/users/${person.id}`}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-accent"
            >
              <div className="w-12 shrink-0">
                <Artwork src={person.image} name={name} sizes="48px" rounded="rounded-full" />
              </div>
              <span className="min-w-0 font-medium wrap-anywhere">{name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
