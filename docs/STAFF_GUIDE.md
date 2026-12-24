# EcoCollect Staff User Guide

## Daily Tasks by Role
- **Admin:** Manage areas (`/areas`), customers (`/customers`, `/customers/import`), rates (`/rates`), staff access, and the activity log (`/audit`).
- **Finance:** Run monthly bills (`/bills`), record cash, mobile money, or bank payments (`/payments`), print customer statements (`/customers/[id]/statement`), and filter/export balances (`/finance`).
- **Operations:** Check area collection days (`/areas`) and send or schedule collection notices (`/messages`).

## Standard Monthly Workflow
1. Add new customers on `/customers` or upload a spreadsheet on `/customers/import` (fix any row flagged for an invalid phone number).
2. Open `/bills` and run the monthly bill run for active customers.
3. Click **Bills ready** to notify billed customers on WhatsApp (customers who replied `STOP` are skipped automatically).
4. Record each full or partial payment on `/payments` so the bill updates to `part paid` or `paid`.
5. Check `/finance` for unpaid, overdue, and 5-day due accounts, and review `/audit` for who created bills, recorded payments, or sent messages.
