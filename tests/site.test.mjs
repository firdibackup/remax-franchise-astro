import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { sectionHref, latLonToPosition, draftEmail } from '../src/lib/behavior.mjs';
test('language link retains current section and strips unsafe input', () => {
  assert.equal(sectionHref('/en/', 'academy'), '/en/#academy');
  assert.equal(sectionHref('/', '#contact'), '/#contact');
  assert.equal(sectionHref('/', '<script>'), '/');
});
test('globe coordinates map onto a sphere without mirror reversal', () => {
  assert.deepEqual(latLonToPosition(0, 0, 2), [2, 0, -0]);
  const north = latLonToPosition(90, 30, 2);
  assert.ok(Math.abs(north[1] - 2) < 1e-8);
  const east = latLonToPosition(0, 90, 2);
  assert.ok(east[2] < -1.99);
});
test('email draft encodes content without adding recipient headers', () => {
  const url = draftEmail({name:'A & B\r\nBcc: bad@example.com',email:'hello@example.com',phone:'+62 123',city:'Jakarta',background:'Investor',message:'A&B?'},'id');
  assert.ok(url.startsWith('mailto:sherly.leona@remax.co.id?subject='));
  assert.equal(new URL(url).searchParams.size, 2);
  assert.ok(new URL(url).searchParams.get('body').includes('A&B?'));
  assert.ok(!new URL(url).searchParams.get('subject').includes('\n'));
});
test('both built routes include all sections, 17 posts, local assets and no offices', () => {
  for (const route of ['dist/index.html','dist/en/index.html']) {
    assert.ok(existsSync(route), 'Build first: '+route);
    const html = readFileSync(route,'utf8');
    for (const id of ['home','about','advantages','academy','training','network','genius','recognition','partners','community','loan','journey','join','contact']) assert.ok(html.includes(`id="${id}"`),id);
    assert.equal((html.match(/instagram\.com\/p\//g)||[]).length,17);
    assert.ok(!html.includes('class="offices"'));
    for (const [,asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) assert.ok(existsSync('public'+asset), asset);
  }
});
test('built page uses handoff pins, gate sequence and all Academy tiles', () => {
  const manifest=JSON.parse(readFileSync('src/data/handoff/manifest.json','utf8'));
  const html=readFileSync('dist/index.html','utf8');
  assert.equal((html.match(/data-lat=/g)||[]).length,manifest.pins.length);
  for(const asset of [...manifest.gate,...manifest.photos.academy,...manifest.photos.about]) assert.ok(html.includes(asset.src),asset.src);
  for(const [,asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)) {
    assert.deepEqual(readFileSync('public'+asset),readFileSync('../remax-franchise-landing-v2/handoff/public'+asset),asset);
  }
});

test('Academy journey has a scroll track, static fallback photos and three acts', () => {
  const html=readFileSync('dist/index.html','utf8');
  const manifest=JSON.parse(readFileSync('src/data/handoff/manifest.json','utf8'));
  assert.ok(html.includes('data-journey-track'));
  assert.equal((html.match(/data-act-target=/g)||[]).length,3);
  assert.equal(manifest.photos.academy.filter(p=>html.includes(p.src)).length,manifest.photos.academy.length);
});
