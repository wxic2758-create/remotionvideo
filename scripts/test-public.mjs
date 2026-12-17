import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import worker from '../worker.mjs';
const old='https://shipsite-site-prj-89539e69-204-remotionvideo.wxic2758.workers.dev';
const canonical='https://remotionvideo.pages.dev';
const env={SHIPSITE_ENVIRONMENT:'production',NEXT_PUBLIC_SITE_URL:canonical,ASSETS:{fetch:async()=>new Response('site')}};
test('new hostname works through the production service and accepts the event route',async()=>{
  const home=await worker.fetch(new Request(canonical+'/'),env);
  assert.equal(home.status,200);
  const r=await worker.fetch(new Request(canonical+'/api/_site/events',{method:'POST',headers:{'DNT':'1',Origin:canonical}}),env);
  assert.equal(r.status,204);
  const blocked=await worker.fetch(new Request(canonical+'/api/_site/events',{method:'POST',headers:{Origin:old}}),env);
  assert.equal(blocked.status,403);
});
test('legacy browser links keep their path and search, with no forwarding to a user-supplied host',async()=>{
  for(const path of ['/','/pricing/?plan=free','//untrusted.invalid/','/sitemap.xml']){
    const r=await worker.fetch(new Request(old+path),env);
    assert.equal(r.status,307);assert.equal(r.headers.get('Location'),canonical+path)
  }
  assert.equal((await worker.fetch(new Request(old+'/api/auth/config'),env)).status,200);
  assert.equal((await worker.fetch(new Request(old+'/'),{...env,SHIPSITE_ENVIRONMENT:'preview'})).status,200);
});
test('release metadata follows the public URL',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.ok(html.includes('rel="canonical" href="'+canonical+'/"'));
 for(const name of ['sitemap.xml','robots.txt']) {
  const raw=readFileSync('dist/'+name,'utf8'); assert.ok(raw.includes(canonical)&&!raw.includes(old));
 }
});
