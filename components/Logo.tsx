/**
 * RedZaap brand mark: a lightning bolt cut through a rounded red tile.
 * Pure SVG so it stays crisp at every size; `id` keeps gradient ids unique
 * when the mark appears more than once on a page.
 */
export function LogoMark({ id = 'rz', className = 'brand-mark' }: { id?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF6A4D" />
          <stop offset="0.55" stopColor="#F2301F" />
          <stop offset="1" stopColor="#B5180E" />
        </linearGradient>
        <linearGradient id={`${id}-hl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={`url(#${id}-bg)`} />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill={`url(#${id}-hl)`} stroke="#FFFFFF" strokeOpacity="0.18" />
      <path d="M18.6 5.5 9 17.7h6.1l-2.4 8.8 10.3-12.6h-6.3l1.9-8.4Z" fill="#FFFFFF" />
    </svg>
  );
}

export default function Logo({ id }: { id?: string }) {
  return (
    <>
      <LogoMark id={id} />
      <span className="brand-word">Red<span>Zaap</span></span>
    </>
  );
}
