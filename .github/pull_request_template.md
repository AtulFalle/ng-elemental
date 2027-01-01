## Summary

<!-- What changed and why? -->

## Type of change

Label the PR with one `type:*` label when ready for review:

- [ ] `type:bug` — Bug fix
- [ ] `type:feature` — New component or feature
- [ ] `type:docs` — Documentation only
- [ ] `type:chore` — Refactor or tooling
- [ ] `type:breaking` — Breaking change for consumers

Path-based `area:*` labels are applied automatically.

## Test plan

<!-- How did you verify this works? -->

- [ ] `npx nx run-many -t lint stylelint build test`

## Checklist

- [ ] The PR title is a conventional commit (`feat(scope): …`, `fix(scope): …`): the changelog is built from it. No `CHANGELOG.md` edit or version bump
- [ ] Component API changes are reflected in `README.md` when applicable
- [ ] I have read the [Contributing Guide](../CONTRIBUTING.md)
