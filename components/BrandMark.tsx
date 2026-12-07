/**
 * RedZaap mark: eight agent darts closing in on a red target ring.
 * Original artwork; source files and exports live in public/brand.
 */
const DARTS =
  'M32.00 19.00 L25.50 2.00 L32.00 7.95 L38.50 2.00ZM41.19 22.81 L48.62 6.19 L49.01 14.99 L57.81 15.38ZM45.00 32.00 L62.00 25.50 L56.05 32.00 L62.00 38.50ZM41.19 41.19 L57.81 48.62 L49.01 49.01 L48.62 57.81ZM32.00 45.00 L38.50 62.00 L32.00 56.05 L25.50 62.00ZM22.81 41.19 L15.38 57.81 L14.99 49.01 L6.19 48.62ZM19.00 32.00 L2.00 38.50 L7.95 32.00 L2.00 25.50ZM22.81 22.81 L6.19 15.38 L14.99 14.99 L15.38 6.19Z';

export default function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d={DARTS} fill="currentColor" />
      <circle cx="32" cy="32" r="5.6" fill="none" stroke="var(--red)" strokeWidth="4.8" />
    </svg>
  );
}
