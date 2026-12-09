#!/usr/bin/env node
/**
 * Is menno.vg running main? Reads https://menno.vg/version.json (written by the build) and
 * compares it with the local checkout. Exit 1 when site files changed on main since the live
 * commit and the oldest such change is more than LAG_HOURS old (default 3).
 *
 *   node scripts/deploy-lag.mjs            # needs git history back to the live commit
 */
import { execFileSync } from 'node:child_process';

const SITE = process.env.SITE_URL || 'https://menno.vg';
const LAG_HOURS = Number(process.env.LAG_HOURS || 3);
const SITE_PATHS = ['src', 'public', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts'];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

const res = await fetch(`${SITE}/version.json?t=${Date.now()}`, { cache: 'no-store' });
const head = git('rev-parse', 'HEAD');
if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) {
  // Builds before 9 Dec 2026 had no version.json: treat as unknown rather than failing forever.
  console.log(`No version.json on ${SITE} (HTTP ${res.status}). Deploy a current build to enable the check.`);
  process.exit(0);
}
const live = (await res.json()).sha;
console.log(`live ${live}\nmain ${head}`);
if (live === head) {
  console.log('Live matches main.');
  process.exit(0);
}
try {
  git('cat-file', '-e', `${live}^{commit}`);
} catch {
  console.error(`Live commit ${live} is not in this checkout's history (deepen the fetch or check the deploy).`);
  process.exit(1);
}
const pending = git('log', '--format=%h %ct %s', `${live}..${head}`, '--', ...SITE_PATHS)
  .split('\n')
  .filter(Boolean);
if (pending.length === 0) {
  console.log('Main is ahead only in docs/tooling: nothing to deploy.');
  process.exit(0);
}
const oldest = Math.min(...pending.map((l) => Number(l.split(' ')[1])));
const hours = (Date.now() / 1000 - oldest) / 3600;
console.log(`${pending.length} site commit(s) on main not live; oldest ${hours.toFixed(1)} h old:`);
for (const l of pending) console.log(`  ${l.replace(/ \d+ /, ' ')}`);
if (hours > LAG_HOURS) {
  console.error(`Not deployed for more than ${LAG_HOURS} h. Deploy main via AppInfra (AGENTS.md §1).`);
  process.exit(1);
}
console.log(`Within the ${LAG_HOURS} h grace period.`);
