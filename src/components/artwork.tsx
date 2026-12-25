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
      className={`relative flex aspect-square w-full items-center justify-center overflow-hidden bg-neutral-500/15 ${rounded}`}
    >
      <span aria-hidden className="text-4xl font-bold text-neutral-500/50">
        {name.charAt(0).toUpperCase()}
      </span>
      {src && <Image src={src} alt="" fill sizes={sizes} className="object-cover" />}
    </div>
  );
}
