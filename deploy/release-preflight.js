'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { loaderHashes } = require('./existing-chrome-logscript');

const REQUIRED_MARKERS = ['bj-rv-listbadge', 'bj-cf-deal', 'bj-cf-reward'];

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function git(repoDir, args, options = {}) {
  return execFileSync('/usr/bin/git', ['-C', repoDir, ...args], {
    encoding: options.encoding === null ? null : 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function assertCommit(repoDir, hash) {
  if (!/^[0-9a-f]{7,40}$/i.test(String(hash || ''))) throw new Error('RELEASE_HASH_INVALID');
  return git(repoDir, ['rev-parse', '--verify', `${hash}^{commit}`]).trim();
}

function assertAncestor(repoDir, ancestor, descendant) {
  const result = spawnSync('/usr/bin/git', ['-C', repoDir, 'merge-base', '--is-ancestor', ancestor, descendant]);
  if (result.status !== 0) throw new Error(`RELEASE_NOT_ANCESTOR_OF_HEAD: ${ancestor} !<= ${descendant}`);
}

function gitBlob(repoDir, commit, file) {
  return git(repoDir, ['show', `${commit}:${file}`], { encoding: null });
}

function assertMarkers(bytes, file) {
  const text = bytes.toString('utf8');
  const missing = REQUIRED_MARKERS.filter((marker) => !text.includes(marker));
  if (missing.length) throw new Error(`RELEASE_MARKERS_MISSING ${file}: ${missing.join(',')}`);
}

function preflightLocalRelease({ repoDir = path.resolve(__dirname, '..'), hash, logscriptPath = path.join(__dirname, 'current-logscript.html') }) {
  const commit = assertCommit(repoDir, hash);
  const head = git(repoDir, ['rev-parse', 'HEAD']).trim();
  assertAncestor(repoDir, commit, head);
  const pinValues = Array.from(new Set(loaderHashes(fs.readFileSync(logscriptPath, 'utf8'))));
  if (pinValues.length !== 1 || !commit.startsWith(pinValues[0]) || !commit.startsWith(String(hash))) {
    throw new Error(`RELEASE_PIN_LINEAGE_MISMATCH: ${JSON.stringify({ requested: hash, commit, pins: pinValues, head })}`);
  }
  const source = gitBlob(repoDir, commit, 'inject.js');
  assertMarkers(source, 'inject.js');
  return {
    hash: String(hash), commit, head,
    source,
    sourceBytes: source.length,
    sourceSha256: sha256Buffer(source),
    requiredMarkers: REQUIRED_MARKERS.slice(),
  };
}

async function fetchBytes(fetchImpl, url) {
  const response = await fetchImpl(url, { redirect: 'follow', cache: 'no-store' });
  if (response.status !== 200) return { status: response.status, bytes: Buffer.alloc(0) };
  if (typeof response.arrayBuffer === 'function') {
    return { status: response.status, bytes: Buffer.from(await response.arrayBuffer()) };
  }
  return { status: response.status, bytes: Buffer.from(await response.text(), 'utf8') };
}

async function preflightCdnRelease(local, fetchImpl = globalThis.fetch) {
  const hosts = ['https://cdn.jsdelivr.net', 'https://fastly.jsdelivr.net'];
  const results = [];
  for (const host of hosts) {
    for (const artifact of ['inject.js', 'inject.min.js']) {
      const url = `${host}/gh/billyjo-appsilon/billyjo-inject@${local.hash}/${artifact}`;
      try {
        const fetched = await fetchBytes(fetchImpl, url);
        const sha256 = sha256Buffer(fetched.bytes);
        const missingMarkers = local.requiredMarkers.filter((marker) => !fetched.bytes.includes(Buffer.from(marker)));
        results.push({ host, artifact, status: fetched.status, bytes: fetched.bytes.length, sha256, missingMarkers });
      } catch (error) {
        results.push({ host, artifact, status: 0, bytes: 0, error: String(error.message || error) });
      }
    }
  }
  const source = results.filter((item) => item.artifact === 'inject.js');
  const minified = results.filter((item) => item.artifact === 'inject.min.js');
  const ok = source.length === 2 && source.every((item) => item.status === 200 && item.sha256 === local.sourceSha256 && item.missingMarkers.length === 0)
    && minified.length === 2 && minified.every((item) => item.status === 200 && item.bytes > 100000 && item.missingMarkers.length === 0)
    && minified[0].sha256 === minified[1].sha256;
  return { ok, results };
}

module.exports = { REQUIRED_MARKERS, assertAncestor, assertCommit, assertMarkers, preflightCdnRelease, preflightLocalRelease, sha256Buffer };
