'use client';
import { useEffect, useState } from 'react';

const key = 'rv.ga4.v1';
function optedOut() {
  return /^(1|yes)$/i.test(navigator.doNotTrack || '') ||
    !!(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl;
}

export default function AnalyticsChoice({measurementId}:{measurementId: string}) {
  const [mode, setMode] = useState<'loading'|'on'|'off'|'blocked'|'unavailable'>('loading');
  function read() {
    try {
      setMode(optedOut() ? 'blocked' : localStorage.getItem(key)==='on' ? 'on' : 'off');
    } catch { setMode('unavailable'); }
  }
  useEffect(()=>{
    read();
    window.addEventListener('storage', read);
    window.addEventListener('pageshow', read);
    return ()=>{
      window.removeEventListener('storage', read);
      window.removeEventListener('pageshow', read);
    };
  },[]);
  function toggle(){
    try {
      if (mode==='on' || optedOut()) {
        localStorage.removeItem(key);
        window.dispatchEvent(new Event('rv-ga-choice'));
        for(const name of ['_ga','_ga_'+measurementId.slice(2)]){
          // GA may set both host-only and explicit-domain cookies on a Pages hostname.
          const expired=name+'=; Path=/; Max-Age=0; Secure; SameSite=Lax';
          document.cookie=expired;
          document.cookie=expired+'; Domain='+location.hostname;
        }
      } else {
        localStorage.setItem(key,'on');
        window.dispatchEvent(new Event('rv-ga-choice'));
      }
      read();
    } catch { setMode('unavailable'); }
  }
  if (mode==='loading') return null;
  if (mode==='blocked') return <p>Your browser’s privacy signal keeps analytics off.</p>;
  if (mode==='unavailable') return <p>Your browser couldn’t save this preference.</p>;
  return <button className="primary" type="button" aria-pressed={mode==='on'} onClick={toggle}>
    {mode==='on' ? 'Turn off Google Analytics' : 'Allow Google Analytics'}
  </button>;
}
