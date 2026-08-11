#!/usr/bin/env node
/**
 * setup-worktree-env — generate isolated .env files for a git worktree.
 *
 * Copies the main checkout's gitignored .env files into a worktree, rewriting every
 * port, container name, and compose project so the worktree's services (databases,
 * caches, dev servers) run fully isolated from the main checkout and from other
 * worktrees. Ports are shifted by a per-worktree offset; the lowest free offset is
 * allocated by scanning existing worktrees' .env files.
 *
 * Project-agnostic — nothing is hardcoded. Keys are matched by shape:
 *
 *   *_PORT / PORT      numeric  -> value + offset
 *   any value like http://host:1234 or postgres://…:5432  -> embedded port + offset
 *   *_CONTAINER_NAME            -> value-<slug>
 *   COMPOSE_PROJECT_NAME        -> <repo>-<slug>   (added when absent)
 *
 * Override the file list (and everything else) via the same optional config
 * worktree.cjs reads: .agents/worktree.config.json → { "envFiles": [...] }.
 *
 * Usage:
 *   node setup-worktree-env.cjs --worktree <dir> [--slug <slug>] [--offset <n>]
 *                               [--root <main-checkout>] [--json]
 */

'use strict';

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const { detectEnvFiles, loadConfig } = require('./worktree.cjs');

const OFFSET_STEP = 100;
const PORT_KEY = /(^|_)PORT$/;
const CONTAINER_KEY = /(^|_)CONTAINER_NAME$/;
// scheme://[user[:pass]@]host:port — userinfo is optional and may itself contain a colon
const URL_WITH_PORT = /^([a-zA-Z][a-zA-Z0-9+.-]*:\/\/(?:[^/@\s]*@)?[^/\s:@]+):(\d+)/;
const COMPOSE_PROJECT_KEY = 'COMPOSE_PROJECT_NAME';
const ENV_LINE = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/;

function git(args, opts = {}) {
  const out = execFileSync('git', args, { encoding: 'utf8', ...opts });
  return out === null ? '' : out.trim();
}

function fail(msg) {
  console.error(`error: ${msg}`);
  process.exit(1);
}

function parseFlags(argv) {
  const flags = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--worktree') flags.worktree = argv[++i];
    else if (a === '--slug') flags.slug = argv[++i];
    else if (a === '--offset') flags.offset = Number(argv[++i]);
    else if (a === '--root') flags.root = argv[++i];
    else if (a === '--json') flags.json = true;
    else if (a.startsWith('--')) fail(`unknown flag: ${a}`);
    else flags._.push(a);
  }
  return flags;
}

function listWorktreePaths(root) {
  return git(['worktree', 'list', '--porcelain'], { cwd: root })
    .split('\n')
    .filter((l) => l.startsWith('worktree '))
    .map((l) => l.slice('worktree '.length));
}

/** The main working tree is the first entry of `git worktree list`. */
function mainCheckout(cwd) {
  const paths = listWorktreePaths(cwd);
  return paths[0] ?? git(['rev-parse', '--show-toplevel'], { cwd });
}

function unquote(value) {
  return value.replace(/^["']|["']$/g, '');
}

function parseEnv(content) {
  const entries = new Map();
  for (const line of content.split('\n')) {
    const m = line.match(ENV_LINE);
    if (m) entries.set(m[1], unquote(m[2]));
  }
  return entries;
}

/**
 * A stable key to measure a worktree's offset against: the lowest-valued numeric
 * *_PORT key in the main checkout's .env, tie-broken by name so it never drifts.
 */
function referencePortKey(entries) {
  const ports = [...entries]
    .filter(([key, value]) => PORT_KEY.test(key) && Number.isFinite(Number(unquote(value))))
    .map(([key, value]) => [key, Number(unquote(value))])
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  return ports[0] ?? null;
}

/** Lowest positive multiple of OFFSET_STEP not already taken by another worktree. */
function allocateOffset(mainRoot, worktreeDir, envFile, reference) {
  const used = new Set([0]); // 0 is the main checkout
  if (reference) {
    const [key, baseValue] = reference;
    for (const wt of listWorktreePaths(mainRoot)) {
      if (wt === mainRoot || wt === worktreeDir) continue;
      const envPath = path.join(wt, envFile);
      if (!fs.existsSync(envPath)) continue;
      const value = parseEnv(fs.readFileSync(envPath, 'utf8')).get(key);
      if (value !== undefined && Number.isFinite(Number(value))) used.add(Number(value) - baseValue);
    }
  }
  let offset = OFFSET_STEP;
  while (used.has(offset)) offset += OFFSET_STEP;
  return offset;
}

function transformLine(line, offset, slug) {
  const m = line.match(ENV_LINE);
  if (!m) return line; // comment / blank / not KEY=VALUE
  const [, key, rawValue] = m;
  const value = unquote(rawValue);

  if (PORT_KEY.test(key) && Number.isFinite(Number(value))) {
    return `${key}=${Number(value) + offset}`;
  }
  if (CONTAINER_KEY.test(key)) {
    return `${key}=${value}-${slug}`;
  }
  const url = value.match(URL_WITH_PORT);
  if (url) {
    return `${key}=${value.replace(URL_WITH_PORT, `${url[1]}:${Number(url[2]) + offset}`)}`;
  }
  return line;
}

function transformEnv(content, offset, slug, composeProject) {
  const lines = content.split('\n').map((l) => transformLine(l, offset, slug));
  const composeLine = `${COMPOSE_PROJECT_KEY}=${composeProject}`;
  const hasCompose = lines.some((l) => l.startsWith(`${COMPOSE_PROJECT_KEY}=`));
  if (hasCompose) {
    return lines.map((l) => (l.startsWith(`${COMPOSE_PROJECT_KEY}=`) ? composeLine : l)).join('\n');
  }
  return `${composeLine}\n${lines.join('\n')}`;
}

/** Every numeric port in the main .env, shifted — for the human-readable summary. */
function resolvedPorts(entries, offset) {
  const ports = {};
  for (const [key, value] of entries) {
    if (PORT_KEY.test(key) && Number.isFinite(Number(value))) ports[key] = Number(value) + offset;
  }
  return ports;
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  const worktree = flags.worktree && path.resolve(flags.worktree);
  if (!worktree) fail('usage: setup-worktree-env.cjs --worktree <dir> [--slug <slug>] [--offset <n>]');
  if (!fs.existsSync(worktree)) fail(`worktree directory does not exist: ${worktree}`);

  const mainRoot = flags.root ? path.resolve(flags.root) : mainCheckout(worktree);
  const slug = flags.slug || path.basename(worktree);
  const config = loadConfig(mainRoot);
  const envFiles = detectEnvFiles(mainRoot, config);

  if (envFiles.length === 0) {
    const empty = { worktree, slug, offset: 0, composeProject: null, ports: {}, written: [] };
    if (flags.json) console.log(JSON.stringify(empty, null, 2));
    else console.log('no .env files found in the main checkout — nothing to isolate');
    return;
  }

  const rootEnv = parseEnv(fs.readFileSync(path.join(mainRoot, envFiles[0]), 'utf8'));
  const reference = referencePortKey(rootEnv);
  const offset = Number.isFinite(flags.offset)
    ? flags.offset
    : allocateOffset(mainRoot, worktree, envFiles[0], reference);
  const composeProject = `${path.basename(mainRoot)}-${slug}`;

  const written = [];
  for (const rel of envFiles) {
    const src = path.join(mainRoot, rel);
    if (!fs.existsSync(src)) continue;
    const dest = path.join(worktree, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, transformEnv(fs.readFileSync(src, 'utf8'), offset, slug, composeProject));
    written.push(rel);
  }

  const result = { worktree, slug, offset, composeProject, ports: resolvedPorts(rootEnv, offset), written };
  if (flags.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  const portLines = Object.entries(result.ports).map(([k, v]) => `  ${k}=${v}`);
  console.log(
    [
      `offset:          +${offset}`,
      `compose project: ${composeProject}`,
      `ports:`,
      ...(portLines.length ? portLines : ['  (no *_PORT keys found)']),
      `env files:       ${written.join(', ') || '(none)'}`,
    ].join('\n'),
  );
}

module.exports = { allocateOffset, transformEnv, transformLine, referencePortKey, resolvedPorts, OFFSET_STEP };

if (require.main === module) main();
