# End-to-End Test Script (T2)

1. Sign in as `admin` on `/login` and confirm unauthorized roles cannot open restricted views.
2. Open `/customers/import`, upload a CSV batch into one pilot area, and confirm invalid phone numbers are flagged.
3. Open `/bills`, run the monthly bill run for active customers, and verify totals match `/rates`.
4. Trigger "Bills ready" on the bill run and confirm messages go through `/api/...` (skipping opted-out `STOP` customers).
5. Record a partial payment on `/payments` (cash, mobile money, or bank) and confirm status becomes `part paid` with exact remaining balance.
6. Record the remaining balance and confirm status becomes `paid`.
7. Open `/finance` to filter by area and month, check the 5-day due list, print a statement at `/customers/[id]/statement`, and inspect `/audit`.
