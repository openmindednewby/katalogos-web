import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { nodes, flows, page } from './model.mjs';

test('master model draws the intended production node on the production cluster (D6)', () => {
  const text = JSON.stringify([nodes, page]);

  assert.ok(text.includes('intended production set-up'));
  assert.ok(nodes.some((n) => n.id === 'api' && n.t === 'onlinemenu-api'));
});

test('every flow step joins two nodes of the model', () => {
  const ids = new Set(nodes.map((n) => n.id));

  const loose = flows.flatMap((f) => f.steps).filter(([from, to]) => !ids.has(from) || !ids.has(to));

  assert.deepEqual(loose, []);
});

test('generated master page declares the intended production set-up', () => {
  const html = readFileSync(new URL('../architecture-master.html', import.meta.url), 'utf8');

  assert.ok(html.includes('intended production set-up'));
});
