import type { MetadataRoute } from 'next';
import { site } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/how-it-works', '/sample-report', '/rules-of-engagement', '/contact', '/privacy', '/responsible-disclosure'];
  return pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'monthly', priority: p === '' ? 1 : 0.6 }));
}
