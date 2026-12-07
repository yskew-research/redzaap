import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #FF6A4D 0%, #F2301F 55%, #B5180E 100%)',
        }}
      >
        <svg width="118" height="118" viewBox="0 0 32 32">
          <path d="M18.6 5.5 9 17.7h6.1l-2.4 8.8 10.3-12.6h-6.3l1.9-8.4Z" fill="#FFFFFF" />
        </svg>
      </div>
    ),
    size,
  );
}
