/**
 * Generated illustration with responsive WebP sources (480/960[/1440]) — lazy by default and
 * skipped entirely when the file set is not available. Decorative unless `alt` is given.
 */
export function Art({ name, alt = "", className = "", ratio = "3 / 2", hero = false, priority = false, sizes = "(max-width: 640px) 100vw, 640px" }: { name: string; alt?: string; className?: string; ratio?: string; hero?: boolean; priority?: boolean; sizes?: string }) {
  const widths = hero ? [480, 960, 1440] : [480, 960];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files; next/image adds JS for no gain here
    <img
      src={`/assets/${name}-480.webp`}
      srcSet={widths.map((w) => `/assets/${name}-${w}.webp ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className={`block w-full object-cover ${className}`}
      style={{ aspectRatio: ratio }}
    />
  );
}
