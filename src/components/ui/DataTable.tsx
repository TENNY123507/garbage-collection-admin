import { THEME_TOKENS } from "@/constants/theme";

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  rows: T[];
  emptyMessage: string;
  getRowKey: (row: T) => string;
}

export function DataTable<T>({
  columns,
  rows,
  emptyMessage,
  getRowKey,
}: DataTableProps<T>) {
  return (
    <div
      className="overflow-x-auto border shadow-sm"
      style={{
        backgroundColor: THEME_TOKENS.colors.surface,
        borderColor: THEME_TOKENS.colors.border,
        borderRadius: THEME_TOKENS.radius.card,
      }}
    >
      <table className="min-w-full divide-y text-sm" style={{ borderColor: THEME_TOKENS.colors.border }}>
        <thead style={{ backgroundColor: THEME_TOKENS.colors.background }}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                style={{ color: THEME_TOKENS.colors.textSecondary }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y" style={{ borderColor: THEME_TOKENS.colors.border }}>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-sm"
                style={{ color: THEME_TOKENS.colors.textSecondary }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={getRowKey(row)}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-3 whitespace-nowrap"
                    style={{ color: THEME_TOKENS.colors.textPrimary }}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
