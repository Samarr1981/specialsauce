export interface Special {
  name: string;
  description: string;
  reason: string;
  suggested_price: string;
  badge: string;
}

function stripEmDashes(text: string): string {
  return text.replace(/\s*—\s*/g, ", ");
}

interface SpecialCardProps {
  special: Special;
  index: number;
}

export function SpecialCard({ special, index }: SpecialCardProps) {
  return (
    <div
      className="animate-fade-slide rounded-xl overflow-hidden"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        boxShadow: "0 1px 3px rgba(26, 24, 21, 0.05)",
        animationDelay: `${index * 80}ms`,
      }}
    >
      <div className="p-6">
        {/* Badge + Price row */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <span
            className="inline-flex items-center text-xs font-medium tracking-wide uppercase px-2.5 py-1 rounded-md"
            style={{
              border: "1px solid var(--accent)",
              color: "var(--accent)",
            }}
          >
            {special.badge}
          </span>
          <span className="text-lg font-semibold whitespace-nowrap" style={{ color: "var(--ink)" }}>
            {special.suggested_price}
          </span>
        </div>

        {/* Dish name */}
        <h4
          className="text-xl leading-snug mb-2"
          style={{ color: "var(--ink)", fontFamily: "var(--font-display)", fontWeight: 600 }}
        >
          {special.name}
        </h4>

        {/* Description */}
        <p className="text-sm leading-relaxed mb-5 line-clamp-2" style={{ color: "var(--muted)" }}>
          {stripEmDashes(special.description)}
        </p>

        {/* Reason */}
        <div className="pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: "var(--muted)" }}>
            Why this one
          </p>
          <p className="text-sm" style={{ color: "var(--ink)" }}>
            {stripEmDashes(special.reason)}
          </p>
        </div>
      </div>
    </div>
  );
}
