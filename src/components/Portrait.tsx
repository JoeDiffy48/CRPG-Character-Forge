"use client";

import { usePortraitSrc } from "@/lib/portraitStore";

export default function Portrait({ portrait, alt, className }: { portrait?: string; alt: string; className?: string }) {
  const src = usePortraitSrc(portrait);
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />;
}
