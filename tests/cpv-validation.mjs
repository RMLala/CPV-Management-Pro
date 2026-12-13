import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const html = fs.readFileSync(new URL('../CPV Management Pro.html', import.meta.url), 'utf8');
test('standalone HTML contains syntactically valid inline JavaScript', () => {
  const scripts = [];
  let pos = 0;
  while (true) {
    const start = html.indexOf('<script', pos);
    if (start < 0) break;
    const openEnd = html.indexOf('>', start);
    const close = html.indexOf('</script>', openEnd + 1);
    if (openEnd < 0 || close < 0) break;
    const tag = html.slice(start, openEnd + 1);
    if (!/\\bsrc\\s*=/.test(tag)) scripts.push(html.slice(openEnd + 1, close));
    pos = close + 9;
  }
  assert.ok(scripts.length > 0, 'no inline scripts found');
  const file = '/tmp/cpv-inline-validation.js';
  fs.writeFileSync(file, scripts.join('\n;\n'));
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
test('CPV V3 workspace integration preserves explicit product scoping and safe sync controls', () => {
  assert.ok(html.includes("CPV_PRODUCT='CPV-MANAGEMENT-PRO'"));
  assert.match(html, /Release: v1\.0\.1/);
  assert.ok(html.includes('/v1/workspace/bootstrap'));
  assert.ok(html.includes('/v1/workspace/login'));
  assert.ok(html.includes('/v1/workspace/invitations'));
  assert.ok(html.includes("k:'username'"), 'workspace auth must use usernames');
  assert.ok(html.includes('cpvRenderInviteQr'), 'invitation QR rendering must be present');
  assert.ok(html.includes('installationId:cpvInstallId()'), 'invite acceptance must authorize the collaborator device');
  assert.ok(html.includes('cpvSetSession(d)'), 'invite acceptance must establish a session immediately');
  assert.ok(html.includes('workspaceId:cpvAuth.workspace?.id'), 'collaborators must be able to reconnect without a licence code');
  assert.ok(html.includes('n’ont pas à saisir le code de licence commerciale'), 'collaborator onboarding must explain that no second licence code is required');
  assert.ok(html.includes("canManage=role==='owner'"), 'only the owner can administer the workspace');
  assert.ok(!html.includes("'manager'"), 'manager role must be removed');
  assert.ok(!html.includes("'admin'"), 'separate admin role must be removed');
  assert.ok(html.includes('expectedRevision'));
  assert.ok(html.includes('Conserver les données locales'));
  assert.ok(html.includes('Utiliser le Cloud'));
});

test('Viewer role blocks local mutations, admin mode and backup restore', () => {
  assert.match(html, /function cpvViewerRestoreSharedData\(\)/);
  assert.match(html, /if\(cpvViewerRestoreSharedData\(\)\)return/);
  assert.match(html, /Votre rôle Viewer ne permet pas d’utiliser le mode administrateur local/);
  assert.match(html, /Restauration désactivée : votre rôle est en lecture seule/);
  assert.match(html, /Fonction indisponible en lecture seule/);
  assert.match(html, /créations, modifications, suppressions et restauration locale sont bloquées/);
});

test('CPV V3 does not persist short-lived Cloud tokens and serializes conflict resolution', () => {
  assert.ok(html.includes('const {sessionToken,cloudToken,cloudExpiresAt,...persisted}=cpvAuth'));
  assert.ok(html.includes("delete saved.cloudToken"));
  assert.ok(html.includes('async function cpvSyncResolve(mode){\n  if(cpvSyncInProgress)return;'));
  assert.ok(html.includes('finally{cpvSyncInProgress=false}'));
});

test('CPV Capacitor Android wrapper targets API29+ and uses the current standalone client', () => {\n  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));\n  const config = JSON.parse(fs.readFileSync(new URL('../capacitor.config.json', import.meta.url), 'utf8'));\n  const androidScript = fs.readFileSync(new URL('../scripts/prepare-android.mjs', import.meta.url), 'utf8');\n  assert.equal(pkg.dependencies['@capacitor/android'], '6.2.0');\n  assert.equal(pkg.dependencies['@capacitor/core'], '6.2.0');\n  assert.equal(config.appId, 'mg.cpv.managementpro');\n  assert.match(androidScript, /minSdkVersion = 29/);\n  assert.match(androidScript, /versionCode 101/);\n  assert.match(androidScript, /versionName '1.0.1'/);\n});\n