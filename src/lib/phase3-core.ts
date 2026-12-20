export interface BillRecord { amountCents: number; paidCents: number; }
export interface MonthlyTotals { billedCents: number; collectedCents: number; outstandingCents: number; }
export function calculateMonthlyTotals(bills: BillRecord[]): MonthlyTotals { let billedCents = 0; let collectedCents = 0; for (const bill of bills) { const amount = Math.max(0, Math.round(bill.amountCents)); const paid = Math.min(amount, Math.max(0, Math.round(bill.paidCents))); billedCents += amount; collectedCents += paid; } return { billedCents, collectedCents, outstandingCents: billedCents - collectedCents }; }
export function getRetryDelayMs(attempt: number, maxAttempts = 3): number | null { if (attempt < 1 || attempt >= maxAttempts) return null; return 30_000 * 2 ** (attempt - 1); }
export function isStopCommand(rawMessage: string): boolean { const n = rawMessage.trim().toUpperCase().replace(/[.!]+$/, ""); return n === "STOP" || n === "UNSUBSCRIBE"; }
export interface Recipient { id: string; phone: string; optedOut: boolean; }
export function filterQueueableRecipients(recipients: Recipient[]): Recipient[] { return recipients.filter((r) => !r.optedOut && r.phone.trim().length > 0); }
