import Link from "next/link";
import type { ReactNode } from "react";
import { Artwork } from "@/components/artwork";

type AlbumCardProps = {
  album: { id: string; title: string; coverUrl: string | null };
  sizes: string;
  children?: ReactNode;
};

export function AlbumCard({ album, sizes, children }: AlbumCardProps) {
  return (
    <Link href={`/albums/${album.id}`} className="group flex flex-col gap-2">
      <Artwork src={album.coverUrl} name={album.title} sizes={sizes} />
      <div>
        <p className="text-sm font-medium wrap-anywhere group-hover:underline">{album.title}</p>
        {children}
      </div>
    </Link>
  );
}
