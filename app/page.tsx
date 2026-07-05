"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface Special {
  name: string;
  description: string;
  reason: string;
  suggested_price: string;
  badge: string;
}

const ANALYSIS_STEPS = [
  "Reading your menu...",
  "Scanning inventory levels...",
  "Analyzing this week's sales...",
  "Identifying what needs to move...",
  "Crafting your specials...",
];

type FileKey = "menu" | "inventory" | "sales";

interface UploadZone {
  key: FileKey;
  label: string;
  sublabel: string;
  icon: string;
}

const UPLOAD_ZONES: UploadZone[] = [
  { key: "menu", label: "Menu CSV", sublabel: "Your current menu items", icon: "🍽️" },
  { key: "inventory", label: "Inventory CSV", sublabel: "Current stock levels", icon: "📦" },
  { key: "sales", label: "Sales Report CSV", sublabel: "Past week's sales data", icon: "📊" },
];

const sans: React.CSSProperties = { fontFamily: "system-ui, sans-serif" };
const serif: React.CSSProperties = { fontFamily: "Georgia, serif" };

function stripEmDashes(text: string): string {
  return text.replace(/\s*—\s*/g, ", ");
}

export default function Home() {
  const [files, setFiles] = useState<Record<FileKey, File | null>>({
    menu: null,
    inventory: null,
    sales: null,
  });
  const [dragging, setDragging] = useState<FileKey | null>(null);
  const [loading, setLoading] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState<number>(0);
  const [specials, setSpecials] = useState<Special[]>([]);
  const [visibleCards, setVisibleCards] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const fileRefs = useRef<Record<FileKey, HTMLInputElement | null>>({
    menu: null,
    inventory: null,
    sales: null,
  });

  const allUploaded = files.menu && files.inventory && files.sales;

  const handleFile = useCallback((key: FileKey, file: File) => {
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      setError("Please upload CSV files only.");
      return;
    }
    setError(null);
    setFiles((prev) => ({ ...prev, [key]: file }));
  }, []);

  const onDrop = useCallback(
    (key: FileKey, e: React.DragEvent) => {
      e.preventDefault();
      setDragging(null);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(key, file);
    },
    [handleFile]
  );

  const onInputChange = useCallback(
    (key: FileKey, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(key, file);
    },
    [handleFile]
  );

  useEffect(() => {
    if (visibleSteps > 0 && visibleSteps < ANALYSIS_STEPS.length) {
      const timer = setTimeout(() => {
        setVisibleSteps((s) => s + 1);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [visibleSteps]);

  useEffect(() => {
    if (visibleCards > 0 && visibleCards < specials.length) {
      const timer = setTimeout(() => {
        setVisibleCards((c) => c + 1);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [visibleCards, specials.length]);

  const handleGenerate = async () => {
    if (!allUploaded) return;
    setLoading(true);
    setSpecials([]);
    setVisibleCards(0);
    setError(null);
    setVisibleSteps(1);

    const formData = new FormData();
    formData.append("menu", files.menu!);
    formData.append("inventory", files.inventory!);
    formData.append("sales", files.sales!);

    try {
      const stepDelay = ANALYSIS_STEPS.length * 700 + 400;
      const [res] = await Promise.all([
        fetch("/api/generate", { method: "POST", body: formData }),
        new Promise((r) => setTimeout(r, stepDelay)),
      ]);

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Generation failed");
      }

      const data = await res.json();
      setVisibleSteps(ANALYSIS_STEPS.length);
      await new Promise((r) => setTimeout(r, 400));
      setSpecials(data.specials || []);
      setTimeout(() => setVisibleCards(1), 200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setVisibleSteps(0);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFiles({ menu: null, inventory: null, sales: null });
    setSpecials([]);
    setVisibleCards(0);
    setVisibleSteps(0);
    setError(null);
    Object.values(fileRefs.current).forEach((ref) => {
      if (ref) ref.value = "";
    });
  };

  return (
    <main style={{ background: "var(--bg)", minHeight: "100vh" }}>

      {/* Header */}
      <header style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}
        className="sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}
            >
              <span className="text-lg">🔥</span>
            </div>
            <div>
              <h1 className="text-xl leading-none" style={{ color: "var(--text)", ...serif }}>
                SpecialSauce
              </h1>
              <p
                className="text-xs tracking-widest uppercase mt-0.5"
                style={{ color: "var(--orange)", ...sans }}
              >
                AI-Powered Weekly Specials
              </p>
            </div>
          </div>
          {specials.length > 0 && (
            <button
              onClick={reset}
              className="text-sm px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              style={{ color: "var(--text-muted)", ...sans }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-14">

        {/* Hero */}
        <div className="text-center mb-14">
          <div
            className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full mb-7"
            style={{
              border: "1px solid var(--border)",
              background: "var(--surface)",
              color: "var(--text-muted)",
              ...sans,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse-dot"
              style={{ background: "var(--orange)" }}
            />
            Powered by Claude AI
          </div>

          <h2
            className="text-5xl font-normal leading-tight mb-4"
            style={{ color: "var(--text)", ...serif }}
          >
            Turn excess inventory into{" "}
            <em style={{ color: "var(--orange)", fontStyle: "italic" }}>
              tonight&apos;s best dish
            </em>
          </h2>

          <p
            className="text-sm max-w-md mx-auto leading-relaxed"
            style={{ color: "var(--text-muted)", ...sans }}
          >
            Upload your menu, inventory, and sales data. Get specials that move
            stock creatively, not like clearance items.
          </p>
        </div>

        {/* Upload section */}
        {specials.length === 0 && (
          <div className="mb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {UPLOAD_ZONES.map(({ key, label, sublabel, icon }) => {
                const file = files[key];
                const isDragging = dragging === key;

                const borderColor = file
                  ? "color-mix(in srgb, var(--green) 50%, transparent)"
                  : isDragging
                  ? "var(--orange)"
                  : "var(--border)";
                const bgColor =
                  isDragging ? "var(--surface2)" : "var(--surface)";

                return (
                  <div
                    key={key}
                    onDragOver={(e) => { e.preventDefault(); setDragging(key); }}
                    onDragLeave={() => setDragging(null)}
                    onDrop={(e) => onDrop(key, e)}
                    onClick={() => fileRefs.current[key]?.click()}
                    className="relative cursor-pointer rounded-2xl border p-6 transition-all duration-200 select-none"
                    style={{ background: bgColor, borderColor, borderStyle: "dashed" }}
                    onMouseEnter={(e) => {
                      if (!file && !isDragging) {
                        e.currentTarget.style.borderColor = "var(--orange)";
                        e.currentTarget.style.background = "var(--surface2)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!file && !isDragging) {
                        e.currentTarget.style.borderColor = "var(--border)";
                        e.currentTarget.style.background = "var(--surface)";
                      }
                    }}
                  >
                    <input
                      ref={(el) => { fileRefs.current[key] = el; }}
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={(e) => onInputChange(key, e)}
                    />
                    <div className="flex flex-col items-center text-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: "var(--surface2)" }}
                      >
                        {file ? "✅" : icon}
                      </div>
                      <div>
                        <p
                          className="font-medium text-sm"
                          style={{ color: "var(--text)", ...sans }}
                        >
                          {label}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: "var(--text-muted)", ...sans }}
                        >
                          {sublabel}
                        </p>
                      </div>
                      {file ? (
                        <span
                          className="inline-flex items-center text-xs px-3 py-1 rounded-full max-w-full"
                          style={{
                            background: "var(--surface2)",
                            border: "1px solid var(--border)",
                            color: "var(--green)",
                            ...sans,
                          }}
                        >
                          <span className="truncate max-w-35">{file.name}</span>
                        </span>
                      ) : (
                        <p className="text-xs" style={{ color: "var(--text-dim)", ...sans }}>
                          Drop file or{" "}
                          <span style={{ color: "var(--orange)" }}>browse</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {error && (
              <div
                className="mb-6 text-sm px-4 py-3 rounded-xl text-center"
                style={{
                  background: "color-mix(in srgb, #ef4444 10%, transparent)",
                  border: "1px solid color-mix(in srgb, #ef4444 30%, transparent)",
                  color: "#f87171",
                  ...sans,
                }}
              >
                {error}
              </div>
            )}

            <div className="flex flex-col items-center gap-3">
              <button
                onClick={handleGenerate}
                disabled={!allUploaded || loading}
                className="px-10 py-3.5 rounded-xl font-bold text-base transition-all duration-150 cursor-pointer"
                style={
                  allUploaded && !loading
                    ? { background: "var(--orange)", color: "#fff", ...sans }
                    : { background: "var(--surface2)", color: "var(--text-dim)", cursor: "not-allowed", ...sans }
                }
                onMouseEnter={(e) => {
                  if (allUploaded && !loading)
                    e.currentTarget.style.background = "var(--orange-light)";
                }}
                onMouseLeave={(e) => {
                  if (allUploaded && !loading)
                    e.currentTarget.style.background = "var(--orange)";
                }}
              >
                {loading ? (
                  <span className="flex items-center gap-3">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "✨ Generate Specials"
                )}
              </button>
              {!allUploaded && (
                <p className="text-xs" style={{ color: "var(--text-dim)", ...sans }}>
                  Upload all 3 CSV files to unlock generation
                </p>
              )}
            </div>
          </div>
        )}

        {/* Analysis steps */}
        {(loading || (!loading && visibleSteps === ANALYSIS_STEPS.length && specials.length === 0)) &&
          visibleSteps > 0 && (
            <div className="max-w-sm mx-auto mb-10">
              <div
                className="rounded-2xl p-6"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <p
                  className="text-xs uppercase tracking-widest mb-5"
                  style={{ color: "var(--text-dim)", ...sans }}
                >
                  Analyzing
                </p>
                <div className="space-y-4">
                  {ANALYSIS_STEPS.slice(0, visibleSteps).map((step, i) => {
                    const done = i < visibleSteps - 1;
                    return (
                      <div key={i} className="animate-step flex items-center gap-3">
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            background: done
                              ? "color-mix(in srgb, var(--green) 20%, transparent)"
                              : "transparent",
                            border: done ? "none" : "none",
                          }}
                        >
                          {done ? (
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2.5}
                              viewBox="0 0 24 24"
                              style={{ color: "var(--green)" }}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <span
                              className="w-2 h-2 rounded-full animate-pulse-dot"
                              style={{ background: "var(--orange)" }}
                            />
                          )}
                        </div>
                        <span
                          className="text-sm"
                          style={{
                            color: done ? "var(--text-muted)" : "var(--text)",
                            ...sans,
                          }}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        {/* Results */}
        {specials.length > 0 && (
          <div>
            <div className="text-center mb-12">
              <div
                className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full mb-5"
                style={{
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                  ...sans,
                }}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                  style={{ color: "var(--green)" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {specials.length} specials ready
              </div>
              <h3
                className="text-4xl font-normal mb-2"
                style={{ color: "var(--text)", ...serif }}
              >
                This week&apos;s specials
              </h3>
              <p className="text-sm" style={{ color: "var(--text-muted)", ...sans }}>
                Crafted to move your inventory and delight your guests.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {specials.slice(0, visibleCards).map((special, i) => (
                <div
                  key={i}
                  className="animate-fade-slide rounded-2xl overflow-hidden transition-all duration-200"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    animationDelay: `${i * 80}ms`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor =
                      "color-mix(in srgb, var(--border) 200%, transparent)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border)";
                  }}
                >
                  {/* Top accent bar */}
                  <div
                    className="h-0.75"
                    style={{
                      background: "linear-gradient(to right, var(--orange), var(--gold))",
                    }}
                  />

                  <div className="p-6">
                    {/* Badge + Price row */}
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <span
                        className="inline-flex items-center text-xs font-medium tracking-wide uppercase px-3 py-1 rounded-full"
                        style={{
                          border: "1px solid var(--orange)",
                          color: "var(--orange)",
                          background: "transparent",
                          ...sans,
                        }}
                      >
                        {special.badge}
                      </span>
                      <span
                        className="text-xl font-bold whitespace-nowrap"
                        style={{ color: "var(--green)", ...sans }}
                      >
                        {special.suggested_price}
                      </span>
                    </div>

                    {/* Dish name */}
                    <h4
                      className="text-xl font-normal leading-snug mb-2"
                      style={{ color: "var(--text)", ...serif }}
                    >
                      {special.name}
                    </h4>

                    {/* Description */}
                    <p
                      className="text-sm italic mb-5 line-clamp-2"
                      style={{ color: "var(--text-muted)", ...serif }}
                    >
                      {stripEmDashes(special.description)}
                    </p>

                    {/* Reason pill */}
                    <span
                      className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full"
                      style={{
                        background: "var(--surface2)",
                        border: "1px solid var(--border)",
                        color: "var(--gold)",
                        ...sans,
                      }}
                    >
                      <span
                        className="w-1 h-1 rounded-full shrink-0"
                        style={{ background: "var(--gold)" }}
                      />
                      {special.reason}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                style={{
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                  background: "transparent",
                  ...sans,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--surface)";
                  e.currentTarget.style.color = "var(--text)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--text-muted)";
                }}
              >
                ↩ Generate new specials
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer
        className="mt-20 py-6"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <p
          className="text-center text-xs"
          style={{ color: "var(--text-dim)", ...sans }}
        >
          SpecialSauce — AI-powered weekly specials for restaurants. Built with Claude.
        </p>
      </footer>
    </main>
  );
}
