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
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F97316] flex items-center justify-center">
              <span className="text-white text-lg">🔥</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none">SpecialSauce</h1>
              <p className="text-xs text-[#F97316] font-medium mt-0.5">AI-Powered Weekly Specials</p>
            </div>
          </div>
          {specials.length > 0 && (
            <button
              onClick={reset}
              className="text-sm text-gray-500 hover:text-gray-800 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-14">
        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 border border-gray-200 text-gray-500 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] animate-pulse-dot" />
            Powered by Claude AI
          </div>
          <h2 className="text-5xl font-bold text-gray-900 leading-tight mb-4 tracking-tight">
            Turn excess inventory into{" "}
            <span className="text-[#F97316]">tonight&apos;s best dish</span>
          </h2>
          <p className="text-base text-gray-400 max-w-lg mx-auto leading-relaxed">
            Upload your menu, inventory, and sales data. Get specials that move stock creatively, not like clearance items.
          </p>
        </div>

        {/* Upload section */}
        {specials.length === 0 && (
          <div className="mb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {UPLOAD_ZONES.map(({ key, label, sublabel, icon }) => {
                const file = files[key];
                const isDragging = dragging === key;
                return (
                  <div
                    key={key}
                    onDragOver={(e) => { e.preventDefault(); setDragging(key); }}
                    onDragLeave={() => setDragging(null)}
                    onDrop={(e) => onDrop(key, e)}
                    onClick={() => fileRefs.current[key]?.click()}
                    className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-6 transition-all duration-200 select-none bg-white
                      ${file
                        ? "border-green-400"
                        : isDragging
                        ? "border-[#F97316] bg-orange-50 scale-[1.02]"
                        : "border-[#F97316]/30 hover:border-[#F97316]/60 hover:bg-orange-50/40"
                      }`}
                  >
                    <input
                      ref={(el) => { fileRefs.current[key] = el; }}
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={(e) => onInputChange(key, e)}
                    />
                    <div className="flex flex-col items-center text-center gap-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl
                        ${file ? "bg-green-50" : "bg-gray-50"}`}>
                        {file ? "✅" : icon}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>
                      </div>
                      {file ? (
                        <span className="inline-flex items-center bg-green-50 text-green-700 text-xs font-medium px-3 py-1 rounded-full border border-green-200 max-w-full">
                          <span className="truncate max-w-35">{file.name}</span>
                        </span>
                      ) : (
                        <p className="text-xs text-gray-400">
                          Drop file or <span className="text-[#F97316] font-medium">browse</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl text-center">
                {error}
              </div>
            )}

            <div className="flex flex-col items-center gap-3">
              <button
                onClick={handleGenerate}
                disabled={!allUploaded || loading}
                className={`px-10 py-3.5 rounded-xl font-bold text-base transition-all duration-150
                  ${allUploaded && !loading
                    ? "bg-[#F97316] text-white hover:bg-orange-600 active:scale-[0.98] cursor-pointer shadow-sm hover:shadow-md"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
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
                <p className="text-xs text-gray-400">
                  Upload all 3 CSV files to unlock generation
                </p>
              )}
            </div>
          </div>
        )}

        {/* Analysis steps */}
        {(loading || (!loading && visibleSteps === ANALYSIS_STEPS.length && specials.length === 0)) && visibleSteps > 0 && (
          <div className="max-w-sm mx-auto mb-10">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">
                Analyzing
              </p>
              <div className="space-y-3.5">
                {ANALYSIS_STEPS.slice(0, visibleSteps).map((step, i) => (
                  <div key={i} className="animate-step flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0
                      ${i < visibleSteps - 1 ? "bg-green-100 text-green-600" : "bg-orange-100"}`}>
                      {i < visibleSteps - 1 ? (
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-[#F97316] animate-pulse-dot" />
                      )}
                    </div>
                    <span className={`text-sm ${i < visibleSteps - 1 ? "text-gray-400" : "text-gray-700 font-medium"}`}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {specials.length > 0 && (
          <div>
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 border border-gray-200 text-gray-500 text-xs font-medium px-3 py-1.5 rounded-full mb-4">
                <svg className="w-3.5 h-3.5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {specials.length} specials ready
              </div>
              <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
                This week&apos;s specials 🎉
              </h3>
              <p className="text-gray-400 text-sm mt-2">Crafted to move your inventory and delight your guests.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {specials.slice(0, visibleCards).map((special, i) => (
                <div
                  key={i}
                  className="animate-fade-slide bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="h-1 bg-linear-to-r from-[#F97316] to-red-500" />
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <span className="inline-flex items-center bg-[#F97316] text-white text-xs font-semibold px-3 py-1 rounded-full">
                        {special.badge}
                      </span>
                      <span className="text-xl font-bold text-green-600 whitespace-nowrap">
                        {special.suggested_price}
                      </span>
                    </div>

                    <h4 className="text-xl font-bold text-gray-900 leading-snug mb-1.5">
                      {special.name}
                    </h4>

                    <p className="text-gray-500 italic text-sm mb-4 truncate">
                      {stripEmDashes(special.description)}
                    </p>

                    <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-xs font-medium px-3 py-1 rounded-full">
                      <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
                      {special.reason}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <button
                onClick={reset}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 hover:border-gray-300 transition-colors cursor-pointer"
              >
                ↩ Generate new specials
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-20 border-t border-gray-100 py-6">
        <p className="text-center text-xs text-gray-300">
          SpecialSauce — AI-powered weekly specials for restaurants. Built with Claude.
        </p>
      </footer>
    </main>
  );
}
