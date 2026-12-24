# Backups & Security Checklist (T4)

## Backup Schedule
- Automated daily database snapshot (minimum 7-day retention).
- Manual SQL export before each monthly bill run, stored outside Git.
- Monthly restore check into a staging database.

## Security Checks
- [x] Passwords handled by auth provider; zero plaintext passwords stored or logged.
- [x] Role checks enforced on API routes (`admin`, `finance`, `operations`).
- [x] Secrets kept in environment variables only; only `.env.example` is committed.
- [x] Customer personal data gated to authenticated staff; opt-out (`STOP`) respected before every send.
