// No cookies, session IDs, file names or entered text leave the editor.
export type EventName = 'page_view'|'task_start'|'task_complete'|'export'|'preview_complete'|'offer_click'|'price_view'|'task_failure';
export type Props = Record<string,string|boolean>;
export function track(name:EventName, props:Props={}) {
  void fetch('/api/_site/events',{method:'POST',credentials:'omit',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({name,path:location.pathname,props})}).catch(()=>{});
}
