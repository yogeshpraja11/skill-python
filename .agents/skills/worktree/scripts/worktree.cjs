#!/usr/bin/env node
/**
 * worktree — isolated git worktrees for parallel feature work.
 *
 * Project-agnostic. Everything it needs is either detected from the repo or
 * supplied by flags / an optional config file:
 *
 *   - base branch       : --base, config.baseBranch, origin/HEAD, else current branch
 *   - worktree location : config.worktreeRoot, else sibling `<repo>-worktrees/`
 *   - env isolation     : delegated to setup-worktree-env.cjs (ports, containers, compose project)
 *   - dependency install: detected from the lockfile (pnpm/npm/yarn/bun/uv/…), skippable
 *
 * Optional config, searched from the repo root in this order — first hit wins:
 *   .agents/worktree.config.json
 *   .claude/worktree.config.json
 *   worktree.config.json
 *
 *   {
 *     "baseBranch": "develop",
 *     "worktreeRoot": "../my-worktrees",
 *     "branchPrefixScope": "web",          // -> feat/web-<slug>
 *     "envFiles": [".env", "apps/api/.env"],
 *     "install": true,
 *     "installCommand": "pnpm install"
 *   }
 *
 * Usage:
 *   node worktree.cjs create <slug> [--prefix feat|fix|refactor|docs|test|chore|perf]
 *                                   [--scope <name>] [--base <branch>]
 *                                   [--no-install] [--no-env] [--dry-run] [--json]
 *   node worktree.cjs list   [--json]
 *   node worktree.cjs remove <name-or-path> [--force] [--json]
 *   node worktree.cjs info   [--json]
 */

'use strict';

const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const PREFIXES = ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'perf'];
const CONFIG_CANDIDATES = [
  '.agents/worktree.config.json',
  '.claude/worktree.config.json',
  'worktree.config.json',
];
const SETUP_ENV_SCRIPT = path.join(__dirname, 'setup-worktree-env.cjs');

/** lockfile -> install command, most specific first */
const INSTALL_BY_LOCKFILE = [
  ['pnpm-lock.yaml', 'pnpm install'],
  ['bun.lockb', 'bun install'],
  ['yarn.lock', 'yarn install'],
  ['package-lock.json', 'npm install'],
  ['uv.lock', 'uv sync'],
  ['poetry.lock', 'poetry install'],
  ['Gemfile.lock', 'bundle install'],
  ['go.sum', 'go mod download'],
  ['Cargo.lock', 'cargo fetch'],
];

function git(args, opts = {}) {
  const out = execFileSync('git', args, { encoding: 'utf8', ...opts });
  return out === null ? '' : out.trim(); // null when stdio is inherited
}

function gitQuiet(args, opts = {}) {
  try {
    return git(args, { stdio: ['ignore', 'pipe', 'ignore'], ...opts });
  } catch {
    return null;
  }
}

function fail(msg) {
  console.error(`error: ${msg}`);
  process.exit(1);
}

function gitRoot() {
  const root = gitQuiet(['rev-parse', '--show-toplevel']);
  if (!root) fail('not inside a git repository');
  return root;
}

function loadConfig(root) {
  for (const rel of CONFIG_CANDIDATES) {
    const p = path.join(root, rel);
    if (!fs.existsSync(p)) continue;
    try {
      return { ...JSON.parse(fs.readFileSync(p, 'utf8')), _path: rel };
    } catch (e) {
      fail(`could not parse ${rel}: ${e.message}`);
    }
  }
  return {};
}

/** origin's default branch, else a conventional one, else the current branch. */
function detectBaseBranch(root) {
  const originHead = gitQuiet(['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], { cwd: root });
  if (originHead) return originHead.replace(/^origin\//, '');
  for (const candidate of ['main', 'master', 'develop']) {
    if (gitQuiet(['rev-parse', '--verify', '--quiet', `refs/heads/${candidate}`], { cwd: root })) return candidate;
  }
  return gitQuiet(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: root }) ?? 'HEAD';
}

function detectInstallCommand(root) {
  for (const [lockfile, cmd] of INSTALL_BY_LOCKFILE) {
    if (fs.existsSync(path.join(root, lockfile))) return cmd;
  }
  return null;
}

function worktreeRoot(root, config) {
  if (config.worktreeRoot) return path.resolve(root, config.worktreeRoot);
  return path.join(path.dirname(root), `${path.basename(root)}-worktrees`);
}

function parseFlags(argv) {
  const flags = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--prefix') flags.prefix = argv[++i];
    else if (a === '--scope') flags.scope = argv[++i];
    else if (a === '--base') flags.base = argv[++i];
    else if (a === '--no-install') flags.noInstall = true;
    else if (a === '--no-env') flags.noEnv = true;
    else if (a === '--dry-run') flags.dryRun = true;
    else if (a === '--force') flags.force = true;
    else if (a === '--json') flags.json = true;
    else if (a.startsWith('--')) fail(`unknown flag: ${a}`);
    else flags._.push(a);
  }
  return flags;
}

function output(flags, json, human) {
  if (flags.json) console.log(JSON.stringify(json, null, 2));
  else console.log(human);
}

function listWorktrees(root) {
  const raw = git(['worktree', 'list', '--porcelain'], { cwd: root });
  const entries = [];
  let cur = null;
  for (const line of raw.split('\n')) {
    if (line.startsWith('worktree ')) {
      cur = { path: line.slice(9), branch: null };
      entries.push(cur);
    } else if (cur && line.startsWith('branch ')) {
      cur.branch = line.slice(7).replace('refs/heads/', '');
    }
  }
  return entries;
}

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

/** Root .env plus every `<workspace>/<pkg>/.env` that exists — no hardcoded app names. */
function detectEnvFiles(root, config) {
  if (Array.isArray(config.envFiles)) {
    return config.envFiles.filter((f) => fs.existsSync(path.join(root, f)));
  }

  const found = [];
  if (fs.existsSync(path.join(root, '.env'))) found.push('.env');

  for (const parent of ['apps', 'packages', 'services']) {
    const dir = path.join(root, parent);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const rel = path.join(parent, entry.name, '.env');
      if (fs.existsSync(path.join(root, rel))) found.push(rel);
    }
  }
  return found;
}

function cmdInfo(flags) {
  const root = gitRoot();
  const config = loadConfig(root);
  const info = {
    gitRoot: root,
    config: config._path ?? '(none — using detected defaults)',
    baseBranch: config.baseBranch ?? detectBaseBranch(root),
    worktreeRoot: worktreeRoot(root, config),
    installCommand: config.installCommand ?? detectInstallCommand(root) ?? '(none detected)',
    envFiles: detectEnvFiles(root, config),
    worktrees: listWorktrees(root),
  };
  output(
    flags,
    info,
    [
      `git root:       ${info.gitRoot}`,
      `config:         ${info.config}`,
      `base branch:    ${info.baseBranch}`,
      `worktree root:  ${info.worktreeRoot}`,
      `install:        ${info.installCommand}`,
      `env files:      ${info.envFiles.join(', ') || '(none)'}`,
      `worktrees:      ${info.worktrees.length}`,
    ].join('\n'),
  );
}

function cmdList(flags) {
  const root = gitRoot();
  const entries = listWorktrees(root);
  output(
    flags,
    { worktrees: entries },
    entries.map((e) => `${e.path}  [${e.branch ?? 'detached'}]`).join('\n'),
  );
}

function cmdCreate(flags) {
  const root = gitRoot();
  const config = loadConfig(root);
  const rawSlug = flags._[0];
  if (!rawSlug) fail('usage: create <slug> [--prefix feat] [--scope <name>] [--base <branch>] [--no-install]');

  const prefix = flags.prefix ?? 'feat';
  if (!PREFIXES.includes(prefix)) fail(`--prefix must be one of: ${PREFIXES.join(', ')}`);

  const slug = slugify(rawSlug);
  if (!slug) fail(`could not derive a slug from "${rawSlug}"`);

  const scope = flags.scope ?? config.branchPrefixScope ?? null;
  const name = scope ? `${slugify(scope)}-${slug}` : slug;
  const base = flags.base ?? config.baseBranch ?? detectBaseBranch(root);
  const branch = `${prefix}/${name}`;
  const dir = path.join(worktreeRoot(root, config), `${prefix}-${name}`);
  const installCommand = flags.noInstall
    ? null
    : (config.installCommand ?? (config.install === false ? null : detectInstallCommand(root)));

  if (fs.existsSync(dir)) fail(`worktree directory already exists: ${dir}`);
  if (gitQuiet(['rev-parse', '--verify', '--quiet', `refs/heads/${branch}`], { cwd: root })) {
    fail(`branch "${branch}" already exists — pick a different slug, or remove the branch first`);
  }
  if (!gitQuiet(['rev-parse', '--verify', '--quiet', base], { cwd: root })) {
    fail(`base branch "${base}" does not exist`);
  }

  const plan = { branch, base, worktreePath: dir, installCommand, setupEnv: !flags.noEnv };
  if (flags.dryRun) {
    output(flags, { dryRun: true, ...plan }, `[dry-run] git worktree add -b ${branch} ${dir} ${base}`);
    return;
  }

  fs.mkdirSync(worktreeRoot(root, config), { recursive: true });
  git(['worktree', 'add', '-b', branch, dir, base], { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] });

  let env = null;
  if (!flags.noEnv) {
    const res = spawnSync(
      'node',
      [SETUP_ENV_SCRIPT, '--worktree', dir, '--slug', name, '--root', root, '--json'],
      { encoding: 'utf8' },
    );
    if (res.status !== 0) {
      console.error(res.stderr || '');
      console.error('warning: env setup failed — run setup-worktree-env.cjs manually in the worktree');
    } else {
      try {
        env = JSON.parse(res.stdout);
      } catch {
        console.error('warning: could not parse env setup output');
      }
    }
  }

  let installed = false;
  if (installCommand) {
    const [bin, ...args] = installCommand.split(' ');
    const res = spawnSync(bin, args, { cwd: dir, stdio: 'inherit' });
    if (res.status !== 0) console.error(`warning: \`${installCommand}\` failed — run it manually in the worktree`);
    else installed = true;
  }

  const portSummary = env
    ? Object.entries(env.ports)
        .map(([k, v]) => `${k} ${v}`)
        .join(' / ') || 'no ports rewritten'
    : '';
  const envSummary = env ? `offset +${env.offset} · ${env.composeProject} · ${portSummary}` : 'skipped/failed';
  const installSummary = installed ? `${installCommand} done` : installCommand ? 'failed' : 'skipped';

  output(
    flags,
    { ...plan, env, installed },
    [
      `worktree:  ${dir}`,
      `branch:    ${branch} (from ${base})`,
      `env:       ${envSummary}`,
      `install:   ${installSummary}`,
    ].join('\n'),
  );
}

function cmdRemove(flags) {
  const root = gitRoot();
  const target = flags._[0];
  if (!target) fail('usage: remove <name-or-path> [--force]');

  const entries = listWorktrees(root).filter((e) => e.path !== root);
  const match = entries.find((e) => e.path === target || path.basename(e.path) === target);
  if (!match) fail(`no worktree matches "${target}" — try: node worktree.cjs list`);

  const args = ['worktree', 'remove', match.path];
  if (flags.force) args.push('--force');
  git(args, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] });
  output(flags, { removed: match.path, branch: match.branch }, `removed ${match.path} (branch ${match.branch} kept)`);
}

const COMMANDS = {
  create: cmdCreate,
  list: cmdList,
  remove: cmdRemove,
  info: cmdInfo,
};

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const handler = COMMANDS[cmd];
  if (!handler) fail(`usage: worktree.cjs <create|list|remove|info> — unknown command "${cmd ?? ''}"`);
  handler(parseFlags(rest));
}

module.exports = { detectBaseBranch, detectEnvFiles, detectInstallCommand, loadConfig, slugify, PREFIXES };

if (require.main === module) main();
