import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import worker from '../worker.mjs';
const old='https://shipsite-site-prj-89539e69-204-remotionvideo.wxic2758.workers.dev';
const oldPages='https://remotionvideo.pages.dev';
const www='https://www.remotioncreator.com';
const canonical='https://remotioncreator.com';
const env={SHIPSITE_ENVIRONMENT:'production',NEXT_PUBLIC_SITE_URL:canonical,ASSETS:{fetch:async()=>new Response('site')}};
test('new hostname works through the production service and accepts the event route',async()=>{
  const home=await worker.fetch(new Request(canonical+'/'),env);
  assert.equal(home.status,200);
  const r=await worker.fetch(new Request(canonical+'/api/_site/events',{method:'POST',headers:{'DNT':'1',Origin:canonical}}),env);
  assert.equal(r.status,204);
  const blocked=await worker.fetch(new Request(canonical+'/api/_site/events',{method:'POST',headers:{Origin:old}}),env);
  assert.equal(blocked.status,403);
});
test('www and legacy browser links keep their path and search, with no forwarding to a user-supplied host',async()=>{
  for(const host of [www, oldPages, old]) {
    for(const path of ['/','/pricing/?plan=free','//untrusted.invalid/','/sitemap.xml']){
      const r=await worker.fetch(new Request(host+path),env);
      assert.equal(r.status,301);assert.equal(r.headers.get('Location'),canonical+path)
    }
    assert.equal((await worker.fetch(new Request(host+'/api/auth/config'),env)).status,200);
    assert.equal((await worker.fetch(new Request(host+'/'),{...env,SHIPSITE_ENVIRONMENT:'preview'})).status,200);
  }
});
test('release metadata follows the public URL',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.ok(html.includes('rel="canonical" href="'+canonical+'/"'));
 assert.ok(!html.includes(oldPages) && !html.includes(old));
 for(const name of ['sitemap.xml','robots.txt','llms.txt','llms-full.txt']) {
  const raw=readFileSync('dist/'+name,'utf8'); assert.ok(raw.includes(canonical)&&!raw.includes(oldPages)&&!raw.includes(old));
 }
});
test('the maker preloads a lossless portrait sample and preserves every visible pixel', async()=>{
  const sharp = (await import('sharp')).default;
  const html=readFileSync('dist/index.html','utf8');
  const url='/images/derived/earthrise.portrait.webp';
  const preload=html.match(/<link [^>]+>/g).find(x=>x.includes(url)&&x.includes('rel="preload"')&&x.includes('as="image"'));
  assert.ok(preload,'preload the sample before hydration');
  const source=sharp('public/images/earthrise.jpg');
  const {width,height}=await source.metadata();
  const bytes=readFileSync('dist'+url);
  const {data, info}=await sharp(bytes).raw().toBuffer({resolveWithObject:true});
  assert.equal(info.height,height);
  assert.ok(info.width > height * 720 / 1280 + 8);
  const original=await source.extract({left:(width-info.width)/2,top:0,width:info.width,height}).raw().toBuffer();
  assert.ok(data.equals(original));
  assert.ok(bytes.length<readFileSync('public/images/earthrise.jpg').length/2);
});
