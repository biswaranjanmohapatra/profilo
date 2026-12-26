/** A rendered picture from scripts/product-stills.js: AVIF, and WebP for older browsers. */
export default function Still({ src, alt, ...rest }) {
  return (
    <picture className="contents">
      <source srcSet={src.replace('.webp', '.avif')} type="image/avif" />
      <img {...rest} src={src} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}
