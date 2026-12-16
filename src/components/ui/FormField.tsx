import { THEME_TOKENS } from "@/constants/theme";

interface FormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

export function FormField({ label, error, children }: FormFieldProps) {
  return (
    <div className="space-y-1">
      <label
        className="block text-sm font-medium"
        style={{ color: THEME_TOKENS.colors.textPrimary }}
      >
        {label}
      </label>
      {children}
      {error && (
        <p
          className="text-xs font-medium"
          style={{ color: THEME_TOKENS.colors.status.unpaid }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
