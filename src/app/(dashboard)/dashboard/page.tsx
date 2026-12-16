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
        <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
          {APP_STRINGS.nav.dashboard}
        </h1>
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          Monthly collection overview ({billingMonth || "Current Month"})
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div
              className="p-5 border shadow-sm"
              style={{
                backgroundColor: THEME_TOKENS.colors.surface,
                borderColor: THEME_TOKENS.colors.border,
                borderRadius: THEME_TOKENS.radius.card,
              }}
            >
              <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
                Active Customers
              </p>
              <p className="text-2xl font-bold mt-1" style={{ color: THEME_TOKENS.colors.primary }}>
                {kpis.activeCustomers}
              </p>
            </div>

            <div
              className="p-5 border shadow-sm"
              style={{
                backgroundColor: THEME_TOKENS.colors.surface,
                borderColor: THEME_TOKENS.colors.border,
                borderRadius: THEME_TOKENS.radius.card,
              }}
            >
              <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
                Billed This Month
              </p>
              <p className="text-2xl font-bold mt-1">ZMW {kpis.amountBilled.toFixed(2)}</p>
            </div>

            <div
              className="p-5 border shadow-sm"
              style={{
                backgroundColor: THEME_TOKENS.colors.surface,
                borderColor: THEME_TOKENS.colors.border,
                borderRadius: THEME_TOKENS.radius.card,
              }}
            >
              <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
                Collected This Month
              </p>
              <p className="text-2xl font-bold mt-1" style={{ color: THEME_TOKENS.colors.status.paid }}>
                ZMW {kpis.amountCollected.toFixed(2)}
              </p>
            </div>

            <div
              className="p-5 border shadow-sm"
              style={{
                backgroundColor: THEME_TOKENS.colors.surface,
                borderColor: THEME_TOKENS.colors.border,
                borderRadius: THEME_TOKENS.radius.card,
              }}
            >
              <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
                Outstanding Balance
              </p>
              <p className="text-2xl font-bold mt-1" style={{ color: THEME_TOKENS.colors.status.unpaid }}>
                ZMW {kpis.amountOutstanding.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
              Bills Due in the Next 5 Days ({dueSoon.length})
            </h2>
            <DataTable
              columns={columns}
              rows={dueSoon}
              emptyMessage="No unpaid bills due within the next 5 days."
              getRowKey={(r) => r.id}
            />
          </div>
        </>
      )}
    </div>
  );
}
