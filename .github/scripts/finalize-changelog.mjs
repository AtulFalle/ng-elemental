#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const [version, date = new Date().toISOString().slice(0, 10)] = process.argv.slice(2);

if (!version || !/^\d+\.\d+\.\d+/.test(version)) {
  console.error('Usage: finalize-changelog.mjs <version> [date]');
  process.exit(1);
}

const changelogPath = 'CHANGELOG.md';
const content = readFileSync(changelogPath, 'utf8');
const repo = 'AtulFalle/ng-elemental';

const unreleasedMatch = content.match(
  /^## \[Unreleased\]\s*\n([\s\S]*?)(?=^## \[)/m
);

if (!unreleasedMatch) {
  console.error('Could not find ## [Unreleased] section in CHANGELOG.md');
  process.exit(1);
}

// Entries written by hand under [Unreleased] are used as they are. When there
// are none, the section is built from the conventional commit subjects on
// master since the previous release tag.
const unreleasedBody = unreleasedMatch[1].trim() || changelogFromCommits(version);

const releaseSection = `## [${version}] - ${date}\n\n${unreleasedBody}\n\n`;
let updated = content.replace(
  /^## \[Unreleased\]\s*\n[\s\S]*?(?=^## \[)/m,
  `## [Unreleased]\n\n${releaseSection}`
);

updated = updated.replace(
  /\[Unreleased\]:[^\n]*/,
  `[Unreleased]: https://github.com/${repo}/compare/v${version}...HEAD`
);

if (!updated.includes(`[${version}]:`)) {
  updated = updated.replace(
    /(\n\[[0-9]+\.[0-9]+\.[0-9]+\]:)/,
    `\n[${version}]: https://github.com/${repo}/releases/tag/v${version}$1`
  );
}

writeFileSync(changelogPath, updated);
console.log(`Finalized CHANGELOG.md for ${version}`);

/** The newest `vX.Y.Z` tag that is older than `version` and in the history of HEAD, or null. */
function previousTag(version) {
  const tags = git(['tag', '--list', 'v*', '--sort=-v:refname']).split('\n').filter(Boolean);
  for (const tag of tags) {
    if (tag === `v${version}`) {
      continue;
    }
    try {
      execFileSync('git', ['merge-base', '--is-ancestor', tag, 'HEAD'], { stdio: 'ignore' });
      return tag;
    } catch {
      // Not in this history (for example a tag on another branch).
    }
  }
  return null;
}

/**
 * Added / Changed / Fixed from commit subjects such as
 * `feat(charts): labelButtons … (#692)`. Only user-facing types are listed:
 * feat, fix, perf and anything marked breaking with `!`. docs, test, ci,
 * build, chore, refactor and style are left out, and so are release commits.
 */
function changelogFromCommits(version) {
  const from = previousTag(version);
  const range = from ? `${from}..HEAD` : 'HEAD';
  const subjects = git(['log', range, '--no-merges', '--format=%s']).split('\n').filter(Boolean);
  const groups = { Added: [], Changed: [], Fixed: [] };
  const pattern = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;
  for (const subject of subjects.reverse()) {
    const match = pattern.exec(subject);
    if (!match) {
      continue;
    }
    const [, type, scope, breaking, text] = match;
    const line = `- ${scope ? `${scope}: ` : ''}${text}`;
    if (breaking) {
      groups.Changed.push(`${line} (breaking)`);
    } else if (type === 'feat') {
      groups.Added.push(line);
    } else if (type === 'fix') {
      groups.Fixed.push(line);
    } else if (type === 'perf') {
      groups.Changed.push(line);
    }
  }
  const body = Object.entries(groups)
    .filter(([, lines]) => lines.length > 0)
    .map(([heading, lines]) => `### ${heading}\n\n${lines.join('\n')}`)
    .join('\n\n');
  if (!body) {
    console.error(`No feat, fix or perf commits since ${from ?? 'the first commit'}. Nothing to release.`);
    process.exit(1);
  }
  console.log(`Built the ${version} section from ${subjects.length} commits since ${from ?? 'the first commit'}.`);
  return body;
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}
