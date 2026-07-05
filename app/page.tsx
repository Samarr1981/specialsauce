"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { CheckIcon } from "./components/icons";
import { UploadZone, type FileKey } from "./components/UploadZone";
import { SampleDataButton, SampleDataIndicator } from "./components/SampleDataButton";
import { SpecialCard, type Special } from "./components/SpecialCard";
import { AnalysisProgress } from "./components/AnalysisProgress";

const ANALYSIS_STEPS = [
  "Reading the menu",
  "Checking inventory levels",
  "Comparing against this week's sales",
  "Flagging what needs to move",
  "Drafting four specials",
];

interface UploadZoneConfig {
  key: FileKey;
  label: string;
  sublabel: string;
}

const UPLOAD_ZONES: UploadZoneConfig[] = [
  { key: "menu", label: "Menu", sublabel: "Current items and prices" },
  { key: "inventory", label: "Inventory", sublabel: "What's on hand right now" },
  { key: "sales", label: "Sales report", sublabel: "Last seven days of sales" },
];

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
  const [isSample, setIsSample] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  const fileRefs = useRef<Record<FileKey, HTMLInputElement | null>>({
    menu: null,
    inventory: null,
    sales: null,
  });

  const allUploaded = files.menu && files.inventory && files.sales;

  const handleFile = useCallback((key: FileKey, file: File) => {
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      setError("That file isn't a CSV. Please upload a .csv file.");
      return;
    }
    setError(null);
    setIsSample(false);
    setFiles((prev) => ({ ...prev, [key]: file }));
  }, []);

  const loadSample = useCallback(async () => {
    setError(null);
    setLoadingSample(true);
    try {
      const [menuText, inventoryText, salesText] = await Promise.all([
        fetch("/sample-data/menu.csv").then((r) => r.text()),
        fetch("/sample-data/inventory.csv").then((r) => r.text()),
        fetch("/sample-data/sales_report.csv").then((r) => r.text()),
      ]);
      setFiles({
        menu: new File([menuText], "menu.csv", { type: "text/csv" }),
        inventory: new File([inventoryText], "inventory.csv", { type: "text/csv" }),
        sales: new File([salesText], "sales_report.csv", { type: "text/csv" }),
      });
      setIsSample(true);
    } catch {
      setError("Couldn't load the sample data. Please try again.");
    } finally {
      setLoadingSample(false);
    }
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
    formData.append("sample", isSample ? "true" : "false");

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
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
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
    setIsSample(false);
    Object.values(fileRefs.current).forEach((ref) => {
      if (ref) ref.value = "";
    });
  };

  return (
    <main style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}
        className="sticky top-0 z-10"
      >
        <div className="max-w-3xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center shrink-0"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <span
                className="text-sm"
                style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink)" }}
              >
                S
              </span>
            </div>
            <div className="leading-tight">
              <p
                className="text-base"
                style={{ fontFamily: "var(--font-display)", fontWeight: 600, color: "var(--ink)" }}
              >
                SpecialSauce
              </p>
              <p
                className="text-[11px] uppercase tracking-wider mt-0.5"
                style={{ color: "var(--muted)" }}
              >
                Menu planning for operators
              </p>
            </div>
          </div>
          {specials.length > 0 && (
            <button
              onClick={reset}
              className="text-sm px-3 py-1.5 rounded-md transition-colors cursor-pointer"
              style={{ color: "var(--muted)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--ink)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--muted)")}
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="mb-16">
          <p
            className="text-xs uppercase tracking-widest mb-4"
            style={{ color: "var(--muted)" }}
          >
            Weekly specials
          </p>

          <h2
            className="text-4xl md:text-5xl font-normal leading-[1.15] mb-5"
            style={{ color: "var(--ink)", fontFamily: "var(--font-display)" }}
          >
            Turn excess stock into{" "}
            <span style={{ color: "var(--accent)" }}>this week&apos;s menu.</span>
          </h2>

          <p
            className="text-base leading-relaxed max-w-xl"
            style={{ color: "var(--muted)" }}
          >
            Upload your menu, inventory, and sales report. We check what&apos;s
            overstocked against what&apos;s actually selling, then hand back four
            specials your kitchen can run this week.
          </p>
        </div>

        {/* Upload section */}
        {specials.length === 0 && (
          <div className="mb-10">
            <SampleDataButton loadingSample={loadingSample} onLoadSample={loadSample} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {UPLOAD_ZONES.map(({ key, label, sublabel }) => (
                <UploadZone
                  key={key}
                  zoneKey={key}
                  label={label}
                  sublabel={sublabel}
                  file={files[key]}
                  isDragging={dragging === key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(key);
                  }}
                  onDragLeave={() => setDragging(null)}
                  onDrop={(e) => onDrop(key, e)}
                  onClick={() => fileRefs.current[key]?.click()}
                  onInputChange={(e) => onInputChange(key, e)}
                  inputRef={(el) => {
                    fileRefs.current[key] = el;
                  }}
                />
              ))}
            </div>

            <SampleDataIndicator isSample={isSample} />

            {error && (
              <div
                className="mb-6 text-sm px-4 py-3 rounded-xl"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  color: "var(--ink)",
                }}
              >
                {error}
              </div>
            )}

            <div className="flex flex-col items-start gap-3">
              <button
                onClick={handleGenerate}
                disabled={!allUploaded || loading}
                className="px-7 py-3 rounded-md font-medium text-sm transition-colors duration-150 cursor-pointer"
                style={
                  allUploaded && !loading
                    ? { background: "var(--accent)", color: "#fff" }
                    : { background: "var(--border)", color: "var(--muted)", cursor: "not-allowed" }
                }
                onMouseEnter={(e) => {
                  if (allUploaded && !loading)
                    e.currentTarget.style.background = "var(--accent-hover)";
                }}
                onMouseLeave={(e) => {
                  if (allUploaded && !loading)
                    e.currentTarget.style.background = "var(--accent)";
                }}
              >
                {loading ? (
                  <span className="flex items-center gap-3">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Generating
                  </span>
                ) : (
                  "Generate this week's specials"
                )}
              </button>
              {!allUploaded && (
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  Upload all three files to continue.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Analysis steps */}
        {(loading ||
          (!loading && visibleSteps === ANALYSIS_STEPS.length && specials.length === 0)) &&
          visibleSteps > 0 && (
            <AnalysisProgress steps={ANALYSIS_STEPS} visibleSteps={visibleSteps} />
          )}

        {/* Results */}
        {specials.length > 0 && (
          <div>
            <div className="mb-10">
              <div
                className="inline-flex items-center gap-2 text-xs px-2.5 py-1 rounded-md mb-5"
                style={{ border: "1px solid var(--border)", color: "var(--muted)" }}
              >
                <CheckIcon color="var(--accent)" />
                {specials.length} specials ready
              </div>
              <h3
                className="text-3xl font-normal mb-2"
                style={{ color: "var(--ink)", fontFamily: "var(--font-display)" }}
              >
                This week&apos;s specials
              </h3>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Built around what&apos;s overstocked. Ready to put on tonight&apos;s board.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {specials.slice(0, visibleCards).map((special, i) => (
                <SpecialCard key={i} special={special} index={i} />
              ))}
            </div>

            <div className="mt-10">
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer"
                style={{
                  border: "1px solid var(--border)",
                  color: "var(--ink)",
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--surface)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                Generate a new set of specials
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-16 py-6" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="max-w-3xl mx-auto px-6">
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            SpecialSauce. Weekly specials built from your own menu, inventory, and sales data.
          </p>
        </div>
      </footer>
    </main>
  );
}
