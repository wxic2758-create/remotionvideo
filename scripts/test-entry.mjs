import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import edge from '../edge/public/_worker.js';
const site = 'https://remotionvideo.pages.dev';
test('only the event endpoint goes to the private event service',async()=>{
  const env = {
    STUDIO:{fetch:r=>new Response('studio '+r.method)},
    EVENTS:{fetch:async r=>new Response(r.method+' '+r.headers.get('Origin')+' '+await r.text())}
  };
  const send=(path,init={})=>edge.fetch(new Request(site+path,init),env);
  const res=await send('/api/_site/events',{method:'POST',headers:{Origin:site},body:'sample'});
  assert.equal(await res.text(),'POST '+site+' sample');
  for(const path of ['/','/pricing/','/api/auth/config','/api/_site/events/more','/api/_site/contact']) {
    assert.equal(await (await send(path)).text(),'studio GET');
  }
  assert.equal((await edge.fetch(new Request('https://preview.remotionvideo.pages.dev/api/_site/events',{method:'POST'}),env)).status,403);
});
