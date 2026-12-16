"use client";

import { useState } from "react";
import Link from "next/link";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";

interface BadRow {
  rowNumber: number;
  raw: string;
  reason: string;
}

const SAMPLE_CSV = `name,whatsapp_number,area,address,plan
Mumba Phiri,+260971112233,Munali,Plot 45 Great East Rd,HOUSEHOLD
Kabulonga Bakery,+260962223344,Kabulonga,Plot 12 Bishops Rd,BUSINESS`;

export default function ImportCustomersPage() {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const [badRows, setBadRows] = useState<BadRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === "string") {
        setCsvText(e.target.result);
      }
    };
    reader.readAsText(file);
  }

  async function handleImport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setImportedCount(null);
    setBadRows([]);

    try {
      const res = await fetch("/api/customers/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setImportedCount(data.importedCount ?? 0);
        setBadRows(data.badRows || []);
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  const badColumns: ColumnDef<BadRow>[] = [
    { key: "row", header: "Row #", render: (r) => r.rowNumber },
    { key: "reason", header: "Validation Error", render: (r) => r.reason },
    { key: "raw", header: "Row Content", render: (r) => r.raw },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            {APP_STRINGS.customers.importCsvLink}
          </h1>
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            Upload a .csv file or paste rows (name, whatsapp_number, area, address, plan)
          </p>
        </div>
        <Link
          href="/customers"
          className="text-sm font-semibold underline"
          style={{ color: THEME_TOKENS.colors.primary }}
        >
          Back to {APP_STRINGS.nav.customers}
        </Link>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {importedCount !== null && (
        <AlertBanner
          type="success"
          message={`Imported ${importedCount} customer(s). ${badRows.length} bad row(s) flagged below.`}
        />
      )}

      <form
        onSubmit={handleImport}
        className="p-5 border space-y-4"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="text-sm" />

        <textarea
          rows={7}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full border p-3 text-sm font-mono"
          style={{ borderColor: THEME_TOKENS.colors.border }}
        />

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 text-sm font-semibold"
          style={{
            backgroundColor: THEME_TOKENS.colors.primary,
            color: THEME_TOKENS.colors.surface,
            borderRadius: THEME_TOKENS.radius.control,
          }}
        >
          {loading ? APP_STRINGS.common.loading : APP_STRINGS.customers.importCsvLink}
        </button>
      </form>

      {badRows.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-base font-bold" style={{ color: THEME_TOKENS.colors.status.unpaid }}>
            Rejected Rows Report
          </h2>
          <DataTable
            columns={badColumns}
            rows={badRows}
            emptyMessage=""
            getRowKey={(r) => `${r.rowNumber}-${r.reason}`}
          />
        </div>
      )}
    </div>
  );
}
