# Screenshot tooling for pull requests

Used to attach screenshots to PR descriptions. Images live in `<PR number>/` folders on this branch and are linked with
`https://raw.githubusercontent.com/AtulFalle/ng-elemental/pr-screenshots/<PR>/<file>.png`.

1. Production-build the docs app on the PR branch (`npx nx run ng-elemental:build:production`). The build can keep running
   after "Application bundle generation complete" is printed: wait for that line, then stop the process.
2. Serve it with SPA fallback: `python3 _tools/serve.py dist/ng-elemental/browser 4321 &`
3. Copy `_tools/shoot.mjs` into the repo's `.git/` folder (so `playwright` resolves from the repo's node_modules) and run
   `node .git/shoot.mjs http://127.0.0.1:4321 <outDir> /docs/components/<name> [more paths]`.
   It writes `<slug>-desktop-light.png`, `<slug>-desktop-dark.png`, `<slug>-mobile-light.png`, plus one crop per
   `app-docs-example`, which `python3 _tools/stitch.py <outDir>` merges into `<slug>-light-examples.png` / `<slug>-dark-examples.png`.
4. For overlays (menus, hover cards, dialogs, popovers), write a few Playwright steps that open them and take a viewport screenshot.
5. Commit the PNGs under `<PR number>/` on this branch and push. Run `git pull --rebase` and retry if the push is rejected.
