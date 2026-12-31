#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const EXT_DIR = path.join(ROOT, 'extension');
const DIST_DIR = path.join(ROOT, 'dist');
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  assert(buf.length >= 24, `PNG too small: ${filePath}`);
  assert(buf.subarray(0, 8).equals(PNG_MAGIC), `Invalid PNG signature: ${filePath}`);
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', `Missing PNG IHDR: ${filePath}`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function listFilesRecursive(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFilesRecursive(full, base));
    else if (entry.isFile()) out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out.sort();
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function validateExtensionAndCollectFiles() {
  const manifestPath = path.join(EXT_DIR, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.manifest_version, 3, 'manifest_version must be 3');
  assert(typeof manifest.name === 'string' && manifest.name.trim().length > 0, 'manifest.name required');
  assert(/^\d+(\.\d+){0,3}$/.test(manifest.version || ''), `Invalid manifest.version: ${manifest.version}`);
  assert(typeof manifest.description === 'string' && manifest.description.trim().length > 0, 'manifest.description required');

  // Minimal permissions policy check
  for (const forbidden of ['optional_permissions', 'externally_connectable', 'web_accessible_resources']) {
    assert(!(forbidden in manifest), `Unexpected manifest key "${forbidden}" — keep permissions minimal`);
  }

  assert.deepEqual(manifest.permissions,['storage']);
  assert.deepEqual(manifest.host_permissions,['https://moodle2.e-wsb.pl/*']);
  assert.deepEqual(manifest.background,{service_worker:'moodle-worker.js'});
  const expectedFiles = new Set(['manifest.json']);
  const storeDir = path.join(ROOT, 'docs/chrome-web-store');
  const listing = fs.readFileSync(path.join(storeDir, 'listing.md'), 'utf8');
  const assets = path.join(storeDir, 'assets');
  const shots = ['1-dashboard', '2-search-mail', '3-timetable', '4-notifications', '5-moodle'];
  for (const shot of shots) {
    const file = path.join(assets, 'screenshot-' + shot + '.png');
    assert.deepEqual(readPngDimensions(file), {width:1280, height:800}, file);
    assert.equal(fs.readFileSync(file)[25], 2, 'Use RGB screenshots without alpha');
  }
  assert.deepEqual(readPngDimensions(path.join(assets, 'store-icon-128.png')), {width:128, height:128});
  assert.deepEqual(readPngDimensions(path.join(assets, 'promo-small-440x280.png')), {width:440, height:280});

  // Validate localized or direct description length (Chrome Web Store limit: 132 chars)
  const msgMatch = /^__MSG_([A-Za-z0-9_@]+)__$/.exec(manifest.description);
  if (msgMatch) {
    assert(typeof manifest.default_locale === 'string' && manifest.default_locale.length > 0, 'default_locale required for __MSG_ placeholders');
    const localesDir = path.join(EXT_DIR, '_locales');
    const locales = fs.readdirSync(localesDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name)
      .sort();
    assert(locales.includes(manifest.default_locale), `Missing default_locale directory: _locales/${manifest.default_locale}`);
    for (const locale of locales) {
      const rel = `_locales/${locale}/messages.json`;
      const messages = JSON.parse(fs.readFileSync(path.join(EXT_DIR, rel), 'utf8'));
      const entry = messages[msgMatch[1]];
      assert(entry && typeof entry.message === 'string' && entry.message.trim().length > 0, `Missing ${msgMatch[1]} in ${rel}`);
      assert(entry.message.length <= 132, `${rel} ${msgMatch[1]} exceeds 132 chars (${entry.message.length})`);
      assert(listing.includes(entry.message), `Store listing differs from ${rel}`);
      expectedFiles.add(rel);
    }
  } else {
    assert(manifest.description.length <= 132, `manifest.description exceeds 132 chars (${manifest.description.length})`);
  }

  // Validate required icon sizes and actual PNG dimensions
  assert(manifest.icons && typeof manifest.icons === 'object', 'manifest.icons required');
  for (const size of ['16', '32', '48', '128']) {
    const rel = manifest.icons[size];
    assert(typeof rel === 'string' && rel.length > 0, `Missing icon size ${size} in manifest.icons`);
    const abs = path.join(EXT_DIR, rel);
    const dims = readPngDimensions(abs);
    assert.equal(dims.width, Number(size), `Icon ${rel} width must be ${size} (got ${dims.width})`);
    assert.equal(dims.height, Number(size), `Icon ${rel} height must be ${size} (got ${dims.height})`);
    expectedFiles.add(rel);
  }

  // Validate content_scripts scope, world, minimum_chrome_version and script safety
  assert(Array.isArray(manifest.content_scripts) && manifest.content_scripts.length > 0, 'content_scripts required');
  const matches=['https://meritogo.pl/*'];
  assert.deepEqual(manifest.content_scripts.map(cs=>cs.matches),[matches,matches]);
  let usesMainWorld = false;
  for (const cs of [...manifest.content_scripts,{matches,js:[manifest.background.service_worker]}]) {
    assert(Array.isArray(cs.matches) && cs.matches.length > 0, 'content_scripts.matches required');

    if (cs.world === 'MAIN') usesMainWorld = true;
    for (const cssFile of cs.css || []) {
      const abs = path.join(EXT_DIR, cssFile);
      fs.accessSync(abs, fs.constants.R_OK);
      expectedFiles.add(cssFile);
    }
    for (const jsFile of cs.js || []) {
      const abs = path.join(EXT_DIR, jsFile);
      const source = fs.readFileSync(abs, 'utf8');
      execFileSync(process.execPath, ['--check', abs], { stdio: 'pipe' });
      assert(!/\beval\s*\(/.test(source), `Forbidden eval() in ${jsFile}`);
      assert(!/\bnew\s+Function\s*\(/.test(source), `Forbidden new Function() in ${jsFile}`);
      assert(!/\bdocument\.write\s*\(/.test(source), `Forbidden document.write() in ${jsFile}`);
      assert(!/<script\b[^>]*\bsrc\s*=/i.test(source), `Forbidden remote script reference in ${jsFile}`);
      assert(!/http:\/\//.test(source), `Insecure http:// URL found in ${jsFile}`);
      expectedFiles.add(jsFile);
    }
  }

  if (usesMainWorld) {
    const minChrome = Number.parseInt(String(manifest.minimum_chrome_version || ''), 10);
    assert(Number.isFinite(minChrome) && minChrome >= 111, 'minimum_chrome_version >= 111 required for content_scripts world: MAIN');
  }

  // Ensure extension/ directory contains no stray or non-runtime files
  const actualFiles = listFilesRecursive(EXT_DIR);
  const expectedList = [...expectedFiles].sort();
  assert.deepEqual(actualFiles, expectedList, `extension/ contains unexpected or missing files.\nExpected: ${expectedList.join(', ')}\nActual:   ${actualFiles.join(', ')}`);

  // Verify alignment with build.sh and generated meritogo.user.js
  for (const relPath of ['build.sh', 'meritogo.user.js']) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const lines = content.split('\n');
    assert.deepEqual(lines.filter(line=>line.startsWith('// @match ')).map(line=>line.trim().split(/\s+/).at(-1)),matches);
    for (const [metaKey, expectedValue] of [
      ['name', manifest.name],
      ['version', manifest.version],
    ]) {
      const line = lines.find(l => l.startsWith(`// @${metaKey} `));
      const actualValue = line?.split(/\s+/).slice(2).join(' ');
      assert.equal(actualValue, expectedValue, `${relPath} @${metaKey} ("${actualValue}") does not match manifest ("${expectedValue}")`);
    }
  }
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'meritogo.user.js')], { stdio: 'pipe' });

  return { manifest, files: expectedList };
}

function defaultZipPath(version) {
  return path.join(DIST_DIR, `bettermeritogo-${version}-chrome-web-store.zip`);
}

function buildZip(manifest, files) {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const zipPath = defaultZipPath(manifest.version);
  fs.rmSync(zipPath, { force: true });
  // Info-ZIP -X still includes DOS timestamps and file permissions. Normalize
  // copies so fresh checkouts and CI produce the same ZIP without touching sources.
  const staging = fs.mkdtempSync(path.join(DIST_DIR, 'package-'));
  try {
    const epoch = new Date('2000-01-01T00:00:00Z');
    for (const file of files) {
      const target = path.join(staging, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(EXT_DIR, file), target);
      fs.chmodSync(target, 0o644);
      fs.utimesSync(target, epoch, epoch);
    }
    execFileSync('zip', ['-q', '-X', zipPath, ...files], {
      cwd: staging, stdio: 'inherit', env: { ...process.env, TZ: 'UTC', ZIPOPT: '' }
    });
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
  return zipPath;
}

function validateZip(zipPath, expectedFiles) {
  assert(fs.existsSync(zipPath), `ZIP archive not found: ${zipPath}`);
  execFileSync('unzip', ['-tqq', zipPath], { stdio: 'pipe' });
  const listed = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
    .sort();
  assert(listed.includes('manifest.json'), 'manifest.json must be at the root of the ZIP archive');
  assert.deepEqual(listed, expectedFiles, `ZIP contents mismatch.\nExpected: ${expectedFiles.join(', ')}\nActual:   ${listed.join(', ')}`);

  for (const rel of expectedFiles) {
    const zippedBytes = execFileSync('unzip', ['-p', zipPath, rel], { maxBuffer: 10 * 1024 * 1024 });
    const sourceBytes = fs.readFileSync(path.join(EXT_DIR, rel));
    assert.equal(sha256(zippedBytes), sha256(sourceBytes), `ZIP entry checksum mismatch for ${rel}`);
  }
  const sizeBytes = fs.statSync(zipPath).size;
  assert(sizeBytes > 0 && sizeBytes < 5 * 1024 * 1024, `Unexpected ZIP size: ${sizeBytes} bytes`);
  return { entries: listed.length, sizeBytes, sha256: sha256(fs.readFileSync(zipPath)) };
}

const command = process.argv[2] || 'build';
const { manifest, files } = validateExtensionAndCollectFiles();

if (command === 'build') {
  const zipPath = buildZip(manifest, files);
  const summary = validateZip(zipPath, files);
  console.log(`OK: Built and validated ${path.relative(ROOT, zipPath)} (${summary.entries} files, ${summary.sizeBytes} bytes, sha256:${summary.sha256})`);
} else if (command === 'validate') {
  const zipPath = process.argv[3] ? path.resolve(process.argv[3]) : defaultZipPath(manifest.version);
  const summary = validateZip(zipPath, files);
  console.log(`OK: Validated ${path.relative(ROOT, zipPath)} (${summary.entries} files, ${summary.sizeBytes} bytes, sha256:${summary.sha256})`);
} else {
  console.error(`Usage: node scripts/package-cws.cjs <build|validate> [zipPath]`);
  process.exit(1);
}
