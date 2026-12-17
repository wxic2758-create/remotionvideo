// Serve the same production Worker. Keep alternate deployment hosts away from the API.
const canonical = 'https://remotionvideo.pages.dev';
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.origin !== canonical) {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, {status: 403});
      return Response.redirect(canonical + url.pathname + url.search, 308);
    }
    // Serve Search Console's exact filename without Pages normalizing .html to a redirect.
    if (/^\/google[a-z0-9]+\.html$/.test(url.pathname) && ['GET','HEAD'].includes(request.method)) {
      const asset = new URL(url.pathname.slice(0, -5), canonical);
      const proof = await env.ASSETS.fetch(new Request(asset, {method: request.method}));
      if (proof.status === 200) return proof;
    }
    if (url.pathname === '/api/_site/events') return env.EVENTS.fetch(request);
    return env.STUDIO.fetch(request);
  }
};
