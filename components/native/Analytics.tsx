import config from '../../lib/site-config.json';
import { isPreviewDeployment } from '../../lib/site-config';

// The visitor's choice applies only to GA4. No vendor code, cookies or
// cookieless pings before permission. First-party aggregate counts stay separate.
export default function Analytics() {
  const id = config.analyticsTags?.ga4;
  if (!/^G-[A-Z0-9]+$/.test(id) || isPreviewDeployment()) return null;
  const script = `(function(){
    if (location.origin !== 'https://remotionvideo.pages.dev' || location.search || (location.hash && location.hash !== '#cookies')) return;
    var id = '${id}', loaded = false;
    function gtag(){window.dataLayer.push(arguments)}
    function sync(){
      var enabled=false;
      try {
        enabled = localStorage.getItem('rv.ga4.v1') === 'on' &&
          !/^(1|yes)$/i.test(navigator.doNotTrack || '') && !navigator.globalPrivacyControl;
      } catch (_) {}
      window['ga-disable-'+id]=!enabled;
      if(!enabled || loaded) return;
      loaded=true;
      window.dataLayer=window.dataLayer||[];
      gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      gtag('js',new Date());
      gtag('config','${id}',{
        allow_google_signals:false,allow_ad_personalization_signals:false,
        page_location:location.origin+location.pathname,page_referrer:'',
        cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure',cookie_expires:2592000
      });
      var tag=document.createElement('script');
      tag.async=true;
      tag.referrerPolicy='no-referrer';
      tag.src='https://www.googletagmanager.com/gtag/js?id=${id}';
      document.head.appendChild(tag);
    }
    addEventListener('storage',sync);
    addEventListener('pageshow',sync);
    addEventListener('rv-ga-choice',sync);
    sync();
  })();`;
  return <script id="rv-analytics" dangerouslySetInnerHTML={{ __html: script }} />;
}
