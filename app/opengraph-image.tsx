import { ImageResponse } from 'next/og';

export const alt = 'RedZaap — AI-powered penetration testing, delivered as a service';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const SEV: [string, string, string][] = [
  ['Critical', '#FF3D1F', 'Cross-tenant invoice access → account takeover'],
  ['High', '#FF7A45', 'Dangling CNAME on old.example.com'],
  ['Medium', '#FFB020', 'Staging environment publicly reachable'],
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          color: '#ECE8DF',
          backgroundColor: '#0B0B0A',
          backgroundImage:
            'linear-gradient(to right, rgba(236,232,223,0.07) 1px, transparent 1px)',
          backgroundSize: '200px 100%',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#FF3D1F',
            }}
          >
            <svg width="40" height="40" viewBox="0 0 32 32">
              <path d="M18.6 4.5 8.5 17.6h6.6l-2.5 9.9 10.9-13.6h-6.8l1.9-9.4Z" fill="#0B0B0A" />
            </svg>
          </div>
          <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, letterSpacing: -1 }}>
            REDZAAP
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 48 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>
            <div style={{ display: 'flex', fontSize: 80, fontWeight: 800, lineHeight: 0.95, letterSpacing: -2, textTransform: 'uppercase' }}>
              A real pentest. Without the six-week wait.
            </div>
            <div style={{ display: 'flex', fontSize: 26, color: '#B5B0A6', lineHeight: 1.4 }}>
              An AI agent swarm tests in parallel. Every finding proven and signed off.
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              width: 400,
              padding: 22,
              borderRadius: 0,
              border: '1px solid rgba(236,232,223,0.22)',
              background: '#141413',
            }}
          >
            {SEV.map(([label, color, title]) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  padding: '12px 14px',
                  borderRadius: 0,
                  borderLeft: `3px solid ${color}`,
                  background: 'rgba(236,232,223,0.03)',
                }}
              >
                <div style={{ display: 'flex', fontSize: 14, color, fontWeight: 700 }}>● {label} · verified</div>
                <div style={{ display: 'flex', fontSize: 17, color: '#ECE8DF' }}>{title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
