import type { ReactNode } from "react";

export interface SheetRow {
  label: string;
  /** Rows with an empty value (undefined, null, false, "") are not rendered. */
  value: ReactNode;
}

interface Props {
  rows: SheetRow[];
  /** Header row, start side (bold). Omit both title and subtitle for no header. */
  title?: string;
  /** Header row, end side (e.g. the project title), muted. */
  subtitle?: string;
  className?: string;
}

/**
 * Workshop job sheet (برگه کار): white ticket, 2px ink border, a label column
 * and a value column, rows split by thin rules. Renders only real fields.
 */
export default function JobSheet({ rows, title, subtitle, className }: Props) {
  const visible = rows.filter(
    (r) => r.value !== undefined && r.value !== null && r.value !== false && r.value !== "",
  );
  if (visible.length === 0) return null;
  return (
    <div className={`rounded-[4px] border-2 border-ink bg-white ${className ?? ""}`}>
      {(title || subtitle) && (
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink px-4 py-2.5">
          {title && <p className="type-small shrink-0 font-bold text-ink">{title}</p>}
          {subtitle && (
            <p className="type-small min-w-0 truncate font-medium text-ink-2">{subtitle}</p>
          )}
        </div>
      )}
      <dl>
        {visible.map((row, i) => (
          <div
            key={row.label}
            className={`grid grid-cols-[5.5rem_1fr] ${i > 0 ? "border-t border-rule" : ""}`}
          >
            <dt className="type-small border-e border-rule px-3 py-3 text-ink-2">{row.label}</dt>
            <dd className="min-w-0 px-3 py-3 text-base leading-[1.6] font-semibold text-ink [overflow-wrap:anywhere]">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
