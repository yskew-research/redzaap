/** Agent role icons, drawn on a 24×24 grid with strokes. Original artwork. */

type IconProps = { size?: number; stroke?: string; strokeWidth?: number };

export type RoleKey = 'recon' | 'exploit' | 'chain' | 'verify';

const PATHS: Record<RoleKey | 'asset', React.ReactNode> = {
  recon: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 12 18.4 5.6" />
      <circle cx="16.2" cy="9" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  exploit: <path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6l1-8z" strokeLinejoin="round" />,
  chain: (
    <>
      <path d="M10 14.2a4 4 0 0 1 0-5.6l2.6-2.6a4 4 0 0 1 5.6 5.6l-1.3 1.3" />
      <path d="M14 9.8a4 4 0 0 1 0 5.6l-2.6 2.6a4 4 0 0 1-5.6-5.6l1.3-1.3" />
    </>
  ),
  verify: (
    <>
      <path d="M12 2.8 19 5.6v5.3c0 4.5-3 8.4-7 10.2-4-1.8-7-5.7-7-10.2V5.6l7-2.8z" strokeLinejoin="round" />
      <path d="m8.6 12 2.4 2.4 4.6-4.8" />
    </>
  ),
  asset: (
    <>
      <rect x="3.5" y="4" width="17" height="6.5" rx="1.6" />
      <rect x="3.5" y="13.5" width="17" height="6.5" rx="1.6" />
      <circle cx="7.2" cy="7.25" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="7.2" cy="16.75" r="0.9" fill="currentColor" stroke="none" />
      <path d="M11 7.25h6M11 16.75h6" />
    </>
  ),
};

/** For HTML contexts (role tiles). */
export function RoleIcon({ role, size = 22, stroke = 'currentColor', strokeWidth = 1.8 }: IconProps & { role: RoleKey | 'asset' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" aria-hidden="true">
      {PATHS[role]}
    </svg>
  );
}

/** For use inside a larger SVG: draws the icon centred on (0,0). */
export function RoleGlyph({ role, size = 18, strokeWidth = 2 }: { role: RoleKey | 'asset'; size?: number; strokeWidth?: number }) {
  const s = size / 24;
  return (
    <g transform={`translate(${-size / 2} ${-size / 2}) scale(${s})`} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round">
      {PATHS[role]}
    </g>
  );
}
