"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { FormField } from "@/components/ui/FormField";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AreaOption {
  id: string;
  name: string;
}

interface CustomerRow {
  id: string;
  name: string;
  whatsappNumber: string;
  address: string;
  planType: "HOUSEHOLD" | "BUSINESS";
  isActive: boolean;
  area: { id: string; name: string };
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [areas, setAreas] = useState<AreaOption[]>([]);
  const [search, setSearch] = useState("");
  const [filterAreaId, setFilterAreaId] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [areaId, setAreaId] = useState("");
  const [address, setAddress] = useState("");
  const [planType, setPlanType] = useState<"HOUSEHOLD" | "BUSINESS">("HOUSEHOLD");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterAreaId) params.set("areaId", filterAreaId);
      if (includeInactive) params.set("includeInactive", "true");

      const [custRes, areaRes] = await Promise.all([
        fetch(`/api/customers?${params.toString()}`),
        fetch("/api/areas"),
      ]);

      const custData = await custRes.json();
      const areaData = await areaRes.json();

      if (!custRes.ok) {
        setError(custData.error || APP_STRINGS.common.errorGeneric);
      } else {
        setCustomers(custData.customers || []);
      }

      if (areaRes.ok && Array.isArray(areaData.areas)) {
        setAreas(areaData.areas);
        if (!areaId && areaData.areas.length > 0) {
          setAreaId(areaData.areas[0].id);
        }
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }, [search, filterAreaId, includeInactive, areaId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function startEdit(row: CustomerRow) {
    setEditingId(row.id);
    setName(row.name);
    setWhatsappNumber(row.whatsappNumber);
    setAreaId(row.area.id);
    setAddress(row.address);
    setPlanType(row.planType);
    setSuccess("");
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setWhatsappNumber("");
    setAddress("");
    setPlanType("HOUSEHOLD");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const url = editingId ? `/api/customers/${editingId}` : "/api/customers";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, whatsappNumber, areaId, address, planType }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess(APP_STRINGS.customers.savedSuccess);
        resetForm();
        await loadData();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(row: CustomerRow) {
    setError("");
    try {
      const res = await fetch(`/api/customers/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !row.isActive }),
      });
      if (res.ok) {
        await loadData();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    }
  }

  const columns: ColumnDef<CustomerRow>[] = [
    { key: "name", header: APP_STRINGS.customers.colName, render: (row) => row.name },
    { key: "phone", header: APP_STRINGS.customers.colPhone, render: (row) => row.whatsappNumber },
    { key: "area", header: APP_STRINGS.customers.colArea, render: (row) => row.area.name },
    { key: "address", header: APP_STRINGS.customers.colAddress, render: (row) => row.address },
    {
      key: "plan",
      header: APP_STRINGS.customers.colPlan,
      render: (row) => (
        <StatusBadge
          label={
            row.planType === "BUSINESS"
              ? APP_STRINGS.customers.planBusiness
              : APP_STRINGS.customers.planHousehold
          }
          tone="neutral"
        />
      ),
    },
    {
      key: "status",
      header: APP_STRINGS.customers.colStatus,
      render: (row) => (
        <StatusBadge
          label={
            row.isActive
              ? APP_STRINGS.customers.statusActive
              : APP_STRINGS.customers.statusInactive
          }
          tone={row.isActive ? "paid" : "unpaid"}
        />
      ),
    },
    {
      key: "actions",
      header: APP_STRINGS.customers.colActions,
      render: (row) => (
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => startEdit(row)}
            className="text-xs font-semibold underline"
            style={{ color: THEME_TOKENS.colors.primary }}
          >
            {APP_STRINGS.customers.editAction}
          </button>
          <button
            type="button"
            onClick={() => toggleActive(row)}
            className="text-xs font-semibold underline"
            style={{ color: THEME_TOKENS.colors.textSecondary }}
          >
            {row.isActive
              ? APP_STRINGS.customers.deactivateAction
              : APP_STRINGS.customers.activateAction}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            {APP_STRINGS.customers.title}
          </h1>
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            {APP_STRINGS.customers.subtitle}
          </p>
        </div>
        <Link
          href="/customers/import"
          className="border px-4 py-2 text-sm font-semibold"
          style={{
            borderColor: THEME_TOKENS.colors.primary,
            color: THEME_TOKENS.colors.primary,
            backgroundColor: THEME_TOKENS.colors.surface,
          }}
        >
          {APP_STRINGS.customers.importCsvLink}
        </Link>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      <form
        onSubmit={handleSubmit}
        className="p-5 border grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.control,
        }}
      >
        <FormField label={APP_STRINGS.customers.nameLabel}>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <FormField label={APP_STRINGS.customers.phoneLabel}>
          <input
            type="text"
            required
            placeholder="+26097..."
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <FormField label={APP_STRINGS.customers.areaLabel}>
          <select
            value={areaId}
            onChange={(e) => setAreaId(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          >
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label={APP_STRINGS.customers.addressLabel}>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <FormField label={APP_STRINGS.customers.planLabel}>
          <select
            value={planType}
            onChange={(e) => setPlanType(e.target.value as "HOUSEHOLD" | "BUSINESS")}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          >
            <option value="HOUSEHOLD">{APP_STRINGS.customers.planHousehold}</option>
            <option value="BUSINESS">{APP_STRINGS.customers.planBusiness}</option>
          </select>
        </FormField>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-sm font-semibold"
            style={{
              backgroundColor: THEME_TOKENS.colors.primary,
              color: THEME_TOKENS.colors.surface,
              borderRadius: THEME_TOKENS.radius.control,
            }}
          >
            {editingId ? APP_STRINGS.customers.updateButton : APP_STRINGS.customers.saveButton}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-sm font-medium border"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            >
              {APP_STRINGS.common.cancel}
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-wrap gap-4 items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={APP_STRINGS.customers.searchPlaceholder}
          className="border px-3 py-2 text-sm w-full sm:w-72"
          style={{
            backgroundColor: THEME_TOKENS.colors.surface,
            borderColor: THEME_TOKENS.colors.border,
          }}
        />

        <select
          value={filterAreaId}
          onChange={(e) => setFilterAreaId(e.target.value)}
          className="border px-3 py-2 text-sm"
          style={{
            backgroundColor: THEME_TOKENS.colors.surface,
            borderColor: THEME_TOKENS.colors.border,
          }}
        >
          <option value="">{APP_STRINGS.customers.allAreasOption}</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
          />
          {APP_STRINGS.customers.showInactiveLabel}
        </label>
      </div>

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <DataTable
          columns={columns}
          rows={customers}
          emptyMessage={APP_STRINGS.customers.emptyState}
          getRowKey={(row) => row.id}
        />
      )}
    </div>
  );
}
