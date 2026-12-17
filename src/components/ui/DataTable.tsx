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
      className="overflow-x-auto border"
      style={{
        backgroundColor: THEME_TOKENS.colors.surface,
        borderColor: THEME_TOKENS.colors.border,
        borderRadius: THEME_TOKENS.radius.card,
      }}
    >
      <table className="min-w-full text-sm" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
        <thead style={{ backgroundColor: THEME_TOKENS.colors.surfaceMuted }}>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-5 py-3.5 text-left text-xs font-bold uppercase"
                style={{
                  color: THEME_TOKENS.colors.textSecondary,
                  borderBottom: `1px solid ${THEME_TOKENS.colors.borderStrong}`,
                  letterSpacing: "0.04em",
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-sm"
                style={{ color: THEME_TOKENS.colors.textSecondary }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr key={getRowKey(row)}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-5 py-4 whitespace-nowrap"
                    style={{
                      color: THEME_TOKENS.colors.textPrimary,
                      borderBottom:
                        rowIndex === rows.length - 1
                          ? "none"
                          : `1px solid ${THEME_TOKENS.colors.border}`,
                    }}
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
