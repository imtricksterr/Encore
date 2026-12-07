export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">encore</h1>
      <p className="max-w-md text-lg text-neutral-500">
        Track the albums you listen to. Rate, review, and share your taste in music.
      </p>
      <div className="flex gap-3">
        <a
          href="/api/auth/signin"
          className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-80"
        >
          Get started
        </a>
      </div>
    </main>
  );
}
