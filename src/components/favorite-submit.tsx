"use client";

import { useFormStatus } from "react-dom";

export function FavoriteSubmit({ isFavorite }: { isFavorite: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={pending}
      aria-pressed={isFavorite}
      className={`flex cursor-pointer items-center gap-2 rounded-full border bg-surface px-5 py-2 text-sm font-medium transition hover:border-accent disabled:opacity-50 ${
        isFavorite ? "border-accent" : "border-line"
      }`}
    >
      <span aria-hidden className="text-accent">
        {isFavorite ? "♥" : "♡"}
      </span>
      Favorite
    </button>
  );
}
