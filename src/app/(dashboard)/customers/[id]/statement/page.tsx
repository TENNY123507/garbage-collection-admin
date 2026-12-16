"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface StatementData {
  customer: {
    name: string;
    whatsappNumber: string;
    address: string;
    planType: string;
    area: { name: string; collectionDay: string };
    bills: {
      id: string;
      billingMonth: string;
      amountDue: string;
      amountPaid: string;
      dueDate: string;
      status: "UNPAID" | "PART_PAID" | "PAID" | "OVERDUE";
      payments: {
        id: string;
        amount: string;
        method: string;
        reference: string | null;
        paidAt: string;
      }[];
    }[];
  };
  summary: {
    totalBilled: number;
    totalPaid: number;
    balance: number;
  };
}

export default function CustomerStatementPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<StatementData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStatement() {
      try {
        const res = await fetch(`/api/customers/${params.id}/statement`);
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || APP_STRINGS.common.errorGeneric);
        } else {
          setData(json);
        }
      } catch {
        setError(APP_STRINGS.common.errorGeneric);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) fetchStatement();
  }, [params.id]);

  if (loading) {
    return <p className="text-sm">{APP_STRINGS.common.loading}</p>;
  }

  if (error || !data) {
    return <AlertBanner type="error" message={error || APP_STRINGS.common.errorGeneric} />;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            Customer Account Statement
          </h1>
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            {data.customer.name} • {data.customer.area.name} ({data.customer.planType})
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 text-sm font-semibold"
          style={{
            backgroundColor: THEME_TOKENS.colors.primary,
            color: THEME_TOKENS.colors.surface,
            borderRadius: THEME_TOKENS.radius.control,
          }}
        >
          Print Statement
        </button>
      </div>

      <div
        className="p-6 border grid grid-cols-1 md:grid-cols-3 gap-4"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <div>
          <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            Total Billed
          </p>
          <p className="text-xl font-bold">ZMW {data.summary.totalBilled.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            Total Paid
          </p>
          <p className="text-xl font-bold" style={{ color: THEME_TOKENS.colors.status.paid }}>
            ZMW {data.summary.totalPaid.toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            Outstanding Balance
          </p>
          <p className="text-xl font-bold" style={{ color: THEME_TOKENS.colors.status.unpaid }}>
            ZMW {data.summary.balance.toFixed(2)}
          </p>
        </div>
      </div>

      <div
        className="p-6 border space-y-4"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <h2 className="text-base font-bold">Bills & Payment History</h2>
        {data.customer.bills.length === 0 ? (
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            No bills recorded for this customer yet.
          </p>
        ) : (
          data.customer.bills.map((bill) => (
            <div key={bill.id} className="border-b pb-4 last:border-b-0 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sm">Month: {bill.billingMonth}</span>
                <span className="text-sm">
                  Due: ZMW {Number(bill.amountDue).toFixed(2)} | Paid: ZMW{" "}
                  {Number(bill.amountPaid).toFixed(2)}
                </span>
                <StatusBadge
                  label={bill.status}
                  tone={bill.status === "PAID" ? "paid" : bill.status === "PART_PAID" ? "partPaid" : "unpaid"}
                />
              </div>
              {bill.payments.length > 0 && (
                <ul className="pl-4 text-xs space-y-1" style={{ color: THEME_TOKENS.colors.textSecondary }}>
                  {bill.payments.map((p) => (
                    <li key={p.id}>
                      {new Date(p.paidAt).toLocaleDateString()} — ZMW {Number(p.amount).toFixed(2)} via{" "}
                      {p.method} {p.reference ? `(${p.reference})` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
