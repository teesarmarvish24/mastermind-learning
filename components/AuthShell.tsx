import Image, { type StaticImageData } from "next/image";
import shop from "@/public/photos/clothing-shop.jpg";
import student from "@/public/photos/student-laptop.jpg";

const SIDES = {
  learning: { photo: student as StaticImageData, alt: "A man smiling as he works on a laptop at a kitchen table", at: "54% 30%" },
  business: { photo: shop as StaticImageData, alt: "Two people looking at a laptop in a clothing shop", at: "72% 60%" },
};

/** Log-in and sign-up: the form on navy, and a photo cut along the slope of the orange stroke in the logo. */
export default function AuthShell({ side = "learning", children }: { side?: keyof typeof SIDES; children: React.ReactNode }) {
  const { photo, alt, at } = SIDES[side];
  return (
    <div className="on-navy relative overflow-hidden grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:min-h-[calc(100svh-5rem)]">
      <div className="auth-photo relative order-first lg:order-last h-[30vh] min-h-[13rem] lg:h-auto"><div className="absolute inset-0"><Image src={photo} alt={alt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" style={{ objectPosition: at }} /></div></div>
      <div className="enter relative z-10 w-full max-w-[30rem] mx-auto lg:mr-4 xl:mr-10 px-5 pt-8 pb-16 lg:py-16 self-center">{children}</div>
    </div>
  );
}
