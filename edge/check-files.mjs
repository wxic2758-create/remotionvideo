import {readFileSync, readdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const dir = new URL('./public/',import.meta.url);
const read=name=>readFileSync(new URL(name,dir),'utf8').trim();
const key=read('indexnow-key.txt');
assert.ok(/^[a-f0-9]{32}$/.test(key) && read(key+'.txt')===key,'IndexNow verification files must match');
assert.ok(/<user>[a-f0-9]{32}<\/user>/i.test(read('BingSiteAuth.xml')),'Missing Bing verification');
assert.ok(readdirSync(dir).some(name=>/^google[a-z0-9]+\.html$/.test(name) && read(name)==='google-site-verification: '+name),'Missing Google verification');
console.log('Search ownership files checked');
