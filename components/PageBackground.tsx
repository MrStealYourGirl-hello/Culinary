import Image from "next/image";

export default function PageBackground() {
    return (
        <>
          <Image
             src="/images/Background.png"
             alt=""
             fill
             priority
             sizes="100vw"
             className="-z-10 object-cover object-[50%_65%] opacity-20"
          />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[var(--background)] to-transparent"/>
        </>
    );
}