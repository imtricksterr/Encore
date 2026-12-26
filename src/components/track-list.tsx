import { formatDuration } from "@/lib/format";

type TrackListProps = {
  tracks: { id: string; number: number | null; title: string; durationMs: number | null }[];
};

export function TrackList({ tracks }: TrackListProps) {
  if (tracks.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold">Songs</h2>
      <ol className="flex flex-col divide-y divide-line">
        {tracks.map((track) => (
          <li key={track.id} className="flex items-baseline gap-4 py-2.5">
            <span className="w-6 shrink-0 text-right text-sm text-muted tabular-nums">
              {track.number}
            </span>
            <span className="min-w-0 flex-1 wrap-anywhere">{track.title}</span>
            {track.durationMs && (
              <span className="text-sm text-muted tabular-nums">
                {formatDuration(track.durationMs)}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
