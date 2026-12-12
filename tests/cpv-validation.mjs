import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const html = fs.readFileSync(new URL('../CPV Management Pro.html', import.meta.url), 'utf8');
test('standalone HTML contains syntactically valid inline JavaScript', () => {
  const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(m => m[1]).filter(Boolean);
  assert.ok(scripts.length > 0, 'no inline scripts found');
  const file = '/tmp/cpv-inline-validation.js';
  fs.writeFileSync(file, scripts.join('\\n;\\n'));
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
test('CPV V3 workspace integration preserves explicit product scoping and safe sync controls', () => {
  assert.match(html, /CPV_PRODUCT='CPV-MANAGEMENT-PRO'/);
  assert.match(html, /\/v1\/workspace\/bootstrap/);
  assert.match(html, /\/v1\/workspace\/login/);
  assert.match(html, /\/v1\/workspace\/invitations/);
  assert.match(html, /expectedRevision/);
  assert.match(html, /Conserver les données locales/);
  assert.match(html, /Utiliser le Cloud/);
});
