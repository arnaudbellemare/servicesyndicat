# Production runbook (short)

## On-call / ownership

- Document **who** receives Supabase / hosting / payment alerts.  
- **Backups:** Supabase project → enable PITR or scheduled backups; test a restore yearly.  
- **Secrets:** rotate on staff offboarding or suspected leak; never in git or client env.

## Deploy pipeline

1. Staging project mirrors prod schema (`supabase db push`).  
2. `pnpm run validate-env` (or `npm run validate-env`) green with staging `.env`.  
3. `pnpm run health-check` green against staging.  
4. Same checks for production env before/after deploy.  
5. Smoke: login, password reset, one fee/request flow, document upload, invite link, cross-portal link from manager app.

## Rollback

- Revert app deploy to previous artifact.  
- DB: avoid destructive migrations on prod without backup; use forward fixes when possible.

## Incident

1. Disable compromised keys in Supabase.  
2. Rotate `anon` / Edge secrets / DB password as needed.  
3. Review Supabase Auth logs and API logs for abuse.  
4. Notify affected syndicates if PII exposure suspected (legal/process).
