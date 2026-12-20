'use client';
import { useEffect, useState } from 'react';

const key = 'rv.ga4.v1';
const replayKey = 'rv.replay.v2';
function optedOut() {
  return /^(1|yes)$/i.test(navigator.doNotTrack || '') ||
    !!(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl;
}

export default function AnalyticsChoice({measurementId}:{measurementId: string}) {
  const [mode, setMode] = useState<'loading'|'on'|'off'|'blocked'|'unavailable'>('loading');
  const [defaultAllowed, setDefaultAllowed] = useState(false);
  function read(allowed = defaultAllowed) {
    try {
      const saved = localStorage.getItem(key);
      setMode(optedOut() ? 'blocked' : saved === 'on' || (saved === null && allowed) ? 'on' : 'off');
    } catch { setMode('unavailable'); }
  }
  useEffect(()=>{
    const controller = new AbortController();
    void fetch('/api/ga4-view', {
      method: 'HEAD', cache: 'no-store', credentials: 'same-origin', referrerPolicy: 'no-referrer',
      redirect: 'error', signal: controller.signal,
    }).then(response => {
      const allowed = response.status === 204 && response.headers.get('X-GA4-Default') === '1';
      setDefaultAllowed(allowed);
      read(allowed);
    }).catch(() => { if (!controller.signal.aborted) read(false); });
    return () => controller.abort();
  },[]);
  useEffect(()=>{
    const sync = () => read();
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', sync);
    return ()=>{
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', sync);
    };
  },[defaultAllowed]);
  function update(enabled:boolean){
    try {
      if (!enabled) {
        localStorage.setItem(key,'off');
        localStorage.setItem(replayKey,'deny');
        window.dispatchEvent(new Event('rv-ga-choice'));
        for(const name of ['_ga','_ga_'+measurementId.slice(2)]){
          // GA may set both host-only and explicit-domain cookies on a Pages hostname.
          const expired=name+'=; Path=/; Max-Age=0; Secure; SameSite=Lax';
          document.cookie=expired;
          document.cookie=expired+'; Domain='+location.hostname;
        }
      } else if (!optedOut()) {
        localStorage.setItem(key,'on');
        localStorage.setItem(replayKey,'grant');
        window.dispatchEvent(new Event('rv-ga-choice'));
      }
      read();
    } catch { setMode('unavailable'); }
  }
  if (mode==='loading') return null;
  if (mode==='unavailable') return <p>Your browser couldn’t save this preference.</p>;
  return <div>
    {mode==='blocked' && <p>Your browser’s privacy signal keeps analytics off.</p>}
    <button className="primary" type="button" disabled={mode==='blocked'} onClick={()=>update(true)}>Allow optional analytics</button>
    <button type="button" onClick={()=>update(false)}>Turn off optional analytics</button>
  </div>;
}
