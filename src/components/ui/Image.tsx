import { useEffect, useRef, useState } from "react";
import type { ProductImage } from "../../data/products";

export function Image({
  image,
  eager = false,
  className = "",
}: {
  image: ProductImage;
  eager?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [image.src]);

  return (
    <img
      ref={ref}
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : undefined}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`img-shimmer ${loaded ? "is-loaded" : ""} ${className}`.trim()}
    />
  );
}
