export const json = (value,status=200,headers={}) => Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
export const error = (code,status,headers) => json({error:code},status,headers);
const DAY=86400;
const hex = bytes => Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
async function digest(s){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));}
export async function purge(db, now=Math.floor(Date.now()/1000)) {
 await db.batch([
  db.prepare('DELETE FROM shipsite_contact_messages WHERE created_at <= ?').bind(new Date((now-90*DAY)*1000).toISOString()),
  db.prepare('DELETE FROM contact_arrivals WHERE sent_at <= ?').bind(now-DAY),
  db.prepare('DELETE FROM rate_salts WHERE utc_day < ?').bind(Math.floor(now/DAY)-1)
 ]);
}
async function input(request){
 if(request.headers.get('Origin')!==new URL(request.url).origin)return error('invalid_origin',403);
 const key=request.headers.get('Idempotency-Key')?.toLowerCase();
 if(!key || !/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(key) || request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json') return error('invalid_input',400);
 const limit=24*1024;
 if(Number(request.headers.get('Content-Length'))>limit)return error('too_large',413);
 try {
  const reader=request.body?.getReader(); if(!reader)return error('invalid_input',400);
  const bytes=new Uint8Array(limit); let n=0;
  while(true){const {done,value}=await reader.read();if(done)break;if(n+value.length>limit){await reader.cancel();return error('too_large',413);}bytes.set(value,n);n+=value.length;}
  const obj=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
  if(!obj || typeof obj.email!=='string'||typeof obj.message!=='string'||Object.keys(obj).length!==2)return error('invalid_input',400);
  const email=obj.email.trim(),message=obj.message.trim();
  if(email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) || !message || [...message].length>4000)return error('invalid_input',400);
  return {key,payload:JSON.stringify({name:'',email,message})};
 } catch {return error('invalid_input',400);}
}
export async function contact(request,db,environment){
 const body=await input(request);if(body instanceof Response)return body;
 if(!db)return error('db_unavailable',503);
 try {
  const {key,payload}=body, now=Math.floor(Date.now()/1000),day=Math.floor(now/DAY);
  await purge(db,now);
  const [,salts]=await db.batch([
   db.prepare('INSERT OR IGNORE INTO rate_salts VALUES (?,?)').bind(day,crypto.randomUUID()),
   db.prepare('SELECT salt FROM rate_salts WHERE utc_day BETWEEN ? AND ? ORDER BY utc_day DESC').bind(day-1,day)
  ]);
  const visit=environment==='preview' && request.headers.get('x-shipsite-qa-visit');
  const source=visit ? 'visit:'+visit : 'ip:'+(request.headers.get('CF-Connecting-IP')||'unknown');
  const id='msg_'+hex(crypto.getRandomValues(new Uint8Array(8)));
  const [current,previous]=await Promise.all(salts.results.map(r=>digest(r.salt+':'+source)));
  const history='source_hash IN (?,?)';
  // All admission decisions and writes run in the same D1 transaction.
  const [, , ,record,arrivals]=await db.batch([
   db.prepare(`INSERT INTO shipsite_contact_messages(id,path,payload) SELECT ?, '/contact/',? WHERE NOT EXISTS(SELECT 1 FROM contact_requests WHERE request_key=?) AND (SELECT COUNT(*) FROM contact_arrivals WHERE ${history} AND sent_at>?)<3 AND (SELECT COUNT(*) FROM contact_arrivals WHERE ${history} AND sent_at>?)<10`).bind(id,payload,key,current,previous||current,now-600,current,previous||current,now-DAY),
   db.prepare('INSERT INTO contact_requests SELECT ?,id FROM shipsite_contact_messages WHERE id=?').bind(key,id),
   db.prepare('INSERT INTO contact_arrivals SELECT ?,? FROM shipsite_contact_messages WHERE id=?').bind(current,now,id),
   db.prepare('SELECT payload FROM contact_requests JOIN shipsite_contact_messages ON message_id=id WHERE request_key=?').bind(key),
   db.prepare(`SELECT sent_at FROM contact_arrivals WHERE ${history} AND sent_at>? ORDER BY sent_at DESC LIMIT 10`).bind(current,previous||current,now-DAY)
  ]);
  if(record.results.length)return record.results[0].payload===payload?json({ok:true}):error('idempotency_conflict',409);
  const times=arrivals.results;
  return error('rate_limited',429,{'Retry-After':String(Math.max(1,(times[2]?.sent_at||0)+600-now,(times[9]?.sent_at||0)+DAY-now))});
 }catch{return error('db_unavailable',503);}
}
