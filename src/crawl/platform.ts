export type Platform = 'musinsa' | '29cm' | 'zigzag' | 'unknown';

export function detectPlatform(url: string): Platform {
  if (url.includes('musinsa.com')) return 'musinsa';
  if (url.includes('29cm.co.kr')) return '29cm';
  if (url.includes('zigzag.kr')) return 'zigzag';
  return 'unknown';
}
