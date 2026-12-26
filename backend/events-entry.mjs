// This service has no public routes. Only the production Pages entry forwards events.
import { events } from './conversion.mjs';
export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/_site/events') return new Response(null,{status:404});
    return events(request,env);
  }
};
