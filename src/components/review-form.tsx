"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { deleteReview, saveReview } from "@/app/actions/reviews";
import { Stars } from "@/components/star-rating";
import { formatStars } from "@/lib/format";
import { MAX_RATING, MAX_REVIEW_LENGTH, type ReviewFormState } from "@/lib/review-rules";

type ReviewFormProps = {
  albumId: string;
  review: { rating: number | null; body: string | null } | null;
  onDone: () => void;
};

export function ReviewForm({ albumId, review, onDone }: ReviewFormProps) {
  const [state, submit, isSaving] = useActionState(
    async (previous: ReviewFormState, formData: FormData) => {
      const result = await saveReview(previous, formData);
      if (result.success) onDone();
      return result;
    },
    {},
  );
  const [, remove, isDeleting] = useActionState(async () => {
    await deleteReview(albumId);
    onDone();
  }, undefined);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [hovered, setHovered] = useState(0);
  const isPending = isSaving || isDeleting;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => submit(formData));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="albumId" value={albumId} />
      <fieldset className="flex items-center gap-3">
        <legend className="sr-only">Your rating</legend>
        <div className="relative text-4xl" onMouseLeave={() => setHovered(0)}>
          <Stars rating={hovered || rating} />
          <div className="absolute inset-0 flex">
            {Array.from({ length: MAX_RATING }, (_, index) => index + 1).map((value) => (
              <label
                key={value}
                onMouseEnter={() => setHovered(value)}
                className="relative flex-1 cursor-pointer rounded-sm has-focus-visible:outline-2"
              >
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className="sr-only"
                />
                <span className="sr-only">{formatStars(value)}</span>
              </label>
            ))}
          </div>
        </div>
        <span aria-hidden className="text-sm text-neutral-500">
          {hovered || rating ? formatStars(hovered || rating) : "Choose a rating"}
        </span>
      </fieldset>
      <textarea
        name="body"
        aria-label="Your review"
        placeholder="What did you think? (optional)"
        defaultValue={review?.body ?? ""}
        maxLength={MAX_REVIEW_LENGTH}
        rows={4}
        className="w-full rounded-md border border-neutral-500/40 bg-transparent p-3"
      />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition hover:opacity-80 disabled:opacity-50"
        >
          {isSaving ? "Saving..." : review ? "Update review" : "Save review"}
        </button>
        {review && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => startTransition(() => remove())}
            className="text-sm text-neutral-500 hover:underline disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-red-500 empty:hidden">
        {state.error}
      </p>
    </form>
  );
}
