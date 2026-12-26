import Image from "next/image";

type ArtworkProps = {
  src: string | null;
  name: string;
  sizes: string;
  rounded?: string;
};

export function Artwork({ src, name, sizes, rounded = "rounded-md" }: ArtworkProps) {
  return (
    <div
      className={`relative flex aspect-square w-full items-center justify-center overflow-hidden bg-surface ${rounded}`}
    >
      <span aria-hidden className="text-4xl font-bold text-muted/60">
        {name.charAt(0).toUpperCase()}
      </span>
      {src && <Image src={src} alt="" fill sizes={sizes} className="object-cover" />}
    </div>
  );
}
