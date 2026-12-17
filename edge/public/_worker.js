// Serve the same production Worker. Keep alternate deployment hosts away from the API.
const canonical = 'https://remotionvideo.pages.dev';
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.origin !== canonical) {
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, {status: 403});
      return Response.redirect(canonical + url.pathname + url.search, 308);
    }
    if (url.pathname === '/api/_site/events') return env.EVENTS.fetch(request);
    return env.STUDIO.fetch(request);
  }
};
