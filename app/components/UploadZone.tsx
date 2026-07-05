import { CheckIcon } from "./icons";

export type FileKey = "menu" | "inventory" | "sales";

function ZoneIcon({ zoneKey }: { zoneKey: FileKey }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (zoneKey === "menu") {
    return (
      <svg {...common}>
        <path d="M6 3h9l3 3v15H6z" />
        <path d="M9 9h6M9 13h6M9 17h4" />
      </svg>
    );
  }
  if (zoneKey === "inventory") {
    return (
      <svg {...common}>
        <path d="M4 7l8-4 8 4-8 4-8-4z" />
        <path d="M4 7v10l8 4 8-4V7" />
        <path d="M12 11v10" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 20V10M11 20V4M18 20v-7" />
      <path d="M3 20h18" />
    </svg>
  );
}

interface UploadZoneProps {
  zoneKey: FileKey;
  label: string;
  sublabel: string;
  file: File | null;
  isDragging: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onClick: () => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputRef: (el: HTMLInputElement | null) => void;
}

export function UploadZone({
  zoneKey,
  label,
  sublabel,
  file,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onClick,
  onInputChange,
  inputRef,
}: UploadZoneProps) {
  const borderColor = file ? "var(--accent)" : isDragging ? "var(--ink)" : "var(--border)";

  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={onClick}
      className="relative cursor-pointer rounded-xl p-5 transition-colors duration-150 select-none"
      style={{
        background: "var(--surface)",
        border: `1px solid ${borderColor}`,
      }}
      onMouseEnter={(e) => {
        if (!file && !isDragging) {
          e.currentTarget.style.borderColor = "var(--ink)";
        }
      }}
      onMouseLeave={(e) => {
        if (!file && !isDragging) {
          e.currentTarget.style.borderColor = "var(--border)";
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={onInputChange}
      />
      <div className="flex flex-col items-start text-left gap-3">
        <div
          className="w-9 h-9 rounded-md flex items-center justify-center"
          style={{
            border: "1px solid var(--border)",
            color: file ? "var(--accent)" : "var(--muted)",
          }}
        >
          {file ? <CheckIcon color="var(--accent)" /> : <ZoneIcon zoneKey={zoneKey} />}
        </div>
        <div>
          <p className="font-medium text-sm" style={{ color: "var(--ink)" }}>
            {label}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
            {sublabel}
          </p>
        </div>
        {file ? (
          <span
            className="inline-flex items-center text-xs px-2.5 py-1 rounded-md max-w-full"
            style={{
              border: "1px solid var(--border)",
              color: "var(--ink)",
            }}
          >
            <span className="truncate max-w-40">{file.name}</span>
          </span>
        ) : (
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            Drop file here, or{" "}
            <span style={{ color: "var(--ink)", textDecoration: "underline" }}>browse</span>
          </p>
        )}
      </div>
    </div>
  );
}
