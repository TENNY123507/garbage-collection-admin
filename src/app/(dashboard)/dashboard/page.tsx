"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface DueBillRow {
  id: string;
  billingMonth: string;
  amountDue: string;
  amountPaid: string;
  dueDate: string;
  status: "UNPAID" | "PART_PAID";
  customer: {
    id: string;
    name: string;
    whatsappNumber: string;
    area: { name: string };
  };
}

export default function DashboardPage() {
  const [billingMonth, setBillingMonth] = useState("");
  const [kpis, setKpis] = useState({
    activeCustomers: 0,
    amountBilled: 0,
    amountCollected: 0,
    amountOutstanding: 0,
  });
  const [dueSoon, setDueSoon] = useState<DueBillRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch("/api/dashboard");
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || APP_STRINGS.common.errorGeneric);
        } else {
          setBillingMonth(data.billingMonth || "");
          setKpis(data.kpis);
          setDueSoon(data.dueSoon || []);
        }
      } catch {
        setError(APP_STRINGS.common.errorGeneric);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const columns: ColumnDef<DueBillRow>[] = [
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
    { key: "phone", header: "WhatsApp", render: (r) => r.customer.whatsappNumber },
    {
      key: "balance",
      header: "Balance Due",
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
      render: (r) => (
        <StatusBadge
          label={r.status}
          tone={r.status === "PART_PAID" ? "partPaid" : "unpaid"}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p
          className="text-xs font-bold uppercase mb-2"
          style={{ color: THEME_TOKENS.colors.primary, letterSpacing: "0.08em" }}
        >
          {APP_STRINGS.nav.dashboard}
        </p>
        <h1 className="text-3xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
          {APP_STRINGS.pages.dashboard.subtitlePrefix}
        </h1>
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {billingMonth || APP_STRINGS.pages.dashboard.currentMonth}
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 border"
            style={{
              backgroundColor: THEME_TOKENS.colors.surface,
              borderColor: THEME_TOKENS.colors.border,
              borderRadius: THEME_TOKENS.radius.card,
            }}
          >
            <div
              className="p-5"
              style={{
                borderRight: `1px solid ${THEME_TOKENS.colors.border}`,
              }}
            >
              <p className="text-xs font-bold uppercase" style={{ color: THEME_TOKENS.colors.textSecondary, letterSpacing: "0.04em" }}>
                {APP_STRINGS.pages.dashboard.activeCustomers}
              </p>
              <p className="text-2xl font-bold mt-1" style={{ color: THEME_TOKENS.colors.primary }}>
                {kpis.activeCustomers}
              </p>
            </div>

            <div
              className="p-5"
              style={{
                borderRight: `1px solid ${THEME_TOKENS.colors.border}`,
              }}
            >
              <p className="text-xs font-bold uppercase" style={{ color: THEME_TOKENS.colors.textSecondary, letterSpacing: "0.04em" }}>
                {APP_STRINGS.pages.dashboard.billedMonth}
              </p>
              <p className="text-2xl font-bold mt-1">ZMW {kpis.amountBilled.toFixed(2)}</p>
            </div>

            <div
              className="p-5"
              style={{
                borderRight: `1px solid ${THEME_TOKENS.colors.border}`,
              }}
            >
              <p className="text-xs font-bold uppercase" style={{ color: THEME_TOKENS.colors.textSecondary, letterSpacing: "0.04em" }}>
                {APP_STRINGS.pages.dashboard.collectedMonth}
              </p>
              <p className="text-2xl font-bold mt-1" style={{ color: THEME_TOKENS.colors.status.paid }}>
                ZMW {kpis.amountCollected.toFixed(2)}
              </p>
            </div>

            <div
              className="p-5"
              style={{
                backgroundColor: THEME_TOKENS.colors.surface,
              }}
            >
              <p className="text-xs font-bold uppercase" style={{ color: THEME_TOKENS.colors.textSecondary, letterSpacing: "0.04em" }}>
                {APP_STRINGS.pages.dashboard.outstanding}
              </p>
              <p className="text-2xl font-bold mt-1" style={{ color: THEME_TOKENS.colors.status.unpaid }}>
                ZMW {kpis.amountOutstanding.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
              {APP_STRINGS.pages.dashboard.dueSoonPrefix} ({dueSoon.length})
            </h2>
            <DataTable
              columns={columns}
              rows={dueSoon}
              emptyMessage={APP_STRINGS.pages.dashboard.dueSoonEmpty}
              getRowKey={(r) => r.id}
            />
          </div>
        </>
      )}
    </div>
  );
}
