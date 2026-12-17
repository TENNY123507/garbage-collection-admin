"use client";

import { useCallback, useEffect, useState } from "react";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AreaOption {
  id: string;
  name: string;
}

interface FinanceBillRow {
  id: string;
  billingMonth: string;
  amountDue: string;
  amountPaid: string;
  balance: number;
  dueDate: string;
  effectiveStatus: "UNPAID" | "PART_PAID" | "PAID" | "OVERDUE";
  customer: {
    name: string;
    whatsappNumber: string;
    area: { name: string };
  };
}

export default function FinanceViewPage() {
  const [bills, setBills] = useState<FinanceBillRow[]>([]);
  const [areas, setAreas] = useState<AreaOption[]>([]);
  const [totals, setTotals] = useState({ billed: 0, paid: 0, outstanding: 0, overdue: 0 });
  const [billingMonth, setBillingMonth] = useState("");
  const [areaId, setAreaId] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFinance = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (billingMonth) params.set("billingMonth", billingMonth);
      if (areaId) params.set("areaId", areaId);
      if (status) params.set("status", status);

      const [finRes, areaRes] = await Promise.all([
        fetch(`/api/finance?${params.toString()}`),
        fetch("/api/areas"),
      ]);
      const finData = await finRes.json();
      const areaData = await areaRes.json();

      if (!finRes.ok) {
        setError(finData.error || APP_STRINGS.common.errorGeneric);
      } else {
        setBills(finData.bills || []);
        setTotals(finData.totals || { billed: 0, paid: 0, outstanding: 0, overdue: 0 });
      }
      if (areaRes.ok) setAreas(areaData.areas || []);
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }, [billingMonth, areaId, status]);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  function exportCsv() {
    const header = "Customer,WhatsApp,Area,Month,AmountDue,AmountPaid,Balance,DueDate,Status";
    const lines = bills.map((b) =>
      [
        `"${b.customer.name}"`,
        b.customer.whatsappNumber,
        `"${b.customer.area.name}"`,
        b.billingMonth,
        Number(b.amountDue).toFixed(2),
        Number(b.amountPaid).toFixed(2),
        b.balance.toFixed(2),
        new Date(b.dueDate).toISOString().slice(0, 10),
        b.effectiveStatus,
      ].join(",")
    );
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecocollect-finance-${billingMonth || "all"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const columns: ColumnDef<FinanceBillRow>[] = [
    { key: "customer", header: "Customer", render: (r) => r.customer.name },
    { key: "area", header: "Area", render: (r) => r.customer.area.name },
    { key: "month", header: "Month", render: (r) => r.billingMonth },
    { key: "due", header: "Billed", render: (r) => `ZMW ${Number(r.amountDue).toFixed(2)}` },
    { key: "paid", header: "Paid", render: (r) => `ZMW ${Number(r.amountPaid).toFixed(2)}` },
    { key: "bal", header: "Balance", render: (r) => `ZMW ${r.balance.toFixed(2)}` },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const tone =
          r.effectiveStatus === "PAID"
            ? "paid"
            : r.effectiveStatus === "PART_PAID"
            ? "partPaid"
            : r.effectiveStatus === "OVERDUE"
            ? "overdue"
            : "unpaid";
        return <StatusBadge label={r.effectiveStatus} tone={tone} />;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            {APP_STRINGS.pages.finance.title}
          </h1>
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            {APP_STRINGS.pages.finance.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="px-4 py-2 text-sm font-semibold"
          style={{
            backgroundColor: THEME_TOKENS.colors.primary,
            color: THEME_TOKENS.colors.surface,
            borderRadius: THEME_TOKENS.radius.control,
          }}
        >
          {APP_STRINGS.pages.finance.export}
        </button>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      <div
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        {[
          { label: APP_STRINGS.pages.finance.billed, val: totals.billed, color: THEME_TOKENS.colors.textPrimary },
          { label: APP_STRINGS.pages.finance.collected, val: totals.paid, color: THEME_TOKENS.colors.status.paid },
          { label: APP_STRINGS.pages.finance.outstanding, val: totals.outstanding, color: THEME_TOKENS.colors.accent },
          { label: APP_STRINGS.pages.finance.overdue, val: totals.overdue, color: THEME_TOKENS.colors.status.overdue },
        ].map((card) => (
          <div
            key={card.label}
            className="p-5"
            style={{
              borderRight: `1px solid ${THEME_TOKENS.colors.border}`,
            }}
          >
            <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
              {card.label}
            </p>
            <p className="text-xl font-bold mt-1" style={{ color: card.color }}>
              ZMW {card.val.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <input
          type="month"
          value={billingMonth}
          onChange={(e) => setBillingMonth(e.target.value)}
          className="border px-3 py-2 text-sm"
          style={{
            backgroundColor: THEME_TOKENS.colors.surface,
            borderColor: THEME_TOKENS.colors.borderStrong,
            borderRadius: THEME_TOKENS.radius.control,
          }}
        />

        <select
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
          className="border px-3 py-2 text-sm"
          style={{
            backgroundColor: THEME_TOKENS.colors.surface,
            borderColor: THEME_TOKENS.colors.border,
          }}
        >
          <option value="">{APP_STRINGS.pages.finance.allAreas}</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border px-3 py-2 text-sm"
          style={{
            backgroundColor: THEME_TOKENS.colors.surface,
            borderColor: THEME_TOKENS.colors.borderStrong,
            borderRadius: THEME_TOKENS.radius.control,
          }}
        >
          <option value="">{APP_STRINGS.pages.finance.allStatuses}</option>
          <option value="PAID">{APP_STRINGS.pages.finance.paid}</option>
          <option value="PART_PAID">{APP_STRINGS.pages.finance.partPaid}</option>
          <option value="UNPAID">{APP_STRINGS.pages.finance.unpaid}</option>
          <option value="OVERDUE">{APP_STRINGS.pages.finance.overdueStatus}</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <DataTable
          columns={columns}
          rows={bills}
          emptyMessage={APP_STRINGS.pages.finance.empty}
          getRowKey={(r) => r.id}
        />
      )}
    </div>
  );
}
