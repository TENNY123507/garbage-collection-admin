"use client";

import { useEffect, useState } from "react";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { FormField } from "@/components/ui/FormField";

interface RateRow {
  id: string;
  planType: "HOUSEHOLD" | "BUSINESS";
  monthlyRate: string;
}

export default function RatesPage() {
  const [householdRate, setHouseholdRate] = useState("150");
  const [businessRate, setBusinessRate] = useState("450");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadRates() {
      try {
        const res = await fetch("/api/rates");
        const data = await res.json();
        if (res.ok && Array.isArray(data.rates)) {
          data.rates.forEach((r: RateRow) => {
            if (r.planType === "HOUSEHOLD") setHouseholdRate(String(r.monthlyRate));
            if (r.planType === "BUSINESS") setBusinessRate(String(r.monthlyRate));
          });
        }
      } catch {
        setError(APP_STRINGS.common.errorGeneric);
      } finally {
        setLoading(false);
      }
    }
    loadRates();
  }, []);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const [res1, res2] = await Promise.all([
        fetch("/api/rates", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planType: "HOUSEHOLD", monthlyRate: Number(householdRate) }),
        }),
        fetch("/api/rates", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planType: "BUSINESS", monthlyRate: Number(businessRate) }),
        }),
      ]);

      if (!res1.ok || !res2.ok) {
        setError(APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess("Plan rates updated. Monthly billing will use these rates.");
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
          {APP_STRINGS.nav.rates}
        </h1>
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          Configure monthly billing fees for Household and Business customers (ZMW)
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <form
          onSubmit={handleSave}
          className="p-5 border space-y-4"
          style={{
            backgroundColor: THEME_TOKENS.colors.surface,
            borderColor: THEME_TOKENS.colors.border,
            borderRadius: THEME_TOKENS.radius.card,
          }}
        >
          <FormField label="Household Monthly Rate (ZMW)">
            <input
              type="number"
              step="0.01"
              min="1"
              required
              value={householdRate}
              onChange={(e) => setHouseholdRate(e.target.value)}
              className="w-full border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </FormField>

          <FormField label="Business Monthly Rate (ZMW)">
            <input
              type="number"
              step="0.01"
              min="1"
              required
              value={businessRate}
              onChange={(e) => setBusinessRate(e.target.value)}
              className="w-full border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </FormField>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: THEME_TOKENS.colors.primary,
              color: THEME_TOKENS.colors.surface,
              borderRadius: THEME_TOKENS.radius.control,
            }}
          >
            {APP_STRINGS.common.save}
          </button>
        </form>
      )}
    </div>
  );
}
