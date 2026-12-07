import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RedZaap — AI-powered penetration testing',
    short_name: 'RedZaap',
    description: 'AI-powered penetration testing and attack surface discovery, delivered as a service.',
    start_url: '/',
    display: 'standalone',
    background_color: '#07080B',
    theme_color: '#07080B',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  };
}
