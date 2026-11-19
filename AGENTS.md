# ServiceSyndicat

Bilingual resident-facing portal for Québec condominiums; `README.md` describes ManagerSyndicat as the manager-facing counterpart. Read it and local instructions before editing. Do not assume which of the two ManagerSyndicat checkouts is authoritative.

- React application: `src/`; routes and pages: `src/router/`, `src/pages/`; services: `src/services/`; tests include `src/security/` and `src/test/`.
- `package.json` provides `pnpm test:run`, `pnpm typecheck`, `pnpm build`, and security checks. Choose checks proportionate to the change and report results. Database and integration checks may require configured services.
- Preserve unrelated work in this checkout. Protect resident data and follow existing authorization and database policies; do not apply remote migrations or make live changes without the applicable authorization.

`~/Service` is a separate Service App repository. Its inspected Git root differs from this repository; code may still have been copied between them. Both have additional worktrees, so check `git worktree list` and current status before choosing or integrating work.

The page title is `Gestion Syndicat`; the catalog recognizes that name for this resident-facing portal.
