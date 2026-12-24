"use client";

export type AreaCollectionPoint = {
  area: string;
  month: string;
  collectedCents: number;
  arrearsCents: number;
};

function formatUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function AreaCollectionsChart({ data }: { data: AreaCollectionPoint[] }) {
  const maxValue = Math.max(
    1,
    ...data.map((row) => Math.max(row.collectedCents, row.arrearsCents))
  );

  if (data.length === 0) {
    return (
      <section className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-secondary)]">
        No collection or arrears data for this period.
      </section>
    );
  }

  return (
    <section
      aria-label="Collections and arrears by area over time"
      className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Collections vs. Arrears by Area
        </h2>
        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent-primary)]" />
            Collected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--status-danger)]" />
            Arrears
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((row) => {
          const collectedPct = Math.round((row.collectedCents / maxValue) * 100);
          const arrearsPct = Math.round((row.arrearsCents / maxValue) * 100);

          return (
            <div key={`${row.area}-${row.month}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-primary)]">
                  {row.area} ({row.month})
                </span>
                <span className="text-[var(--text-secondary)]">
                  {formatUsd(row.collectedCents)} collected · {formatUsd(row.arrearsCents)} arrears
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-2.5 w-full rounded bg-[var(--bg-muted)]">
                  <div
                    className="h-2.5 rounded bg-[var(--accent-primary)]"
                    style={{ width: `${collectedPct}%` }}
                  />
                </div>
                <div className="h-2.5 w-full rounded bg-[var(--bg-muted)]">
                  <div
                    className="h-2.5 rounded bg-[var(--status-danger)]"
                    style={{ width: `${arrearsPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
