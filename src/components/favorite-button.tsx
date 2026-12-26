import { setFavorite } from "@/app/actions/favorites";
import { FavoriteSubmit } from "@/components/favorite-submit";

type FavoriteButtonProps = {
  kind: "album" | "artist";
  id: string;
  isFavorite: boolean;
};

export function FavoriteButton({ kind, id, isFavorite }: FavoriteButtonProps) {
  return (
    <form action={setFavorite.bind(null, kind, id, !isFavorite)}>
      <FavoriteSubmit isFavorite={isFavorite} />
    </form>
  );
}
