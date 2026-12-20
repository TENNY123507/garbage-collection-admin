# EcoCollect (`garbage-collection-admin`) Handover

## 1. Local Setup
1. Copy `.env.example` to `.env` and fill in database and messaging keys.
2. Run `npm ci`.
3. Run `npx prisma generate && npx prisma migrate deploy`.
4. Start the app with `npm run dev`.

## 2. Verification Commands
- Unit tests: `node --test tests/phase3-core.test.ts`
- Production build: `npm run build`
- Database studio: `npx prisma studio`

## 3. Environment Variables
Keep all variable names in sync with `.env.example`:
- `DATABASE_URL`: PostgreSQL connection string used by Prisma at runtime.
- `DIRECT_URL`: Direct non-pooled connection string for `prisma migrate deploy` (if using a pooler).
- Messaging provider token, webhook verify secret, and cron secret as listed in `.env.example`.

## 4. Operations & Messaging Guardrails
- Queue retries (`W3`) use exponential backoff before marking a delivery failed.
- Inbound `STOP` / `UNSUBSCRIBE` replies (`W10`) set the customer opt-out flag; recipients with `optedOut = true` are skipped before queueing.
- Review recorded mutations at `/audit`.

## 5. Vercel Deployment & Rollback
1. Merge to `main` only after the `CI` workflow passes (`node --test` and `npm run build`).
2. Apply pending migrations (`npx prisma migrate deploy`) against production before testing new routes.
3. To roll back, open Vercel -> Deployments, select the last healthy production deployment, and choose **Promote to Production**.
