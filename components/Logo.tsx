/**
 * RedZaap brand mark: a lightning bolt struck through a square red tile.
 * Pure SVG so it stays crisp at every size.
 */
export function LogoMark({ className = 'brand-mark' }: { id?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="2" fill="#FF3D1F" />
      <path d="M18.6 4.5 8.5 17.6h6.6l-2.5 9.9 10.9-13.6h-6.8l1.9-9.4Z" fill="#0B0B0A" />
    </svg>
  );
}

export default function Logo({ id }: { id?: string }) {
  return (
    <>
      <LogoMark id={id} />
      <span className="brand-word">RedZaap</span>
    </>
  );
}
