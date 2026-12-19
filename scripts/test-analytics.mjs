import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ga4Frame } from '../lib/ga4-permission.mjs';

const origin = 'https://remotioncreator.com';
const id = JSON.parse(readFileSync('lib/site-config.json')).analyticsTags.ga4;
const production = { SHIPSITE_ENVIRONMENT: 'production' };
const html = path => readFileSync('dist/' + path + 'index.html', 'utf8');

test('GA4 only mounts the frame controller on public production pages', () => {
  for (const path of ['', 'terms/', 'pricing/', 'privacy/']) {
    assert.match(html(path), /<script id="rv-analytics">/);
    assert.doesNotMatch(html(path), /<script[^>]*src="https:\/\/www.googletagmanager/);
  }
  assert.doesNotMatch(html('contact/'), /<script id="rv-analytics">/);
  assert.match(html('privacy/'), /Google Analytics/);
});

function view({ country, consent = false, path = '/', headers = {}, site = origin, dest = 'iframe' } = {}) {
  const search = new URLSearchParams({ page: path });
  if (consent) search.set('consent', '1');
  const request = new Request(site + '/api/ga4-view?' + search, {
    headers: { 'Sec-Fetch-Dest': dest, ...headers },
  });
  Object.defineProperty(request, 'cf', { value: { country } });
  return ga4Frame(request, production);
}

test('the regional gate fails closed and DNT, GPC, private routes and signed-in visits override consent', () => {
  for (const entry of [{}, {country:'DE'}, {country:'XX'}, {country:'GB'},
    {country:'US', consent:true, headers:{DNT:'1'}},
    {country:'US', consent:true, headers:{'Sec-GPC':'1'}},
    {country:'US', consent:true, headers:{Cookie:'shipsite_session_hint=1'}},
    {country:'US', path:'/contact/'}, {country:'US', path:'/?private=1'},
    {country:'US', site:'https://remotionvideo.pages.dev'}, {country:'US', site:'https://www.remotioncreator.com'}, {country:'US', dest:'document'}]) {
    assert.equal(view(entry).status, 404, JSON.stringify(entry));
  }
  assert.equal(view({country:'DE', consent:true}).status, 200);
});

test('the frame queues one sanitized page view with ads denied and no cached permission', async () => {
  const response = view({country:'US'});
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Cache-Control'), /no-store/);
  assert.match(response.headers.get('Content-Security-Policy'), /sandbox allow-scripts allow-same-origin/);
  const body = await response.text();
  assert.equal(body.match(/gtag\('event', 'page_view'/g)?.length, 1);
  assert.ok(body.includes(id));
  assert.ok(body.includes('"page_location":"https://remotioncreator.com/"'));
  assert.ok(body.includes('send_page_view:false'));
  assert.ok(body.includes("ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'"));
});
