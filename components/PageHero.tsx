import Image, { type StaticImageData } from "next/image";

/** The opening of a main page: words on the left, a photo running off the right edge, the moving background around both. */
export default function PageHero({ name, title, text, photo, alt, children }: { name?: string; title: string; text: string; photo: StaticImageData; alt: string; children?: React.ReactNode }) {
  return (
    <section className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:min-h-[calc(100svh-4rem)] lg:max-h-[860px] items-center">
      <div className="px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))] lg:pr-14 py-12 lg:py-16"><div className="enter clear">
        {name && <p className="font-semibold text-navy-700 mb-3">{name}</p>}
        <h1 className="title-page">{title}</h1>
        <p className="text-lg text-navy-900 leading-relaxed mt-5 max-w-[30rem]">{text}</p>
        {children && <div className="flex flex-wrap gap-3 mt-8">{children}</div>}
      </div></div>
      <Image src={photo} alt={alt} preload sizes="(min-width: 1024px) 55vw, 100vw" className="w-full h-[300px] sm:h-[440px] lg:h-[min(36rem,calc(100svh-12rem))] object-cover" />
    </section>
  );
}
