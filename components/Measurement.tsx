'use client';
import {useEffect} from 'react';
import config from '../lib/site-config.json';
import {track} from '../lib/events';
type Tags={ga4?:string;gtm?:string;clarity?:string;cloudflare?:string;plausible?:{src:string;domain:string}};
const tags=(config as {analyticsTags?:Tags}).analyticsTags;
let seen='';
export default function Measurement(){
 useEffect(()=>{
  const view=()=>{
   if(document.visibilityState!=='visible'||seen===location.pathname)return;
   seen=location.pathname;
   let referrer='';try{referrer=new URL(document.referrer).hostname}catch{}
   const reload=(performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined)?.type==='reload';
   const entrance=!reload&&(!referrer||referrer!==location.hostname);
   const source=new URLSearchParams(location.search).get('utm_source');
   track('page_view',{entrance,...(entrance&&referrer?{referrer}:{}),...(entrance&&source&&/^[a-z0-9_.-]{1,100}$/i.test(source)?{utm_source:source}:{})});
  };
  view();document.addEventListener('visibilitychange',view);
  const plans=location.pathname==='/pricing/'&&document.querySelector('#plans');
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&document.visibilityState==='visible'){track('price_view');observer.disconnect()}});if(plans)observer.observe(plans);
  function offer(e:MouseEvent){const link=e.target instanceof Element&&e.target.closest('a');if(link&&link.origin===location.origin&&link.pathname==='/pricing/'&&location.pathname!=='/pricing/')track('offer_click',{target:'pricing'});}
  document.addEventListener('click',offer,true);
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',view);document.removeEventListener('click',offer,true)};
 },[]);
 useEffect(()=>{
  if(process.env.NEXT_PUBLIC_BUILD_ENV!=='production'||!tags)return;
  const w=window as unknown as Window & {dataLayer:unknown[];gtag:(...args:unknown[])=>void;clarity:((...args:unknown[])=>void)&{q?:unknown[][]}};
  function load(src:string,attrs:Record<string,string>={}){if(Array.from(document.scripts).some(s=>s.src===src))return;const script=document.createElement('script');script.async=true;script.src=src;Object.entries(attrs).forEach(([k,v])=>script.setAttribute(k,v));document.head.appendChild(script)}
  if(tags.ga4||tags.gtm)w.dataLayer??=[];
  if(tags.ga4){w.gtag=function(){w.dataLayer.push(arguments)};w.gtag('js',new Date());w.gtag('config',tags.ga4);load('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(tags.ga4))}
  if(tags.gtm){w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});load('https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(tags.gtm))}
  if(tags.clarity){w.clarity??=(...args)=>{(w.clarity.q??=[]).push(args)};load('https://www.clarity.ms/tag/'+encodeURIComponent(tags.clarity))}
  if(tags.cloudflare)load('https://static.cloudflareinsights.com/beacon.min.js',{'data-cf-beacon':JSON.stringify({token:tags.cloudflare})});
  if(tags.plausible)load(tags.plausible.src,{'data-domain':tags.plausible.domain});
 },[]);return null;
}
