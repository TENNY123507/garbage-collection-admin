"use client";

import { useEffect, useState } from "react";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { FormField } from "@/components/ui/FormField";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";

interface AreaRow {
  id: string;
  name: string;
  collectionDay: string;
  _count: { customers: number };
}

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function AreasPage() {
  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [collectionDay, setCollectionDay] = useState("Monday");
  const [submitting, setSubmitting] = useState(false);

  async function loadAreas() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/areas");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setAreas(data.areas || []);
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAreas();
  }, []);

  function startEdit(row: AreaRow) {
    setEditingId(row.id);
    setName(row.name);
    setCollectionDay(row.collectionDay);
    setSuccess("");
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setCollectionDay("Monday");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const url = editingId ? `/api/areas/${editingId}` : "/api/areas";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, collectionDay }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess(APP_STRINGS.areas.savedSuccess);
        resetForm();
        await loadAreas();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  const columns: ColumnDef<AreaRow>[] = [
    { key: "name", header: APP_STRINGS.areas.colName, render: (row) => row.name },
    { key: "day", header: APP_STRINGS.areas.colDay, render: (row) => row.collectionDay },
    {
      key: "customers",
      header: APP_STRINGS.areas.colCustomers,
      render: (row) => row._count?.customers ?? 0,
    },
    {
      key: "actions",
      header: APP_STRINGS.areas.colActions,
      render: (row) => (
        <button
          type="button"
          onClick={() => startEdit(row)}
          className="text-xs font-semibold underline"
          style={{ color: THEME_TOKENS.colors.primary }}
        >
          {APP_STRINGS.areas.editAction}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
          {APP_STRINGS.areas.title}
        </h1>
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.areas.subtitle}
        </p>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      <form
        onSubmit={handleSubmit}
        className="p-5 border grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <FormField label={APP_STRINGS.areas.nameLabel}>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={APP_STRINGS.areas.namePlaceholder}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          />
        </FormField>

        <FormField label={APP_STRINGS.areas.dayLabel}>
          <select
            value={collectionDay}
            onChange={(e) => setCollectionDay(e.target.value)}
            className="w-full border px-3 py-2 text-sm"
            style={{ borderColor: THEME_TOKENS.colors.border }}
          >
            {DAYS_OF_WEEK.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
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
            {editingId ? APP_STRINGS.areas.updateButton : APP_STRINGS.areas.saveButton}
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

      {loading ? (
        <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          {APP_STRINGS.common.loading}
        </p>
      ) : (
        <DataTable
          columns={columns}
          rows={areas}
          emptyMessage={APP_STRINGS.areas.emptyState}
          getRowKey={(row) => row.id}
        />
      )}
    </div>
  );
}
