import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  Upload,
  Download,
  ArrowUp,
  ArrowDown,
  Trash2,
  FileText,
  Loader2,
  MessageCircle,
  X,
} from "lucide-react";
import {
  formatBytes,
  buildPdfFromImages,
  downloadBlob,
  shareOrOpenWhatsApp,
  isInAppBrowser,
} from "../../utils/pdfAndShare";

// Optional studio WhatsApp number (set VITE_STUDIO_WHATSAPP in .env if desired)
const STUDIO_WHATSAPP = import.meta.env?.VITE_STUDIO_WHATSAPP || "";

const SIZE_CAPS = [
  { id: "0", label: "No Limit", kb: 0 },
  { id: "500", label: "Under 500 KB", kb: 500 },
  { id: "200", label: "Under 200 KB", kb: 200 },
];

export default function JpgToPdfTool() {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [pageSize, setPageSize] = useState("a4");
  const [capId, setCapId] = useState("0");
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");
  const [pdfResult, setPdfResult] = useState(null);
  const [showStudioCta, setShowStudioCta] = useState(false);
  const [shareNote, setShareNote] = useState("");

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [items]);

  const handleFiles = (e) => {
    const picked = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    e.target.value = "";
    if (!picked.length) return;

    setError("");
    setPdfResult(null);
    const next = picked.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const moveItem = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    setPdfResult(null);
    setItems((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      copy.splice(target, 0, removed);
      return copy;
    });
  };

  const removeItem = (id) => {
    setPdfResult(null);
    setItems((prev) => {
      const found = prev.find((x) => x.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((x) => x.id !== id);
    });
  };

  const selectedCap = SIZE_CAPS.find((c) => c.id === capId) || SIZE_CAPS[0];

  const generatePdf = async () => {
    if (!items.length) return null;
    setBuilding(true);
    setError("");
    try {
      const res = await buildPdfFromImages(
        items.map((x) => x.file),
        { pageSize, maxKB: selectedCap.kb }
      );
      setPdfResult(res);
      setShowStudioCta(true);
      return res;
    } catch (err) {
      setError(err?.message || "Could not create PDF.");
      return null;
    } finally {
      setBuilding(false);
    }
  };

  const handleDownload = async () => {
    const res = pdfResult || (await generatePdf());
    if (!res?.blob) return;
    downloadBlob(res.blob, `shree-shyam-merged-${res.pageCount}pages.pdf`);
  };

  const handleWhatsApp = async () => {
    const res = pdfResult || (await generatePdf());
    const filename = `shree-shyam-merged-${items.length}pages.pdf`;
    // const msg = `Hi Shree Shyam Photo Studio, I merged ${items.length} photo(s) into a PDF for printing/checking.`;
    const out = await shareOrOpenWhatsApp({
      blob: res?.blob,
      filename,
      phoneDigits: STUDIO_WHATSAPP,
      message: "",
      preferDirectNumber: false,
    });
    if (out.method === "wa-link") {
      setShareNote("PDF ready — attach the downloaded PDF in WhatsApp.");
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => inputRef.current?.click()}
        className="w-full rounded-2xl border-2 border-dashed border-[#DFD8CB] hover:border-[#14533D]/45 bg-white/95 px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0 text-left">
          <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] flex items-center justify-center shrink-0">
            <Upload className="w-4 h-4 text-[#191815]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#191815] truncate">
              Select photos to merge into PDF
            </p>
            <p className="text-[10px] text-[#7D776C] truncate">
              Runs privately in browser · Reorder pages before export
            </p>
          </div>
        </div>
        <span className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#191815] text-white text-xs font-semibold">
          Add Photos
        </span>
      </motion.button>

      {isInAppBrowser() && (
        <p className="text-[11px] text-[#7C561E] bg-[#F7EFE0] border border-[#E6D6B7] rounded-2xl px-3.5 py-2">
          In-app browser detected: if download pauses, use WhatsApp Share or open in Chrome.
        </p>
      )}

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      {/* Options */}
      <div className="bg-white/95 border border-[#E5E0D5] rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-[#5C574D]">Page Layout</span>
          <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
            {[
              { id: "a4", label: "A4 Portrait" },
              { id: "fit", label: "Fit Image" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPageSize(opt.id);
                  setPdfResult(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  pageSize === opt.id ? "bg-white text-[#191815] shadow-xs" : "text-[#6B665C]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold text-[#5C574D]">Size Cap</span>
          <div className="flex flex-wrap gap-1.5">
            {SIZE_CAPS.map((cap) => (
              <button
                key={cap.id}
                type="button"
                onClick={() => {
                  setCapId(cap.id);
                  setPdfResult(null);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                  capId === cap.id
                    ? "bg-[#191815] border-[#191815] text-white"
                    : "bg-[#FAF9F6] border-[#E5E0D5] text-[#4C4840]"
                }`}
              >
                {cap.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Pages List */}
      {items.length > 0 && (
        <div className="bg-white/95 border border-[#E5E0D5] rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#191815] inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#14533D]" />
              {items.length} Page(s) Ready
            </span>
            {pdfResult && (
              <span className="text-[#6B665C] tabular-nums">
                PDF: {formatBytes(pdfResult.size)}
                {!pdfResult.withinCap ? " (above cap)" : ""}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl bg-[#FAF9F6] border border-[#E5E0D5] p-2 space-y-2"
              >
                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-[#EAE5DC]">
                  <img
                    src={item.previewUrl}
                    alt={`Page ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-1 px-0.5">
                  <span className="text-[10px] font-semibold text-[#5C574D]">
                    #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded-lg bg-white border border-[#E5E0D5] disabled:opacity-35 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="p-1 rounded-lg bg-white border border-[#E5E0D5] disabled:opacity-35 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="p-1 rounded-lg bg-white border border-[#E5E0D5] text-red-600 cursor-pointer"
                      aria-label="Remove page"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {shareNote && (
            <p className="text-xs text-[#14533D] bg-[#EAF5F0] border border-[#B9DEC9] rounded-xl px-3.5 py-2">
              {shareNote}
            </p>
          )}

          {showStudioCta && (
            <div className="rounded-2xl bg-[#FAF9F6] border border-[#E2DDD2] p-3.5 flex items-center justify-between gap-3">
              <p className="text-xs text-[#4C4840]">
                Need same-day printout at <strong className="text-[#191815]">Shree Shyam Photo Studio</strong>? Walk in or send via WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => setShowStudioCta(false)}
                className="p-1 text-[#7D776C] hover:text-[#191815] cursor-pointer"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sticky Bottom Download + WhatsApp Bar */}
      {items.length > 0 &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed bottom-0 inset-x-0 z-40 bg-white/92 backdrop-blur-xl border-t border-[#E2DDD2] shadow-[0_-10px_32px_rgba(25,24,21,0.1)] px-3.5 sm:px-6 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="max-w-5xl mx-auto grid grid-cols-12 gap-2.5">
              <button
                type="button"
                onClick={handleWhatsApp}
                disabled={building}
                className="col-span-5 py-3 px-3 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(37,211,102,0.3)] cursor-pointer disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">Send on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleDownload}
                disabled={building}
                className="col-span-7 py-3 px-4 rounded-2xl bg-[#14533D] hover:bg-[#0F3F2E] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(20,83,61,0.28)] cursor-pointer disabled:opacity-50"
              >
                {building ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" />
                )}
                <span>
                  Download PDF ({items.length}{" "}
                  {pdfResult ? `· ${formatBytes(pdfResult.size)}` : "pages"})
                </span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}