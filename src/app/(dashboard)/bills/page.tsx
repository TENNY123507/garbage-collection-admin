"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { FormField } from "@/components/ui/FormField";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface BillRow {
  id: string;
  billingMonth: string;
  amountDue: string;
  amountPaid: string;
  dueDate: string;
  status: "UNPAID" | "PART_PAID" | "PAID" | "OVERDUE";
  customer: {
    id: string;
    name: string;
    area: { name: string };
  };
}

export default function BillsPage() {
  const [bills, setBills] = useState<BillRow[]>([]);
  const [billingMonth, setBillingMonth] = useState("2026-12");
  const [dueDate, setDueDate] = useState("2026-12-25");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBills = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/bills?billingMonth=${encodeURIComponent(billingMonth)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setBills(data.bills || []);
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }, [billingMonth]);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  async function handleRunBills(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRunning(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/bills/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billingMonth, dueDate }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess(
          `Bill run complete: ${data.createdCount} bill(s) created, ${data.skippedCount} already billed skipped.`
        );
        await loadBills();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setRunning(false);
    }
  }

  async function handleNotifyBillsReady() {
    setNotifying(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/messages/bills-ready", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billingMonth }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess(
          `Bills-ready WhatsApp notices processed: ${data.sentCount} sent, ${data.failedCount} failed.`
        );
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setNotifying(false);
    }
  }

  const columns: ColumnDef<BillRow>[] = [
    {
      key: "customer",
      header: "Customer",
      render: (r) => (
        <Link
          href={`/customers/${r.customer.id}/statement`}
          className="font-medium underline"
          style={{ color: THEME_TOKENS.colors.primary }}
        >
          {r.customer.name}
        </Link>
      ),
    },
    { key: "area", header: "Area", render: (r) => r.customer.area.name },
    { key: "due", header: "Amount Due", render: (r) => `ZMW ${Number(r.amountDue).toFixed(2)}` },
    { key: "paid", header: "Amount Paid", render: (r) => `ZMW ${Number(r.amountPaid).toFixed(2)}` },
    {
      key: "balance",
      header: "Balance",
      render: (r) => `ZMW ${(Number(r.amountDue) - Number(r.amountPaid)).toFixed(2)}`,
    },
    {
      key: "dueDate",
      header: "Due Date",
      render: (r) => new Date(r.dueDate).toLocaleDateString(),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const tone =
          r.status === "PAID"
            ? "paid"
            : r.status === "PART_PAID"
            ? "partPaid"
            : r.status === "OVERDUE"
            ? "overdue"
            : "unpaid";
        return <StatusBadge label={r.status} tone={tone} />;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            {APP_STRINGS.nav.bills}
          </h1>
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            Generate monthly bills for all active customers and notify via WhatsApp
          </p>
        </div>

        <button
          type="button"
          disabled={notifying || bills.length === 0}
          onClick={handleNotifyBillsReady}
          className="border px-4 py-2 text-sm font-semibold"
          style={{
            borderColor: THEME_TOKENS.colors.primary,
            color: THEME_TOKENS.colors.primary,
            backgroundColor: THEME_TOKENS.colors.surface,
          }}
        >
          {notifying ? "Sending Notices..." : "Send Bills Ready WhatsApp"}
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      <form
        onSubmit={handleRunBills}
        className="p-5 border grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <FormField label="Billing Month (YYYY-MM)">
          <input
            type="month"
            required
            value={billingMonth}
            onChange={(e) => setBillingMonth(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <FormField label="Payment Due Date">
          <input
            type="date"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <button
          type="submit"
          disabled={running}
          className="px-5 py-2.5 text-sm font-semibold"
          style={{
            backgroundColor: THEME_TOKENS.colors.primary,
            color: THEME_TOKENS.colors.surface,
            borderRadius: THEME_TOKENS.radius.control,
          }}
        >
          {running ? "Running Bills..." : "Run Monthly Bills"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <DataTable
          columns={columns}
          rows={bills}
          emptyMessage="No bills generated for this month yet."
          getRowKey={(r) => r.id}
        />
      )}
    </div>
  );
}
