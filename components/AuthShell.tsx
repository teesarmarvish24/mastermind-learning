import Image, { type StaticImageData } from "next/image";
import shop from "@/public/photos/clothing-shop.jpg";
import engineer from "@/public/photos/engineer-screens.jpg";
import student from "@/public/photos/student-laptop.jpg";
import type { Org } from "@/lib/sites";

const PHOTOS: Record<Org, { photo: StaticImageData; alt: string; at: string }> = {
  learning: { photo: student, alt: "A man smiling as he works on a laptop at a kitchen table", at: "54% 30%" },
  scaleup: { photo: shop, alt: "Two people looking at a laptop in a clothing shop", at: "72% 60%" },
  "simulation-mastery": { photo: engineer, alt: "A woman working at a desk with several computer screens", at: "50% 50%" },
};

/** Log-in and sign-up: the form on the organisation’s dark colour, and a photo cut along the slope of the stroke in the logo. */
export default function AuthShell({ site, children }: { site: Org; children: React.ReactNode }) {
  const { photo, alt, at } = PHOTOS[site];
  return (
    <div className="on-navy relative overflow-hidden grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:min-h-[calc(100svh-5rem)]">
      <div className="auth-photo relative order-first lg:order-last h-[30vh] min-h-[13rem] lg:h-auto"><div className="absolute inset-0"><Image src={photo} alt={alt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" style={{ objectPosition: at }} /></div></div>
      <div className="enter relative z-10 w-full max-w-[30rem] mx-auto lg:mr-4 xl:mr-10 px-5 pt-8 pb-16 lg:py-16 self-center">{children}</div>
    </div>
  );
}
