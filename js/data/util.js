export async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
export const day = offset => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
// Times without a zone are UTC.
export const time = s => Date.parse(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s + 'Z');
export const level = (v, critical, high, medium) => v >= critical ? 'critical' : v >= high ? 'high' : v >= medium ? 'medium' : 'low';
// Plain text from source HTML; DOMParser does not run scripts or load anything.
export const plain = html => html ? new DOMParser().parseFromString(String(html), 'text/html').body.textContent.trim() : '';
export const step = (at, text) => ({ time: at, text });
