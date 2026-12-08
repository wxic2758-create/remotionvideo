import { events } from './events.mjs';
import { contact, json, error } from './contact.mjs';

// Free-first: there is no credential exchange, checkout, or verified paid identity.
const limits = { scenes: 1 };
export function api(request, env, url) {
  const path = url.pathname;
  const method = request.method;
  const get = method === 'GET';
  const post = method === 'POST';
  const denied = allowed => error('method_not_allowed', 405, { Allow: allowed });
  switch (path) {
    case '/api/_site/events': return post ? events(request,env) : denied('POST');
    case '/api/_site/contact': return post ? contact(request, env.DB, env.SHIPSITE_ENVIRONMENT) : denied('POST');
    case '/api/auth/config': return get ? json({ google_connected:false, sign_in_ready:false }) : denied('GET');
    case '/api/auth/google/start':
    case '/api/auth/google/callback': return get ? error('google_not_connected',503) : denied('GET');
    case '/api/auth/me': return get ? json({ authenticated:false, tier:'free', scenes:1 }) : denied('GET');
    case '/api/auth/logout':
      if (!post) return denied('POST');
      if (request.headers.get('Origin') !== url.origin) return error('invalid_origin',403);
      return json({ok:true});
    case '/api/pay/status': return get ? json({keysBound:false,mode: env.SHIPSITE_ENVIRONMENT === 'preview' ? 'test':'live',project:env.SHIPSITE_PROJECT_ID,products:[]}) : denied('GET');
    case '/api/pay/plan': return get ? json(url.searchParams.has('session_id') ? {status:'pending',paid:false,plan:null} : {paid:false,plan:null,limits,used:{},plans:{free:limits,pro:{scenes:3},studio:{scenes:6}},offers:[]}) : denied('GET');
    case '/api/pay/checkout': case '/api/pay/portal': case '/api/pay/webhook': return post ? error('payments_not_connected',503) : denied('POST');
    case '/api/pay/return': return get ? error('payments_not_connected',503) : denied('GET');
    default:
      if (path.startsWith('/api/scenes/')) {
        if (!get) return denied('GET');
        return /^\/api\/scenes\/[2-6]$/.test(path) ? error('google_not_connected',503) : error('unknown_scene',404);
      }
      return error('not_found',404);
  }
}
