"use client";

import { useCallback, useEffect, useState } from "react";
import { APP_STRINGS } from "@/constants/strings";
import { THEME_TOKENS } from "@/constants/theme";
import { NoticeTemplateKey, WHATSAPP_TEMPLATES } from "@/constants/whatsappTemplates";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { FormField } from "@/components/ui/FormField";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AreaOption {
  id: string;
  name: string;
}

interface CustomerOption {
  id: string;
  name: string;
  whatsappNumber: string;
}

interface MessageLogRow {
  id: string;
  templateName: string;
  status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "FAILED";
  retryCount: number;
  errorMessage: string | null;
  scheduledFor: string | null;
  sentAt: string | null;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    whatsappNumber: string;
    optedOut: boolean;
    area: { name: string };
  };
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<MessageLogRow[]>([]);
  const [areas, setAreas] = useState<AreaOption[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);

  const [templateName, setTemplateName] = useState<NoticeTemplateKey>("collection_coming");
  const [audience, setAudience] = useState<"SINGLE" | "AREA" | "UNPAID" | "EVERYONE">("AREA");
  const [areaId, setAreaId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [noticeDate, setNoticeDate] = useState("2026-12-18");
  const [noticeTime, setNoticeTime] = useState("07:00");
  const [scheduledFor, setScheduledFor] = useState("");
  const [recipientCount, setRecipientCount] = useState<number>(0);

  const [filterCustomerId, setFilterCustomerId] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const query = filterCustomerId ? `?customerId=${encodeURIComponent(filterCustomerId)}` : "";
      const [msgRes, areaRes, custRes] = await Promise.all([
        fetch(`/api/messages${query}`),
        fetch("/api/areas"),
        fetch("/api/customers"),
      ]);
      const msgData = await msgRes.json();
      const areaData = await areaRes.json();
      const custData = await custRes.json();

      if (msgRes.ok) setMessages(msgData.messages || []);
      if (areaRes.ok && Array.isArray(areaData.areas)) {
        setAreas(areaData.areas);
        if (!areaId && areaData.areas.length > 0) setAreaId(areaData.areas[0].id);
      }
      if (custRes.ok && Array.isArray(custData.customers)) {
        setCustomers(custData.customers);
        if (!customerId && custData.customers.length > 0) setCustomerId(custData.customers[0].id);
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  }, [filterCustomerId, areaId, customerId]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    async function updateRecipientCount() {
      const params = new URLSearchParams({ audience });
      if (audience === "AREA" && areaId) params.set("areaId", areaId);
      if (audience === "SINGLE" && customerId) params.set("customerId", customerId);
      const res = await fetch(`/api/messages/recipients?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setRecipientCount(data.count ?? 0);
      }
    }
    updateRecipientCount();
  }, [audience, areaId, customerId]);

  async function handleSendNotice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateName,
          audience,
          areaId,
          customerId,
          noticeDate,
          noticeTime,
          scheduledFor: scheduledFor || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else if (data.scheduled) {
        setSuccess(`Scheduled notice for ${data.queuedCount} customer(s).`);
        setScheduledFor("");
        await loadLogs();
      } else {
        setSuccess(
          `Processed ${data.queuedCount} message(s): ${data.sentCount} sent, ${data.failedCount} failed.`
        );
        await loadLogs();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSending(false);
    }
  }

  async function handleRunDueReminders() {
    setSending(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/messages/reminders/due-soon", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || APP_STRINGS.common.errorGeneric);
      } else {
        setSuccess(
          `5-day due reminders: ${data.queuedCount} queued, ${data.sentCount} sent.`
        );
        await loadLogs();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSending(false);
    }
  }

  async function handleRetryQueue() {
    setSending(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/messages/process", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setSuccess(
          `Queue processed: ${data.sentCount} sent, ${data.failedCount} failed.`
        );
        await loadLogs();
      }
    } catch {
      setError(APP_STRINGS.common.errorGeneric);
    } finally {
      setSending(false);
    }
  }

  const columns: ColumnDef<MessageLogRow>[] = [
    { key: "customer", header: "Customer", render: (r) => r.customer.name },
    { key: "phone", header: "WhatsApp", render: (r) => r.customer.whatsappNumber },
    { key: "area", header: "Area", render: (r) => r.customer.area.name },
    { key: "template", header: "Template", render: (r) => r.templateName },
    {
      key: "status",
      header: "Delivery Status",
      render: (r) => {
        const tone =
          r.status === "DELIVERED" || r.status === "READ" || r.status === "SENT"
            ? "paid"
            : r.status === "QUEUED"
            ? "partPaid"
            : "unpaid";
        return <StatusBadge label={r.status} tone={tone} />;
      },
    },
    {
      key: "time",
      header: "Sent / Scheduled",
      render: (r) =>
        r.sentAt
          ? new Date(r.sentAt).toLocaleString()
          : r.scheduledFor
          ? `Scheduled: ${new Date(r.scheduledFor).toLocaleString()}`
          : new Date(r.createdAt).toLocaleString(),
    },
    {
      key: "note",
      header: "Details",
      render: (r) => (r.customer.optedOut ? "Opted Out (STOP)" : r.errorMessage || "OK"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            {APP_STRINGS.nav.messages}
          </h1>
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            Send collection notices, schedule alerts, and inspect WhatsApp delivery logs
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={sending}
            onClick={handleRunDueReminders}
            className="rounded-lg border px-4 py-2 text-sm font-semibold"
            style={{
              borderColor: THEME_TOKENS.colors.primary,
              color: THEME_TOKENS.colors.primary,
              backgroundColor: THEME_TOKENS.colors.surface,
            }}
          >
            Run 5-Day Due Reminders
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={handleRetryQueue}
            className="rounded-lg border px-4 py-2 text-sm font-semibold"
            style={{
              borderColor: THEME_TOKENS.colors.border,
              backgroundColor: THEME_TOKENS.colors.surface,
            }}
          >
            Process / Retry Queue
          </button>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} />}
      {success && <AlertBanner type="success" message={success} />}

      <form
        onSubmit={handleSendNotice}
        className="p-6 border shadow-sm space-y-4"
        style={{
          backgroundColor: THEME_TOKENS.colors.surface,
          borderColor: THEME_TOKENS.colors.border,
          borderRadius: THEME_TOKENS.radius.card,
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Notice Template">
            <select
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value as NoticeTemplateKey)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            >
              {Object.values(WHATSAPP_TEMPLATES).map((tpl) => (
                <option key={tpl.key} value={tpl.key}>
                  {tpl.label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Recipients">
            <select
              value={audience}
              onChange={(e) =>
                setAudience(e.target.value as "SINGLE" | "AREA" | "UNPAID" | "EVERYONE")
              }
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            >
              <option value="AREA">Specific Area</option>
              <option value="SINGLE">One Customer</option>
              <option value="UNPAID">All Unpaid Customers</option>
              <option value="EVERYONE">Everyone (All Active)</option>
            </select>
          </FormField>

          {audience === "AREA" && (
            <FormField label="Select Area">
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: THEME_TOKENS.colors.border }}
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </FormField>
          )}

          {audience === "SINGLE" && (
            <FormField label="Select Customer">
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: THEME_TOKENS.colors.border }}
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.whatsappNumber})
                  </option>
                ))}
              </select>
            </FormField>
          )}

          <FormField label="Pickup / New Date">
            <input
              type="date"
              value={noticeDate}
              onChange={(e) => setNoticeDate(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </FormField>

          <FormField label="Pickup Time">
            <input
              type="time"
              value={noticeTime}
              onChange={(e) => setNoticeTime(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </FormField>

          <FormField label="Schedule For Later (Optional)">
            <input
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
              style={{ borderColor: THEME_TOKENS.colors.border }}
            />
          </FormField>
        </div>

        <p className="text-xs" style={{ color: THEME_TOKENS.colors.textSecondary }}>
          Preview: {WHATSAPP_TEMPLATES[templateName].preview}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm font-semibold" style={{ color: THEME_TOKENS.colors.primary }}>
            Eligible Recipients (Active & Not Opted-Out): {recipientCount}
          </span>
          <button
            type="submit"
            disabled={sending || recipientCount === 0}
            className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: THEME_TOKENS.colors.primary }}
          >
            {scheduledFor
              ? `Schedule for ${recipientCount} Recipient(s)`
              : `Send Now to ${recipientCount} Recipient(s)`}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-base font-bold" style={{ color: THEME_TOKENS.colors.textPrimary }}>
            Message Delivery Log
          </h2>
          <select
            value={filterCustomerId}
            onChange={(e) => setFilterCustomerId(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
            style={{
              backgroundColor: THEME_TOKENS.colors.surface,
              borderColor: THEME_TOKENS.colors.border,
            }}
          >
            <option value="">All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm" style={{ color: THEME_TOKENS.colors.textSecondary }}>
            {APP_STRINGS.common.loading}
          </p>
        ) : (
          <DataTable
            columns={columns}
            rows={messages}
            emptyMessage="No WhatsApp messages logged yet."
            getRowKey={(r) => r.id}
          />
        )}
      </div>
    </div>
  );
}
