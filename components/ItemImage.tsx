"use client";

import { useState } from "react";

export default function ItemImage({
    image,
    emoji,
    name,
    className = "",
} : {
    image?: string;
    emoji: string;
    name: string;
    className?: string;
}) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const src = image?.trim();

    if (!src || failedSrc === src)
        return (
          <div className={`flex items-center justify-center bg-orange-50 ${className}`}>
            {emoji}
          </div>
    );


return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
       src={src}
       alt={name}
       loading="lazy"
       onError={() => setFailedSrc(src)}
       className={`object-cover ${className}`} 
    />
  );
}