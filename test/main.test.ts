// Run with: node --test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'nothing-moved-'));
after(() => rmSync(scratch, { recursive: true, force: true }));

const onePixelPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

/** Copies the entry with stand-in screenshots, so these tests pass before the real ones exist. */
function copyEntry(name: string, screenshotCount: number): string {
  const dir = join(scratch, name);
  for (const part of ['main.ts', 'vendor', 'game']) cpSync(join(root, part), join(dir, part), { recursive: true });
  mkdirSync(join(dir, 'screenshots'));
  for (let n = 1; n <= screenshotCount; n++) writeFileSync(join(dir, 'screenshots', `${n}-test.png`), onePixelPng);
  return dir;
}

function handIn(dir: string) {
  const out = join(dir, 'out');
  const run = spawnSync(process.execPath, ['main.ts'], { cwd: dir, env: { ...process.env, MAKEFUN_OUTPUT_DIR: out }, encoding: 'utf8' });
  return { ...run, dossierPath: join(out, 'dossier.json') };
}

test('running twice writes the same dossier', () => {
  const dir = copyEntry('complete', 3);
  const first = handIn(dir);
  assert.equal(first.status, 0, first.stderr);
  const bytes = readFileSync(first.dossierPath);
  assert.equal(handIn(dir).status, 0);
  assert.deepEqual(readFileSync(first.dossierPath), bytes);
});

test('an entry with no screenshots is refused with a reason', () => {
  const run = handIn(copyEntry('no-screenshots', 0));
  assert.equal(run.status, 1);
  assert.match(run.stderr, /No dossier written/);
  assert.equal(existsSync(run.dossierPath), false);
});

test("make.fun's library is the kit's copy, byte for byte", () => {
  const sha256 = createHash('sha256').update(readFileSync(join(root, 'vendor', 'makefun-game.ts'))).digest('hex');
  assert.equal(sha256, 'dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129');
});

test('the claim file holds only the public wallet address', () => {
  const claim = JSON.parse(readFileSync(join(root, '.makefun', 'owner.json'), 'utf8'));
  assert.deepEqual(claim, { wallet: 'FMenhCCnSB1doEM5o4cw8KwK21nvbP8pJsEsTc6ThdRF' });
});
