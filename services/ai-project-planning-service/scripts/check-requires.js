#!/usr/bin/env node
/**
 * Fails when a relative require() in src/ or tests/ does not resolve to a file,
 * and lists src/ files no runtime entry can reach.
 *
 * Usage: node scripts/check-requires.js [--orphans]
 */

const fs = require('fs');
const path = require('path');

const SERVICE_ROOT = path.resolve(__dirname, '..');
const SCAN_DIRS = ['src', 'tests'];

/** Keep in sync with package.json scripts, Dockerfile CMD and docker-stack.yml worker commands. */
const ENTRY_FILES = [
  'src/server.js',
  'src/run/workers/llmJobs.worker.js',
  'src/run/workers/wbsLlm.worker.js',
  'src/run/workers/wbsChunk.worker.js',
];

const RELATIVE_REQUIRE = /require\(\s*(['"])(\.{1,2}\/[^'"]*)\1\s*\)/g;
const DIRNAME_REQUIRE = /require\(\s*path\.join\(\s*__dirname\s*,\s*(['"])([^'"]+)\1\s*\)\s*\)/g;

function listJsFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules') listJsFiles(full, out);
    } else if (entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

function toServicePath(absPath) {
  return path.relative(SERVICE_ROOT, absPath).split(path.sep).join('/');
}

function resolveFile(fromFile, specifier) {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [base, `${base}.js`, `${base}.json`, path.join(base, 'index.js')];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) || null;
}

function collectRequires(file) {
  const text = fs.readFileSync(file, 'utf8');
  const found = [];
  for (const pattern of [RELATIVE_REQUIRE, DIRNAME_REQUIRE]) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(text))) {
      const line = text.slice(0, match.index).split('\n').length;
      found.push({ specifier: match[2], line });
    }
  }
  return found;
}

function main() {
  const showOrphans = process.argv.includes('--orphans');
  const files = SCAN_DIRS.flatMap((dir) => listJsFiles(path.join(SERVICE_ROOT, dir)));
  const edges = new Map();
  const unresolved = [];

  for (const file of files) {
    const targets = new Set();
    for (const { specifier, line } of collectRequires(file)) {
      const target = resolveFile(file, specifier);
      if (target) targets.add(toServicePath(target));
      else unresolved.push(`${toServicePath(file)}:${line} -> ${specifier}`);
    }
    edges.set(toServicePath(file), targets);
  }

  const missingEntries = ENTRY_FILES.filter((entry) => !edges.has(entry));
  const reachable = new Set();
  const queue = ENTRY_FILES.filter((entry) => edges.has(entry));
  while (queue.length) {
    const current = queue.pop();
    if (reachable.has(current)) continue;
    reachable.add(current);
    for (const next of edges.get(current) || []) queue.push(next);
  }

  const srcFiles = [...edges.keys()].filter((file) => file.startsWith('src/'));
  const orphans = srcFiles.filter((file) => !reachable.has(file)).sort();

  console.log(`files scanned: ${files.length}`);
  console.log(`src reachable from entries: ${srcFiles.length - orphans.length}/${srcFiles.length}`);
  console.log(`unresolved requires: ${unresolved.length}`);
  for (const row of unresolved) console.log(`  ${row}`);
  if (missingEntries.length) {
    console.log(`missing entry files: ${missingEntries.join(', ')}`);
  }
  console.log(`orphan src files: ${orphans.length}`);
  if (showOrphans) for (const file of orphans) console.log(`  ${file}`);

  if (unresolved.length || missingEntries.length) process.exitCode = 1;
}

main();
