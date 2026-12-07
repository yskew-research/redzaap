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
          background: '#FF3D1F',
        }}
      >
        <svg width="118" height="118" viewBox="0 0 32 32">
          <path d="M18.6 4.5 8.5 17.6h6.6l-2.5 9.9 10.9-13.6h-6.8l1.9-9.4Z" fill="#0B0B0A" />
        </svg>
      </div>
    ),
    size,
  );
}
