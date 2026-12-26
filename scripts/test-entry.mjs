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
test('the verification URL serves the matched file and never invents proof',async()=>{
  const env={
    ASSETS:{fetch:r=>new Response('file',{status:new URL(r.url).pathname==='/googleabc123'?200:404})},
    STUDIO:{fetch:()=>new Response('unknown',{status:404})}
  };
  const file=await edge.fetch(new Request(site+'/googleabc123.html'),env);
  assert.equal(file.status,200);
  assert.equal(await file.text(),'file');
  assert.equal((await edge.fetch(new Request(site+'/googleabc124.html'),env)).status,404);
});

test('ownership files come only from their exact Pages assets and are read-only', async () => {
  const files = ['/BingSiteAuth.xml','/indexnow-key.txt','/'+ 'a'.repeat(32)+'.txt'];
  const env = {
    ASSETS:{fetch:r=>new Response(null,{status:files.includes(new URL(r.url).pathname)?200:404})},
    STUDIO:{fetch:()=>new Response('app',{status:404})}
  };
  const read=async (path,method='GET')=>(await edge.fetch(new Request(site+path,{method}),env)).status;
  for(const path of files) {
    assert.equal(await read(path),200);
    assert.equal(await read(path,'HEAD'),200);
    assert.notEqual(await read(path,'POST'),200);
  }
  assert.equal(await read('/'+'b'.repeat(32)+'.txt'),404);
  assert.equal(await read('/BingSiteAuth.xml.bak'),404);
});
