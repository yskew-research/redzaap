import { ImageResponse } from 'next/og';

export const alt = 'RedZaap — AI-powered penetration testing, delivered as a service';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const SEV: [string, string, string][] = [
  ['Critical', '#FF7468', 'Cross-tenant invoice access → account takeover'],
  ['High', '#FF9466', 'Dangling CNAME on old.example.com'],
  ['Medium', '#FFC062', 'Staging environment publicly reachable'],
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
          color: '#F3F4F6',
          backgroundColor: '#07080B',
          backgroundImage:
            'radial-gradient(circle at 85% 110%, rgba(255,59,47,0.5), rgba(255,59,47,0) 55%), radial-gradient(circle at 0% 0%, rgba(255,255,255,0.07), rgba(255,255,255,0) 45%)',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #FF6A4D 0%, #F2301F 55%, #B5180E 100%)',
            }}
          >
            <svg width="40" height="40" viewBox="0 0 32 32">
              <path d="M18.6 5.5 9 17.7h6.1l-2.4 8.8 10.3-12.6h-6.3l1.9-8.4Z" fill="#FFFFFF" />
            </svg>
          </div>
          <div style={{ display: 'flex', fontSize: 38, fontWeight: 700, letterSpacing: -1 }}>
            Red<span style={{ color: '#A8AEB9' }}>Zaap</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 48 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640 }}>
            <div style={{ display: 'flex', fontSize: 72, fontWeight: 700, lineHeight: 1.02, letterSpacing: -3 }}>
              A real pentest, without the six-week wait.
            </div>
            <div style={{ display: 'flex', fontSize: 26, color: '#A8AEB9', lineHeight: 1.4 }}>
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
              borderRadius: 20,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(14,17,22,0.85)',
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
                  borderRadius: 12,
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.03)',
                }}
              >
                <div style={{ display: 'flex', fontSize: 14, color, fontWeight: 700 }}>● {label} · verified</div>
                <div style={{ display: 'flex', fontSize: 17, color: '#E5E7EB' }}>{title}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
