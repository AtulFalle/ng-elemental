#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:?version required}"
DATE="${2:-$(date -u +%Y-%m-%d)}"

node -e "
const fs = require('node:fs');
for (const path of ['packages/cli/package.json', 'packages/mcp/package.json']) {
  const pkg = JSON.parse(fs.readFileSync(path, 'utf8'));
  pkg.version = process.argv[1];
  if (pkg.dependencies && pkg.dependencies['@ng-elemental/cli']) {
    pkg.dependencies['@ng-elemental/cli'] = process.argv[1];
  }
  fs.writeFileSync(path, JSON.stringify(pkg, null, 2) + '\n');
}
const serverPath = 'packages/mcp/server.json';
const server = JSON.parse(fs.readFileSync(serverPath, 'utf8'));
server.version = process.argv[1];
for (const entry of server.packages ?? []) {
  entry.version = process.argv[1];
}
fs.writeFileSync(serverPath, JSON.stringify(server, null, 2) + '\n');
" "$VERSION"

node .github/scripts/finalize-changelog.mjs "$VERSION" "$DATE"
