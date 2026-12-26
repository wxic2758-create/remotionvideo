import config from '../../lib/site-config.json';
import { isPreviewDeployment } from '../../lib/site-config';

export default function Analytics() {
  if (!/^G-[A-Z0-9]+$/.test(config.analyticsTags?.ga4) || isPreviewDeployment()) return null;
  const script = `(function(){
    var path = location.pathname;
    if (location.origin !== 'https://remotioncreator.com' ||
        !['/', '/privacy/', '/pricing/', '/terms/', '/compare/', '/guides/', '/guides/browser-remotion-mp4-no-install/', '/guides/saas-app-promo-code-video-templates/', '/guides/remotion-code-video-vs-ai-video/'].includes(path)) return;

    var frame, sent = false, pending = false;
    function choice() {
      try {
        if (location.pathname !== path || location.search || (location.hash && location.hash !== '#cookies') ||
            /^(1|yes)$/i.test(navigator.doNotTrack || '') || navigator.globalPrivacyControl ||
            navigator.webdriver || /(?:^|;\\s*)shipsite_session_hint=/.test(document.cookie)) return 'off';
        return localStorage.getItem('rv.ga4.v1');
      } catch (_) { return 'off'; }
    }
    function stop() { if (frame) frame.remove(); }
    async function sync() {
      if (choice() === 'off') { stop(); return; }
      if (sent || pending) return;
      pending = true;
      var response = await fetch('/api/ga4-view', {
        method: 'HEAD', cache: 'no-store', credentials: 'same-origin', referrerPolicy: 'no-referrer', redirect: 'error'
      }).catch(function(){return null;});
      pending = false;
      var saved = choice();
      if (saved === 'off' || !response || response.status !== 204 || response.headers.get('X-GA4-Available') !== '1' ||
          (saved !== 'on' && response.headers.get('X-GA4-Default') !== '1')) return;
      sent = true;
      frame = document.createElement('iframe');
      frame.hidden = true;
      frame.title = 'Site measurement';
      frame.sandbox.add('allow-scripts', 'allow-same-origin');
      frame.referrerPolicy = 'no-referrer';
      var params = new URLSearchParams({page:path});
      if (saved === 'on') params.set('consent', '1');
      frame.src = '/api/ga4-view?' + params;
      document.body.append(frame);
    }
    addEventListener('storage',sync);
    addEventListener('pagehide',stop);
    addEventListener('popstate',sync);
    addEventListener('hashchange',sync);
    addEventListener('rv-ga-choice',sync);
    sync();
  })();`;
  return <script id="rv-analytics" dangerouslySetInnerHTML={{ __html: script }} />;
}
