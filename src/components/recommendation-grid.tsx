import { AlbumCard } from "@/components/album-card";

export type RecommendationItem = {
  album: { id: string; title: string; coverUrl: string | null; artists: { name: string }[] };
  reason: string;
};

export function RecommendationGrid({ recommendations }: { recommendations: RecommendationItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-5">
      {recommendations.map(({ album, reason }) => (
        <li key={album.id}>
          <AlbumCard
            album={album}
            sizes="(min-width: 768px) 20vw, (min-width: 640px) 33vw, 50vw"
            eager
          >
            <p className="text-sm">{album.artists.map((artist) => artist.name).join(", ")}</p>
            <p className="mt-1 text-xs text-muted wrap-anywhere">{reason}</p>
          </AlbumCard>
        </li>
      ))}
    </ul>
  );
}
