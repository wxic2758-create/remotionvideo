import test from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const origin='https://remotionvideo.pages.dev';
const id=JSON.parse(readFileSync('lib/site-config.json')).analyticsTags.ga4;
const html=path=>readFileSync('dist/'+path+'index.html','utf8');
const code=path=>html(path).match(/<script id="rv-analytics">([\s\S]+?)<\/script>/)?.[1];
test('GA4 renders without a network tag, preview, contact and private data are excluded',()=>{
  for(const path of ['','terms/','pricing/','privacy/']){
    assert.ok(code(path)?.includes(id),path);
    assert.doesNotMatch(html(path),/<script[^>]*src="https:\/\/www.googletagmanager/);
  }
  assert.ok(!code('contact/'));
  assert.match(html('privacy/'),/Google Analytics/);
});
function run(allowed,nav={},host=origin,search='') {
 const tags=[], events={};
 const ctx={location:{origin:host,pathname:'/',search,hash:''},navigator:nav,
 localStorage:{getItem(){if(allowed==='error') throw Error('blocked');return allowed}},
 document:{createElement:()=>({}),head:{appendChild:x=>tags.push(x)},cookie:'',referrer:'https://outside.test/?secret=abc'},
 addEventListener(name,fn){events[name]=fn}};
 ctx.window=ctx;
 vm.runInNewContext(code(''),ctx);
 return {ctx,tags,events,set(v){allowed=v}};
}
test('no consent, storage failure, privacy signals and other hosts all block external requests',()=>{
 for (const args of [[null],['off'],['error'],['on',{doNotTrack:'1'}],['on',{globalPrivacyControl:true}],['on',{},'https://preview.test'],['on',{},origin,'?email=secret']]) {
   const {ctx,tags}=run(...args);assert.equal(tags.length,0);assert.equal(ctx.dataLayer,undefined);
 }
});
test('consent loads once, disables ads and supports revoking consent across tabs',()=>{
 const {ctx,tags,events,set}=run('on');
 events.pageshow();
 assert.equal(tags.length,1); assert.equal(tags[0].src,'https://www.googletagmanager.com/gtag/js?id='+id);
 assert.equal(tags[0].referrerPolicy,'no-referrer');
 const data=ctx.dataLayer.map(x=>Array.from(x));
 assert.equal(data[0][2].ad_storage,'denied');
 assert.equal(data[0][2].analytics_storage,'granted');
 assert.equal(data.find(x=>x[0]==='config')[2].allow_google_signals,false);
 assert.ok(!JSON.stringify(data).includes('secret'));
 set(null);events.storage();assert.equal(ctx['ga-disable-'+id],true);
});
