import { useState, useEffect, useRef } from "react";
import {
  Upload,
  Download,
  Check,
  AlertCircle,
  RotateCcw,
  Loader2,
  Image as ImageIcon,
  PenTool,
  Type,
} from "lucide-react";
import {
  formatBytes,
  loadImageFromFile,
  downloadBlob,
  resizeAndCompressImage,
} from "../../utils/imageTools";

const PHOTO_QUALITY_OPTIONS = [
  { id: "original", label: "Original HD", mode: "original", minKB: 0, maxKB: 0 },
  { id: "u50", label: "Under 50 KB", mode: "target", minKB: 0, maxKB: 50 },
  { id: "u30", label: "Under 30 KB", mode: "target", minKB: 0, maxKB: 30 },
  { id: "u20", label: "Under 20 KB", mode: "target", minKB: 0, maxKB: 20 },
  { id: "custom", label: "Custom KB", mode: "target", minKB: 20, maxKB: 50 },
];

const PHOTO_SIZE_PRESETS = [
  { id: "orig_dim", label: "Original", sub: "Full HD ratio", keepOriginal: true, w: 0, h: 0 },
  { id: "ssc", label: "SSC Photo", sub: "350 × 450 px", keepOriginal: false, w: 350, h: 450 },
  { id: "rrb", label: "RRB Photo", sub: "320 × 400 px", keepOriginal: false, w: 320, h: 400 },
  { id: "bank", label: "Banking", sub: "200 × 230 px", keepOriginal: false, w: 200, h: 230 },
  { id: "custom_dim", label: "Custom px", sub: "Manual size", keepOriginal: false, w: 400, h: 500 },
];

const SIGN_QUALITY_OPTIONS = [
  { id: "su20", label: "Under 20 KB", mode: "target", minKB: 0, maxKB: 20 },
  { id: "su10", label: "Under 10 KB", mode: "target", minKB: 0, maxKB: 10 },
  { id: "sorig", label: "Original", mode: "original", minKB: 0, maxKB: 0 },
  { id: "scustom", label: "Custom KB", mode: "target", minKB: 5, maxKB: 20 },
];

const SIGN_SIZE_PRESETS = [
  { id: "sign_std", label: "Standard", sub: "300 × 120 px", keepOriginal: false, w: 300, h: 120 },
  { id: "sign_bank", label: "Banking", sub: "140 × 60 px", keepOriginal: false, w: 140, h: 60 },
  { id: "sign_orig", label: "Original", sub: "Full width", keepOriginal: true, w: 0, h: 0 },
  { id: "sign_custom", label: "Custom px", sub: "Manual size", keepOriginal: false, w: 300, h: 100 },
];

function getTodayFormatted() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function ExamResizerTool() {
  const fileInputRef = useRef(null);
  const outputUrlRef = useRef("");

  const [section, setSection] = useState("photo"); // "photo" | "signature"
  const [sourceFile, setSourceFile] = useState(null);
  const [sourceImg, setSourceImg] = useState(null);

  // Photo controls (default: true Original HD)
  const [photoQualityId, setPhotoQualityId] = useState("original");
  const [photoDimId, setPhotoDimId] = useState("orig_dim");
  const [photoW, setPhotoW] = useState(350);
  const [photoH, setPhotoH] = useState(450);
  const [photoMinKB, setPhotoMinKB] = useState(20);
  const [photoMaxKB, setPhotoMaxKB] = useState(50);
  const [photoFit, setPhotoFit] = useState("cover");
  const [stampEnabled, setStampEnabled] = useState(false);
  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState(getTodayFormatted);

  // Signature controls (default: clean crisp standard signature)
  const [signQualityId, setSignQualityId] = useState("su20");
  const [signDimId, setSignDimId] = useState("sign_std");
  const [signW, setSignW] = useState(300);
  const [signH, setSignH] = useState(120);
  const [signMinKB, setSignMinKB] = useState(5);
  const [signMaxKB, setSignMaxKB] = useState(20);
  const [cleanWhiteBg, setCleanWhiteBg] = useState(true);
  const [inkStrength, setInkStrength] = useState("normal");

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [outputUrl, setOutputUrl] = useState("");

  const clearImage = () => {
    setSourceFile(null);
    setSourceImg(null);
    setResult(null);
    setError("");
    if (outputUrlRef.current) {
      URL.revokeObjectURL(outputUrlRef.current);
      outputUrlRef.current = "";
    }
    setOutputUrl("");
  };

  const switchSection = (next) => {
    if (next === section) return;
    setSection(next);
    clearImage();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setError("");
      const img = await loadImageFromFile(file);
      setSourceFile(file);
      setSourceImg(img);
    } catch (err) {
      setError(err?.message || "Could not read image.");
    }
  };

  const isPhoto = section === "photo";
  const activePhotoQ =
    PHOTO_QUALITY_OPTIONS.find((q) => q.id === photoQualityId) ||
    PHOTO_QUALITY_OPTIONS[0];
  const activePhotoDim =
    PHOTO_SIZE_PRESETS.find((d) => d.id === photoDimId) || PHOTO_SIZE_PRESETS[0];

  const activeSignQ =
    SIGN_QUALITY_OPTIONS.find((q) => q.id === signQualityId) ||
    SIGN_QUALITY_OPTIONS[0];
  const activeSignDim =
    SIGN_SIZE_PRESETS.find((d) => d.id === signDimId) || SIGN_SIZE_PRESETS[0];

  useEffect(() => {
    if (!sourceImg) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setProcessing(true);
      setError("");
      try {
        const res = isPhoto
          ? await resizeAndCompressImage({
              sourceFile,
              img: sourceImg,
              keepOriginalSize: activePhotoDim.keepOriginal,
              qualityMode: activePhotoQ.mode,
              targetWidth: activePhotoDim.id === "custom_dim" ? photoW : activePhotoDim.w,
              targetHeight: activePhotoDim.id === "custom_dim" ? photoH : activePhotoDim.h,
              fitMode: photoFit,
              cleanWhiteBg: false,
              stampEnabled,
              stampName,
              stampDate,
              minKB: activePhotoQ.id === "custom" ? photoMinKB : activePhotoQ.minKB,
              maxKB: activePhotoQ.id === "custom" ? photoMaxKB : activePhotoQ.maxKB,
            })
          : await resizeAndCompressImage({
              sourceFile,
              img: sourceImg,
              keepOriginalSize: activeSignDim.keepOriginal,
              qualityMode: activeSignQ.mode,
              targetWidth: activeSignDim.id === "sign_custom" ? signW : activeSignDim.w,
              targetHeight: activeSignDim.id === "sign_custom" ? signH : activeSignDim.h,
              fitMode: "contain",
              cleanWhiteBg,
              inkStrength,
              stampEnabled: false,
              minKB: activeSignQ.id === "scustom" ? signMinKB : activeSignQ.minKB,
              maxKB: activeSignQ.id === "scustom" ? signMaxKB : activeSignQ.maxKB,
            });

        if (cancelled) return;

        const nextUrl = URL.createObjectURL(res.blob);
        if (outputUrlRef.current) {
          URL.revokeObjectURL(outputUrlRef.current);
        }
        outputUrlRef.current = nextUrl;
        setResult(res);
        setOutputUrl(nextUrl);
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Processing failed.");
        }
      } finally {
        if (!cancelled) setProcessing(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    isPhoto,
    sourceFile,
    sourceImg,
    activePhotoQ.id,
    activePhotoQ.mode,
    activePhotoQ.minKB,
    activePhotoQ.maxKB,
    activePhotoDim.id,
    activePhotoDim.keepOriginal,
    activePhotoDim.w,
    activePhotoDim.h,
    photoW,
    photoH,
    photoMinKB,
    photoMaxKB,
    photoFit,
    stampEnabled,
    stampName,
    stampDate,
    activeSignQ.id,
    activeSignQ.mode,
    activeSignQ.minKB,
    activeSignQ.maxKB,
    activeSignDim.id,
    activeSignDim.keepOriginal,
    activeSignDim.w,
    activeSignDim.h,
    signW,
    signH,
    signMinKB,
    signMaxKB,
    cleanWhiteBg,
    inkStrength,
  ]);

  useEffect(() => {
    return () => {
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    };
  }, []);

  const handleDownload = () => {
    if (!result?.blob) return;
    const baseName = (sourceFile?.name || section)
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "_");
    const mime = result.blob.type || "image/jpeg";
    const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
    const kbLabel = Math.round(result.size / 1024);
    downloadBlob(
      result.blob,
      `${baseName}-${result.width}x${result.height}-${kbLabel}kb.${ext}`
    );
  };

  const activeMaxKB = isPhoto
    ? activePhotoQ.id === "custom"
      ? photoMaxKB
      : activePhotoQ.maxKB
    : activeSignQ.id === "scustom"
    ? signMaxKB
    : activeSignQ.maxKB;

  const activeMinKB = isPhoto
    ? activePhotoQ.id === "custom"
      ? photoMinKB
      : activePhotoQ.minKB
    : activeSignQ.id === "scustom"
    ? signMinKB
    : activeSignQ.minKB;

  return (
    <div className="space-y-6">
      {/* Top Separate Mode Switcher: Photo vs Signature */}
      <div className="flex justify-start">
        <div className="inline-flex p-1 rounded-2xl bg-white border border-[#E7E2D8] shadow-[0_2px_10px_rgba(25,24,21,0.04)]">
          <button
            type="button"
            onClick={() => switchSection("photo")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer ${
              isPhoto
                ? "bg-[#191815] text-white shadow-sm"
                : "text-[#6B665C] hover:text-[#191815]"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Photo</span>
          </button>

          <button
            type="button"
            onClick={() => switchSection("signature")}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer ${
              !isPhoto
                ? "bg-[#191815] text-white shadow-sm"
                : "text-[#6B665C] hover:text-[#191815]"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Signature</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Upload & Preview */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl border border-[#E7E2D8] shadow-[0_8px_30px_rgba(25,24,21,0.045)] p-5 sm:p-6 min-h-[380px] flex flex-col items-center justify-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {!sourceImg ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[320px] rounded-2xl border-2 border-dashed border-[#DFD8CB] hover:border-[#B88A44] bg-[#FAF9F6] hover:bg-[#F5F1E8] transition-all flex flex-col items-center justify-center p-7 text-center cursor-pointer"
              >
                <div className="w-13 h-13 rounded-2xl bg-[#F2E9D8] border border-[#E4D4B4] flex items-center justify-center mb-4">
                  <Upload className="w-5 h-5 text-[#9A6F2E]" />
                </div>
                <p className="font-serif text-xl text-[#191815] mb-1">
                  {isPhoto ? "Upload Photo" : "Upload Signature"}
                </p>
                <p className="text-xs text-[#7D776C] max-w-xs mb-6">
                  {isPhoto
                    ? "Starts in Original HD quality."
                    : "Clean white background applied automatically."}
                </p>
                <span className="px-6 py-2.5 rounded-full bg-[#191815] text-white text-xs font-semibold tracking-wide">
                  {isPhoto ? "Choose Photo" : "Choose Signature"}
                </span>
              </button>
            ) : (
              <div className="w-full space-y-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#6B665C] truncate max-w-[75%]">
                    {sourceFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="text-[#6B665C] hover:text-[#191815] inline-flex items-center gap-1 font-medium cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" /> Change
                  </button>
                </div>

                <div className="w-full rounded-2xl bg-[#F3F0E9] border border-[#E7E2D8] p-5 flex items-center justify-center min-h-[240px] relative overflow-hidden">
                  {processing && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-10">
                      <Loader2 className="w-6 h-6 text-[#B88A44] animate-spin" />
                    </div>
                  )}
                  {outputUrl && (
                    <img
                      src={outputUrl}
                      alt="Output preview"
                      className="max-h-[280px] max-w-full rounded-md bg-white border border-[#E2DDD2] shadow-[0_12px_28px_rgba(25,24,21,0.08)] object-contain"
                    />
                  )}
                </div>

                {result && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E2D8] py-2.5 px-2">
                        <p className="text-[10px] uppercase tracking-wider text-[#938D80]">
                          Original
                        </p>
                        <p className="text-xs font-semibold text-[#191815] mt-0.5">
                          {formatBytes(sourceFile?.size)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F7EFE0] border border-[#E2CFA8] py-2.5 px-2">
                        <p className="text-[10px] uppercase tracking-wider text-[#9A6F2E]">
                          Output
                        </p>
                        <p className="text-xs font-bold text-[#7C561E] mt-0.5">
                          {formatBytes(result.size)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E2D8] py-2.5 px-2">
                        <p className="text-[10px] uppercase tracking-wider text-[#938D80]">
                          Pixels
                        </p>
                        <p className="text-xs font-semibold text-[#191815] mt-0.5">
                          {result.width}×{result.height}
                        </p>
                      </div>
                    </div>

                    {/* Minimal Status Pill */}
                    {result.status === "original" ? (
                      <p className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Original HD</span>
                      </p>
                    ) : result.status === "ok" ? (
                      <p className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Ready ·{" "}
                          {activeMinKB > 0
                            ? `${activeMinKB}–${activeMaxKB} KB`
                            : `Under ${activeMaxKB} KB`}
                        </span>
                      </p>
                    ) : result.status === "below" ? (
                      <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Below {activeMinKB} KB</span>
                      </p>
                    ) : (
                      <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Exceeds {activeMaxKB} KB</span>
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={processing}
                      className="w-full py-3.5 px-5 rounded-2xl bg-[#191815] hover:bg-[#2C2A25] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {result.status === "original"
                          ? `Download HD (${formatBytes(result.size)})`
                          : `Download (${formatBytes(result.size)})`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {/* RIGHT: Mode-Specific Controls */}
        <div className="lg:col-span-6 space-y-5">
          {isPhoto ? (
            <>
              {/* PHOTO 1: File Quality */}
              <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-3.5">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
                  1. Quality &amp; File Size
                </label>

                <div className="flex flex-wrap gap-2">
                  {PHOTO_QUALITY_OPTIONS.map((opt) => {
                    const active = photoQualityId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPhotoQualityId(opt.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? "bg-[#191815] border-[#191815] text-white shadow-sm"
                            : "bg-[#FAF9F6] border-[#E7E2D8] text-[#4C4840] hover:border-[#B88A44]/60"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {photoQualityId === "custom" && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Min KB
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={5000}
                        value={photoMinKB}
                        onChange={(e) => setPhotoMinKB(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Max KB
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={5000}
                        value={photoMaxKB}
                        onChange={(e) => setPhotoMaxKB(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* PHOTO 2: Dimensions */}
              <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-3.5">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
                  2. Dimensions
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PHOTO_SIZE_PRESETS.map((dim) => {
                    const active = photoDimId === dim.id;
                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => {
                          setPhotoDimId(dim.id);
                          if (dim.w > 0) setPhotoW(dim.w);
                          if (dim.h > 0) setPhotoH(dim.h);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#B88A44] bg-[#F7EFE0] text-[#191815]"
                            : "border-[#E7E2D8] bg-[#FAF9F6] text-[#4C4840] hover:border-[#C9B99B]"
                        }`}
                      >
                        <p className="text-xs font-semibold">{dim.label}</p>
                        <p className="text-[10px] text-[#7D776C] mt-0.5">{dim.sub}</p>
                      </button>
                    );
                  })}
                </div>

                {photoDimId === "custom_dim" && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Width (px)
                      </label>
                      <input
                        type="number"
                        min={50}
                        max={4000}
                        value={photoW}
                        onChange={(e) => setPhotoW(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Height (px)
                      </label>
                      <input
                        type="number"
                        min={50}
                        max={4000}
                        value={photoH}
                        onChange={(e) => setPhotoH(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                  </div>
                )}

                {!activePhotoDim.keepOriginal && (
                  <div className="pt-1">
                    <div className="inline-flex p-1 rounded-full bg-[#F3F0E9] border border-[#E7E2D8]">
                      {[
                        { id: "cover", label: "Fill / Crop" },
                        { id: "contain", label: "Fit Full" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPhotoFit(m.id)}
                          className={`px-3.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                            photoFit === m.id
                              ? "bg-[#191815] text-white"
                              : "text-[#6B665C] hover:text-[#191815]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* PHOTO 3: Optional Name & Date Strip */}
              <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
                    <Type className="w-3.5 h-3.5 text-[#B88A44]" />
                    <span>3. Name &amp; Date Strip</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStampEnabled((v) => !v)}
                    className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      stampEnabled
                        ? "bg-[#191815] text-white"
                        : "bg-[#F3F0E9] border border-[#E7E2D8] text-[#6B665C]"
                    }`}
                  >
                    {stampEnabled ? "ON" : "OFF"}
                  </button>
                </div>

                {stampEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={stampName}
                        onChange={(e) => setStampName(e.target.value)}
                        placeholder="RAHUL SHARMA"
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] uppercase outline-none placeholder:normal-case placeholder:text-[#A9A294]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Date (DOP)
                      </label>
                      <input
                        type="text"
                        value={stampDate}
                        onChange={(e) => setStampDate(e.target.value)}
                        placeholder="DD-MM-YYYY"
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none placeholder:text-[#A9A294]"
                      />
                    </div>
                  </div>
                )}
              </section>
            </>
          ) : (
            <>
              {/* SIGNATURE 1: Dimensions */}
              <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-3.5">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
                  1. Signature Size
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  {SIGN_SIZE_PRESETS.map((dim) => {
                    const active = signDimId === dim.id;
                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => {
                          setSignDimId(dim.id);
                          if (dim.w > 0) setSignW(dim.w);
                          if (dim.h > 0) setSignH(dim.h);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#B88A44] bg-[#F7EFE0] text-[#191815]"
                            : "border-[#E7E2D8] bg-[#FAF9F6] text-[#4C4840] hover:border-[#C9B99B]"
                        }`}
                      >
                        <p className="text-xs font-semibold">{dim.label}</p>
                        <p className="text-[10px] text-[#7D776C] mt-0.5">{dim.sub}</p>
                      </button>
                    );
                  })}
                </div>

                {signDimId === "sign_custom" && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Width (px)
                      </label>
                      <input
                        type="number"
                        min={50}
                        max={2000}
                        value={signW}
                        onChange={(e) => setSignW(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Height (px)
                      </label>
                      <input
                        type="number"
                        min={40}
                        max={2000}
                        value={signH}
                        onChange={(e) => setSignH(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* SIGNATURE 2: File Size */}
              <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-3.5">
                <label className="block text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
                  2. File Size
                </label>

                <div className="flex flex-wrap gap-2">
                  {SIGN_QUALITY_OPTIONS.map((opt) => {
                    const active = signQualityId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSignQualityId(opt.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? "bg-[#191815] border-[#191815] text-white shadow-sm"
                            : "bg-[#FAF9F6] border-[#E7E2D8] text-[#4C4840] hover:border-[#B88A44]/60"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {signQualityId === "scustom" && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Min KB
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={signMinKB}
                        onChange={(e) => setSignMinKB(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#7D776C] mb-1">
                        Max KB
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={1000}
                        value={signMaxKB}
                        onChange={(e) => setSignMaxKB(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#B88A44] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* SIGNATURE 3: Paper Cleanup & Ink Contrast */}
              <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
                    3. Clean White Background
                  </span>
                  <button
                    type="button"
                    onClick={() => setCleanWhiteBg((v) => !v)}
                    className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      cleanWhiteBg
                        ? "bg-[#191815] text-white"
                        : "bg-[#F3F0E9] border border-[#E7E2D8] text-[#6B665C]"
                    }`}
                  >
                    {cleanWhiteBg ? "ON" : "OFF"}
                  </button>
                </div>

                {cleanWhiteBg && (
                  <div className="space-y-2">
                    <span className="block text-[10px] uppercase tracking-wider text-[#938D80]">
                      Ink Darkness
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "soft", label: "Soft" },
                        { id: "normal", label: "Normal" },
                        { id: "dark", label: "Dark" },
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setInkStrength(lvl.id)}
                          className={`py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                            inkStrength === lvl.id
                              ? "border-[#B88A44] bg-[#F7EFE0] text-[#191815]"
                              : "border-[#E7E2D8] bg-[#FAF9F6] text-[#6B665C]"
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}