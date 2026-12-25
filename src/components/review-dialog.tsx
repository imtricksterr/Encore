"use client";

import { useRef } from "react";
import { ReviewForm } from "@/components/review-form";
import { StarRating } from "@/components/star-rating";

type ReviewDialogProps = {
  albumId: string;
  albumTitle: string;
  review: { id: string; rating: number | null; body: string | null } | null;
};

export function ReviewDialog({ albumId, albumTitle, review }: ReviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        {review?.rating && (
          <p className="flex items-center gap-2 text-sm">
            <span className="text-neutral-500">Your rating</span>
            <StarRating rating={review.rating} className="text-lg" />
          </p>
        )}
        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          className="cursor-pointer rounded-full border border-neutral-500/40 px-5 py-2 text-sm font-medium transition hover:border-current"
        >
          {review ? "Edit review" : "Rate or review"}
        </button>
      </div>
      <dialog
        ref={dialogRef}
        aria-label={`Review ${albumTitle}`}
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-xl border border-neutral-500/30 bg-background text-foreground backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-semibold wrap-anywhere">{albumTitle}</h2>
            <button
              type="button"
              onClick={close}
              className="cursor-pointer text-sm text-neutral-500 hover:underline"
            >
              Close
            </button>
          </div>
          <ReviewForm key={review?.id ?? "new"} albumId={albumId} review={review} onDone={close} />
        </div>
      </dialog>
    </>
  );
}
