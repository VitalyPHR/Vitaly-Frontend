export function getPageNumberFromUrl(url: string | undefined | null): number {
  if (!url) return 1;
  const queryString = url.split('?')[1] ?? '';
  const page = new URLSearchParams(queryString).get('page');
  if (!page) return 1;
  const n = parseInt(page, 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}
