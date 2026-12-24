import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fillTemplate, inlineScriptHashes } from './inline-scripts.mjs';

const site = fileURLToPath(new URL('..', import.meta.url));
// `printf 'boot()' | openssl dgst -sha256 -binary | base64`
const BOOT = "'sha256-MeZS89WlF0u+o0hCvHTBt4q1WHU+U+sJKgbdRUc36mY='";

test('each inline script is listed once, a script with a src is not', () => {
  const pages = ['<script src="/a.js"></script><script>boot()</script>', '<script type="module">boot()</script>'];
  assert.deepEqual(inlineScriptHashes(pages), [BOOT]);
});

test('the hashes replace the placeholder of the real template, and the policy allows nothing else', () => {
  const template = readFileSync(join(site, 'security-headers.conf.template'), 'utf8');
  const filled = fillTemplate(template, [BOOT]);
  const [, policy] = filled.match(/Content-Security-Policy "([^"]*)" always;/);
  assert.deepEqual(policy.split('; '), [
    "default-src 'self'",
    `script-src 'self' 'wasm-unsafe-eval' ${BOOT} https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self' @API@",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "base-uri 'none'",
    "object-src 'none'",
  ]);
});

test('no hash or no placeholder stops the build', () => {
  assert.throws(() => fillTemplate('@INLINE_SCRIPTS@', []), /no inline script/);
  assert.throws(() => fillTemplate('nothing', [BOOT]), /no @INLINE_SCRIPTS@/);
});

function render(config) {
  const dir = mkdtempSync(join(tmpdir(), 'security-headers-'));
  writeFileSync(join(dir, 'security-headers.conf.template'), 'connect-src \'self\' @API@;\n');
  const path = join(dir, 'config.json');
  if (config !== undefined) writeFileSync(path, config);
  const run = spawnSync('sh', [join(site, 'render-security-headers.sh')], {
    env: { ...process.env, CONFIG_JSON: path, NGINX_DIR: dir }, encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  return { conf: readFileSync(join(dir, 'security-headers.conf'), 'utf8'), stderr: run.stderr };
}

test("the API's origin comes from the environment's config.json", () => {
  const { conf } = render('{\n  "apiBaseUrl": "https://api.example.com/x",\n  "portalUrl": "https://portal.example.com"\n}');
  assert.equal(conf, "connect-src 'self' https://api.example.com;\n");
});

test('a missing or unusable API address leaves the own origin only, and says so', () => {
  for (const config of [undefined, '{}', '{"apiBaseUrl":"https://api.example.com; script-src *"}']) {
    const { conf, stderr } = render(config);
    assert.equal(conf, "connect-src 'self' ;\n");
    assert.match(stderr, /no apiBaseUrl/);
  }
});
