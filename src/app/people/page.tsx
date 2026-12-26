import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { PeopleList } from "@/components/people-list";
import { searchPeople } from "@/lib/users";

type PeoplePageProps = PageProps<"/people">;

export const metadata: Metadata = { title: "People | Encore" };

async function PeopleResults({ searchParams }: Pick<PeoplePageProps, "searchParams">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const people = await searchPeople(query);
  return <PeopleList people={people} emptyText="No one matches that name." />;
}

export default function PeoplePage({ searchParams }: PeoplePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight">People</h1>
      <Form action="/people" className="flex gap-3">
        <input
          type="search"
          name="q"
          aria-label="Search people by name"
          placeholder="Search by name"
          maxLength={100}
          className="w-full max-w-sm rounded-full border border-line bg-surface px-5 py-2 placeholder:text-muted"
        />
        <button className="cursor-pointer rounded-full bg-accent px-5 py-2 text-sm font-medium text-on-accent transition hover:opacity-80">
          Search
        </button>
      </Form>
      <Suspense fallback={<p className="text-muted">Loading people...</p>}>
        <PeopleResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
