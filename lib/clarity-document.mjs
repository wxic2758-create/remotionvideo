const origin = 'https://remotioncreator.com';
const paths = new Set(['/replay-guide/', '/session-replay/']);

function permission({ request }) {
  const url = new URL(request.url);
  const allowed = request.method === 'HEAD' &&
    url.origin === 'https://remotioncreator.com' && url.pathname === '/clarity-permission' && !url.search &&
    !['1', 'yes'].includes(request.headers.get('DNT')) && request.headers.get('Sec-GPC') !== '1';
  const optInCountries = new Set('AT BE BG BR CA CH CN CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT JP KR LI LT LU LV MT NL NO PL PT RO SE SI SK'.split(' '));
  const country = request.cf?.country;
  const region = /^[A-Z]{2}$/.test(country || '') && !['XX','ZZ'].includes(country) &&
    !['1',true].includes(request.cf?.isEUCountry) && !optInCountries.has(country) ? 'default' : 'consent';
  return new Response(null, {
    status: allowed ? 204 : 404,
    headers: { 'Cache-Control': 'private, no-store', 'X-Clarity-Allowed': allowed ? '1' : '0', ...(allowed ? {'X-Clarity-Region': region} : {}) },
  });
}

export function clarityDocument(request, url) {
  if (url.pathname === '/clarity-permission') return permission({ request });
  if (!paths.has(url.pathname)) return;
  if (url.origin !== origin || !['GET', 'HEAD'].includes(request.method)) return new Response(null, {status: 404});
  return new Response(null, {status: 308, headers: {Location: '/privacy/', 'Cache-Control':'no-store'}});
}
