import Image, { type StaticImageData } from "next/image";

/** A photo across the whole screen that drifts a little as you scroll past. */
export default function Photo({ src, alt }: { src: StaticImageData; alt: string }) {
  return <div className="relative h-[58vw] max-h-[44rem] min-h-[18rem] overflow-hidden"><Image src={src} alt={alt} fill sizes="100vw" className="drift object-cover" /></div>;
}
