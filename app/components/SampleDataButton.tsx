interface SampleDataButtonProps {
  loadingSample: boolean;
  onLoadSample: () => void;
}

export function SampleDataButton({ loadingSample, onLoadSample }: SampleDataButtonProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-4">
      <p className="text-xs uppercase tracking-widest" style={{ color: "var(--muted)" }}>
        Your data
      </p>
      <button
        onClick={onLoadSample}
        disabled={loadingSample}
        className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors cursor-pointer"
        style={{
          border: "1px solid var(--border)",
          color: loadingSample ? "var(--muted)" : "var(--ink)",
          background: "transparent",
        }}
        onMouseEnter={(e) => {
          if (!loadingSample) e.currentTarget.style.background = "var(--surface)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
        }}
      >
        {loadingSample ? "Loading sample..." : "Load sample restaurant"}
      </button>
    </div>
  );
}

export function SampleDataIndicator({ isSample }: { isSample: boolean }) {
  if (!isSample) return null;
  return (
    <p className="text-xs mb-6" style={{ color: "var(--muted)" }}>
      Using the sample Italian restaurant data set. Upload your own files above to replace it.
    </p>
  );
}
