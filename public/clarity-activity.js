(() => {
  const origin = 'https://remotioncreator.com';
  const project = 'zvrwcaknq2';
  const pref = 'rv.ga4.v1';
  const choiceV3 = 'rv.replay.v2';
  const privacySignal = () => navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(value => value === '1' || value === 'yes');
  if (window !== window.top || location.origin !== origin || !/^[a-z0-9]+$/.test(project || '')) return;
  let availability;
  let started = false;
  let enabled = false;

  function decision() {
    try {
      if (localStorage.getItem(pref) === 'off') return 'deny';
      return localStorage.getItem(choiceV3);
    } catch { return 'deny'; }
  }

  function allowed() {
    if (privacySignal() || !availability) return false;
    // The OAuth callback and account return URLs carry actual visit tokens.
    // Test keys before the login handler can remove them.
    if ([...new URLSearchParams(location.search)].some(([key]) =>
      /^(?:code|state|access_token|id_token|refresh_token|session|token|receipt|email)$/i.test(key)) ||
        /(?:code|token|receipt)=/i.test(location.hash)) return false;
    const value = decision();
    return value === 'grant' || (value !== 'deny' && availability === 'default');
  }

  function consent(value) {
    window.clarity?.('consentv2', {analytics_Storage:value, ad_Storage:'denied'});
  }

  function sync() {
    if (!allowed()) {
      if (enabled) {
        enabled = false;
        consent('denied');
        window.clarity?.('stop');
      }
      return;
    }
    if (enabled) {
      if (decision() === 'grant') consent('granted');
      return;
    }
    if (started) {
      window.clarity?.('start');
      enabled = true;
      if (decision() === 'grant') consent('granted');
      return;
    }
    started = enabled = true;
    const queue = function () { (queue.q ||= []).push(arguments); };
    window.clarity = queue;
    if (decision() === 'grant') consent('granted');
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.clarity.ms/tag/' + project;
    document.head.append(tag);
  }

  for (const event of ['storage','rv-ga-choice','hashchange','popstate','pageshow']) window.addEventListener(event, sync);
  if (!privacySignal()) {
    void fetch('/clarity-permission', { method:'HEAD', cache:'no-store', referrerPolicy:'no-referrer', redirect:'error' })
      .then(response => {
        const region = response.headers.get('X-Clarity-Region');
        if (response.status === 204 && (region === 'default' || region === 'consent')) {
          availability = region;
          document.documentElement.dataset.replayRegion = region;
          window.dispatchEvent(new Event('replay-region-ready'));
        }
        sync();
      }).catch(() => {});
  }
})();
