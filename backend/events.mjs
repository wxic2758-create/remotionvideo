import {json,error} from './contact.mjs';
const names=new Set(['page_view','task_start','task_complete','export','preview_complete','offer_click','price_view','task_failure']);
const paths=new Set(['/','/privacy/','/terms/','/contact/','/pricing/']);
const fields=new Set(['entrance','referrer','utm_source','device','scene','format','lane','reason','where','period','target']);
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
export async function events(request,env){
 const origin=request.headers.get('Origin');
 if(origin && origin!==new URL(request.url).origin)return error('invalid_origin',403);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return error('invalid_input',400);
 const reader=request.body?.getReader();if(!reader)return error('invalid_input',400);
 let text='',size=0;const decoder=new TextDecoder();let body;
 try{while(true){const {done,value}=await reader.read();if(done)break;if((size+=value.length)>4096){await reader.cancel();return error('too_large',413);}text+=decoder.decode(value,{stream:true});}body=JSON.parse(text+decoder.decode());}catch{return error('invalid_input',400);}
 if(!names.has(body?.name)||!paths.has(body.path)||(body.props!=null&&(typeof body.props!=='object'||Array.isArray(body.props))))return error('invalid_event',400);
 const props={};for(const [k,v] of Object.entries(body.props||{}))if(fields.has(k)&&(typeof v==='boolean'||typeof v==='string'&&/^[a-z0-9_.-]{1,100}$/i.test(v)))props[k]=v;
 const db=env.DB;if(!db)return error('db_unavailable',503);
 try{
  const minute=Math.floor(Date.now()/60000),day=Math.floor(minute/1440);
  const [,salt]=await db.batch([db.prepare('INSERT OR IGNORE INTO rate_salts VALUES (?,?)').bind(day,crypto.randomUUID()),db.prepare('SELECT salt FROM rate_salts WHERE utc_day=?').bind(day)]);
  const visitor=(env.SHIPSITE_ENVIRONMENT==='preview'&&request.headers.get('x-shipsite-qa-visit'))||request.headers.get('CF-Connecting-IP')||'unknown';
  const key=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt.results[0].salt+':events:'+visitor)));
  const id='evt_'+hex(crypto.getRandomValues(new Uint8Array(8)));
  const [,insert]=await db.batch([db.prepare('INSERT INTO event_limits VALUES (?,?,1) ON CONFLICT(source) DO UPDATE SET count=CASE WHEN minute=excluded.minute THEN count+1 ELSE 1 END, minute=excluded.minute').bind(key,minute),db.prepare('INSERT INTO shipsite_events(id,name,path,props) SELECT ?,?,?,? WHERE (SELECT count FROM event_limits WHERE source=?)<=120').bind(id,body.name,body.path,JSON.stringify(props),key)]);
  return insert.meta.changes?json({ok:true,id}):error('rate_limited',429);
 }catch{return error('db_unavailable',503);}
}
export async function purgeEvents(db){await db.batch([db.prepare('DELETE FROM shipsite_events WHERE occurred_at<?').bind(new Date(Date.now()-90*86400000).toISOString()),db.prepare('DELETE FROM event_limits WHERE minute<?').bind(Math.floor(Date.now()/60000)-1)]);}
