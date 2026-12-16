"use client";

import { useCallback, useEffect, useState } from "react";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { FormField } from "@/components/ui/FormField";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface OpenBill {
  id: string;
  billingMonth: string;
  amountDue: string;
  amountPaid: string;
  status: string;
  customer: { name: string };
}

interface PaymentRow {
  id: string;
  amount: string;
  method: "CASH" | "MOBILE_MONEY" | "BANK";
  reference: string | null;
  paidAt: string;
  bill: {
    billingMonth: string;
    status: "UNPAID" | "PART_PAID" | "PAID" | "OVERDUE";
    customer: { name: string; area: { name: string } };
  };
  recordedBy: { name: string };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [openBills, setOpenBills] = useState<OpenBill[]>([]);
  const [billId, setBillId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"CASH" | "MOBILE_MONEY" | "BANK">("CASH");
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [payRes, billRes] = await Promise.all([
        fetch("/api/payments"),
        fetch("/api/bills"),
      ]);
      const payData = await payRes.json();
      const billData = await billRes.json();

      if (payRes.ok) {
        setPayments(payData.payments || []);
      }
      if (billRes.ok && Array.isArray(billData.bills)) {
        const unpaid = billData.bills.filter((b: OpenBill) => b.status !== "PAID");
        setOpenBills(unpaid);
        if (!billId && unpaid.length > 0) {
          setBillId(unpaid[0].id);
          const bal = Number(unpaid[0].amountDue) - Number(unpaid[0].amountPaid);
          setAmount(bal.toFixed(2));
        }
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }, [billId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleBillSelect(selectedId: string) {
    setBillId(selectedId);
    const found = openBills.find((b) => b.id === selectedId);
    if (found) {
      const bal = Number(found.amountDue) - Number(found.amountPaid);
      setAmount(bal.toFixed(2));
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          billId,
          amount: Number(amount),
          method,
          reference,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess(`Payment recorded! Bill status is now ${data.newStatus}.`);
        setReference("");
        setBillId("");
        await loadData();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSaving(false);
    }
  }

  const columns: ColumnDef<PaymentRow>[] = [
    { key: "customer", header: "Customer", render: (r) => r.bill.customer.name },
    { key: "area", header: "Area", render: (r) => r.bill.customer.area.name },
    { key: "month", header: "Month", render: (r) => r.bill.billingMonth },
    { key: "amount", header: "Amount Paid", render: (r) => `ZMW ${Number(r.amount).toFixed(2)}` },
    { key: "method", header: "Method", render: (r) => r.method.replace("_", " ") },
    {
      key: "status",
      header: "Bill Status",
      render: (r) => (
        <StatusBadge
          label={r.bill.status}
          tone={r.bill.status === "PAID" ? "paid" : "partPaid"}
        />
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (r) => new Date(r.paidAt).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
          {APP_STRINGS.nav.payments}
        </h1>
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          Record cash, mobile money, or bank payments against customer bills
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      <form
        onSubmit={handleSubmit}
        className="p-5 border grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <FormField label="Select Unpaid / Part-Paid Bill">
          <select
            required
            value={billId}
            onChange={(e) => handleBillSelect(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          >
            {openBills.length === 0 && <option value="">No open bills</option>}
            {openBills.map((b) => {
              const bal = Number(b.amountDue) - Number(b.amountPaid);
              return (
                <option key={b.id} value={b.id}>
                  {b.customer.name} ({b.billingMonth}) — Bal: ZMW {bal.toFixed(2)}
                </option>
              );
            })}
          </select>
        </FormField>

        <FormField label="Amount Received (ZMW)">
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <FormField label="Payment Method">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as "CASH" | "MOBILE_MONEY" | "BANK")}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          >
            <option value="CASH">Cash</option>
            <option value="MOBILE_MONEY">Mobile Money</option>
            <option value="BANK">Bank Transfer</option>
          </select>
        </FormField>

        <FormField label="Receipt / Reference (Optional)">
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. TXN-88412"
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <div className="md:col-span-4">
          <button
            type="submit"
            disabled={saving || openBills.length === 0}
            className="px-5 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: THEME_TOKENS.colors.primary,
              color: THEME_TOKENS.colors.surface,
              borderRadius: THEME_TOKENS.radius.control,
            }}
          >
            {saving ? "Recording..." : "Record Payment"}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <DataTable
          columns={columns}
          rows={payments}
          emptyMessage="No payments recorded yet."
          getRowKey={(r) => r.id}
        />
      )}
    </div>
  );
}
