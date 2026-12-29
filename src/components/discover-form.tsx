"use client";

import { useActionState } from "react";
import { discoverAlbums } from "@/app/actions/discover";
import { RecommendationGrid } from "@/components/recommendation-grid";
import { MAX_REQUEST_LENGTH, type DiscoverState } from "@/lib/discover-rules";

export function DiscoverForm({ remaining }: { remaining: number }) {
  const [state, submit, isPending] = useActionState<DiscoverState, FormData>(discoverAlbums, {
    remaining,
  });
  const left = state.remaining ?? remaining;
  const picks = state.recommendations ?? [];

  return (
    <div className="flex flex-col gap-10">
      <form action={submit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            name="request"
            defaultValue={state.request}
            aria-label="What do you want to hear?"
            placeholder="2hollis but calmer"
            maxLength={MAX_REQUEST_LENGTH}
            required
            className="w-full max-w-xl rounded-full border border-line bg-surface px-5 py-2 placeholder:text-muted"
          />
          <button
            disabled={isPending}
            className="cursor-pointer self-start rounded-full bg-accent px-5 py-2 text-sm font-medium whitespace-nowrap text-on-accent transition hover:opacity-80 disabled:opacity-50 sm:self-auto"
          >
            {isPending ? "Finding music..." : "Find music"}
          </button>
        </div>
        <p className="text-xs text-muted">
          {left} {left === 1 ? "request" : "requests"} left today. Request, ratings, and
          favorites are sent and processed by Anthropic.
        </p>
      </form>
      <div aria-live="polite" className={isPending ? "opacity-50 transition" : "transition"}>
        {state.error && <p>{state.error}</p>}
        {state.message && (
          <div className="flex flex-col gap-6">
            <p className="max-w-prose text-lg wrap-anywhere">
              {state.message}
              {state.isFallback &&
                picks.length > 0 &&
                " Here are some picks from your ratings and favorites instead."}
            </p>
            {picks.length > 0 && <RecommendationGrid recommendations={picks} />}
          </div>
        )}
      </div>
    </div>
  );
}
