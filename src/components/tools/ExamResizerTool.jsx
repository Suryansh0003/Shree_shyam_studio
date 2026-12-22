import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {ReactCrop} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  Upload,
  Download,
  Check,
  AlertCircle,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  Loader2,
  Crop,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  X,
  Sun,
  Contrast,
} from "lucide-react";
import {
  formatBytes,
  loadImageFromFile,
  downloadBlob,
  resizeAndCompressImage,
} from "../../utils/imageTools";
import { shareOrOpenWhatsApp } from "../../utils/pdfAndShare";

const STUDIO_WHATSAPP = import.meta.env?.VITE_STUDIO_WHATSAPP || "919993160350";

const QUALITY_OPTIONS = [
  { id: "original", label: "Original HD", mode: "original", minKB: 0, maxKB: 0 },
  { id: "u50", label: "50 KB", mode: "target", minKB: 0, maxKB: 50 },
  { id: "u30", label: "30 KB", mode: "target", minKB: 0, maxKB: 30 },
  { id: "u20", label: "20 KB", mode: "target", minKB: 0, maxKB: 20 },
  { id: "u10", label: "10 KB", mode: "target", minKB: 0, maxKB: 10 },
  { id: "custom", label: "Custom", mode: "target", minKB: 10, maxKB: 50 },
];

const SIZE_PRESETS = [
  { id: "orig_dim", label: "Original", keepOriginal: true, w: 0, h: 0, isSign: false },
  { id: "ssc", label: "SSC (350×450)", keepOriginal: false, w: 350, h: 450, isSign: false },
  { id: "rrb", label: "RRB (320×400)", keepOriginal: false, w: 320, h: 400, isSign: false },
  { id: "bank", label: "Banking (200×230)", keepOriginal: false, w: 200, h: 230, isSign: false },
  { id: "sign_std", label: "Sign Std (300×120)", keepOriginal: false, w: 300, h: 120, isSign: true },
  { id: "sign_bank", label: "Sign Bank (140×60)", keepOriginal: false, w: 140, h: 60, isSign: true },
  { id: "custom_dim", label: "Custom", keepOriginal: false, w: 400, h: 500, isSign: false },
];

const BG_SWATCHES = [
  { id: "#FFFFFF", label: "White" },
  { id: "#F3F4F6", label: "Light Gray" },
  { id: "#DCEBFF", label: "Soft Blue" },
];

const FORMAT_OPTIONS = [
  { id: "image/jpeg", label: "JPG" },
  { id: "image/webp", label: "WEBP" },
  { id: "image/png", label: "PNG" },
];

function getTodayFormatted() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function loadImgFromDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not apply crop."));
    img.src = dataUrl;
  });
}

export default function ExamResizerTool() {
  const fileInputRef = useRef(null);
  const cropImgRef = useRef(null);
  const outputUrlRef = useRef("");
  const sourceUrlRef = useRef("");

  const [sourceFile, setSourceFile] = useState(null);
  const [originalImg, setOriginalImg] = useState(null);
  const [workingImg, setWorkingImg] = useState(null);
  const [workingUrl, setWorkingUrl] = useState("");
  const [isCropped, setIsCropped] = useState(false);

  // Smooth 4-side crop state
  const [isCropping, setIsCropping] = useState(false);
  const [crop, setCrop] = useState({ unit: "%", x: 5, y: 5, width: 90, height: 90 });
  const [completedCrop, setCompletedCrop] = useState(null);

  const [showMore, setShowMore] = useState(false);
  const [qualityId, setQualityId] = useState("original");
  const [dimId, setDimId] = useState("orig_dim");
  const [customW, setCustomW] = useState(350);
  const [customH, setCustomH] = useState(450);
  const [minKB, setMinKB] = useState(10);
  const [maxKB, setMaxKB] = useState(50);
  const [fitMode, setFitMode] = useState("cover");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [borderStyle, setBorderStyle] = useState("none");
  const [outputFormat, setOutputFormat] = useState("image/jpeg");

  // Signature clean white BG options
  const [cleanWhiteBg, setCleanWhiteBg] = useState(false);
  const [inkStrength, setInkStrength] = useState("normal");
  const [inkColor, setInkColor] = useState("black");

  // Name & Date strip
  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState(getTodayFormatted);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [outputUrl, setOutputUrl] = useState("");

  const hasStamp = stampName.trim().length > 0;
  const activeQ = QUALITY_OPTIONS.find((q) => q.id === qualityId) || QUALITY_OPTIONS[0];
  const activeDim = SIZE_PRESETS.find((d) => d.id === dimId) || SIZE_PRESETS[0];

  const targetW = activeDim.id === "custom_dim" ? Number(customW) || 400 : activeDim.w;
  const targetH = activeDim.id === "custom_dim" ? Number(customH) || 500 : activeDim.h;

  const extraCount = [
    brightness !== 100,
    contrast !== 100,
    rotation !== 0,
    flipH,
    borderStyle !== "none",
    outputFormat !== "image/jpeg",
    bgColor !== "#FFFFFF",
    cleanWhiteBg,
  ].filter(Boolean).length;

  const resetExtras = () => {
    setBrightness(100);
    setContrast(100);
    setRotation(0);
    setFlipH(false);
    setBorderStyle("none");
    setOutputFormat("image/jpeg");
    setBgColor("#FFFFFF");
    setFitMode(activeDim.isSign ? "contain" : "cover");
    setCleanWhiteBg(false);
    setInkStrength("normal");
    setInkColor("black");
  };

  const clearImage = () => {
    setSourceFile(null);
    setOriginalImg(null);
    setWorkingImg(null);
    setIsCropped(false);
    setIsCropping(false);
    setCompletedCrop(null);
    setResult(null);
    setError("");
    if (outputUrlRef.current) {
      URL.revokeObjectURL(outputUrlRef.current);
      outputUrlRef.current = "";
    }
    if (sourceUrlRef.current) {
      URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = "";
    }
    setOutputUrl("");
    setWorkingUrl("");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setError("");
      const img = await loadImageFromFile(file);
      const nextSrcUrl = URL.createObjectURL(file);
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = nextSrcUrl;

      setSourceFile(file);
      setOriginalImg(img);
      setWorkingImg(img);
      setWorkingUrl(nextSrcUrl);
      setIsCropped(false);
      setIsCropping(false);
      setCompletedCrop(null);
      setRotation(0);
      setFlipH(false);
    } catch (err) {
      setError(err?.message || "Could not read image.");
    }
  };

  const handleSelectDim = (dim) => {
    setDimId(dim.id);
    if (dim.w > 0) setCustomW(dim.w);
    if (dim.h > 0) setCustomH(dim.h);
    if (dim.id === "custom_dim") setShowMore(true);

    if (dim.isSign) {
      setFitMode("contain");
      setCleanWhiteBg(true);
      if (qualityId === "original") setQualityId("u20");
    } else {
      setFitMode("cover");
      setCleanWhiteBg(false);
    }
  };

  const startCropping = () => {
    setCrop({ unit: "%", x: 5, y: 5, width: 90, height: 90 });
    setCompletedCrop(null);
    setIsCropping(true);
  };

  const handleApplyCrop = async () => {
    const imgEl = cropImgRef.current;
    if (!imgEl || !completedCrop || completedCrop.width < 5 || completedCrop.height < 5) {
      setIsCropping(false);
      return;
    }

    try {
      const scaleX = imgEl.naturalWidth / imgEl.width;
      const scaleY = imgEl.naturalHeight / imgEl.height;

      const sx = Math.max(0, Math.round(completedCrop.x * scaleX));
      const sy = Math.max(0, Math.round(completedCrop.y * scaleY));
      const sw = Math.max(10, Math.round(completedCrop.width * scaleX));
      const sh = Math.max(10, Math.round(completedCrop.height * scaleY));

      const canvas = document.createElement("canvas");
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, sw, sh);

      const dataUrl = canvas.toDataURL("image/png");
      const croppedImg = await loadImgFromDataUrl(dataUrl);

      setWorkingImg(croppedImg);
      setWorkingUrl(dataUrl);
      setIsCropped(true);
      setIsCropping(false);
    } catch (err) {
      setError(err?.message || "Crop failed.");
      setIsCropping(false);
    }
  };

  const handleResetCrop = () => {
    if (!originalImg) return;
    setWorkingImg(originalImg);
    setWorkingUrl(sourceUrlRef.current);
    setIsCropped(false);
    setIsCropping(false);
    setCompletedCrop(null);
  };

  useEffect(() => {
    if (!workingImg || isCropping) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setProcessing(true);
      setError("");
      try {
        const res = await resizeAndCompressImage({
          sourceFile: isCropped ? null : sourceFile,
          img: workingImg,
          keepOriginalSize: activeDim.keepOriginal,
          qualityMode: activeQ.mode,
          targetWidth: targetW,
          targetHeight: targetH,
          fitMode,
          bgColor,
          cleanWhiteBg,
          inkStrength,
          inkColor,
          brightness,
          contrast,
          rotation,
          flipH,
          borderStyle,
          outputFormat,
          stampEnabled: hasStamp,
          stampName,
          stampDate,
          minKB: activeQ.id === "custom" ? minKB : activeQ.minKB,
          maxKB: activeQ.id === "custom" ? maxKB : activeQ.maxKB,
          zoom: 1,
          panX: 0,
          panY: 0,
          hasCustomCrop: false,
        });

        if (cancelled) return;

        const nextUrl = URL.createObjectURL(res.blob);
        if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
        outputUrlRef.current = nextUrl;
        setResult(res);
        setOutputUrl(nextUrl);
      } catch (err) {
        if (!cancelled) setError(err?.message || "Processing failed.");
      } finally {
        if (!cancelled) setProcessing(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    workingImg,
    isCropping,
    isCropped,
    sourceFile,
    activeQ.id,
    activeQ.mode,
    activeQ.minKB,
    activeQ.maxKB,
    activeDim.id,
    activeDim.keepOriginal,
    targetW,
    targetH,
    minKB,
    maxKB,
    fitMode,
    bgColor,
    cleanWhiteBg,
    inkStrength,
    inkColor,
    brightness,
    contrast,
    rotation,
    flipH,
    borderStyle,
    outputFormat,
    hasStamp,
    stampName,
    stampDate,
  ]);

  useEffect(() => {
    return () => {
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
    };
  }, []);

  const buildExportFilename = () => {
    const baseName = (sourceFile?.name || "photo")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "_");
    const mime = result?.blob?.type || outputFormat || "image/jpeg";
    const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
    const kbLabel = result?.size ? Math.round(result.size / 1024) : 0;
    return `${baseName}-${result?.width || targetW}x${result?.height || targetH}-${kbLabel}kb.${ext}`;
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    downloadBlob(result.blob, buildExportFilename());
  };

  const handleWhatsApp = async () => {
    if (!result?.blob) return;
    await shareOrOpenWhatsApp({
      blob: result.blob,
      filename: buildExportFilename(),
      phoneDigits: STUDIO_WHATSAPP,
      message: "",
      preferDirectNumber: true,
    });
  };

  const activeMaxKB = activeQ.id === "custom" ? maxKB : activeQ.maxKB;
  const activeMinKB = activeQ.id === "custom" ? minKB : activeQ.minKB;

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Upload Bar */}
      {!workingImg ? (
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => fileInputRef.current?.click()}
          className="w-full rounded-2xl border-2 border-dashed border-[#DFD8CB] hover:border-[#14533D]/45 bg-white/92 backdrop-blur-sm px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0 text-left">
            <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4 text-[#191815]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-[#191815] truncate">
                Upload Photo or Signature
              </p>
              <p className="text-[10px] text-[#7D776C] truncate">
                Freehand 4-side crop · Exact KB &amp; Exam / Signature sizes
              </p>
            </div>
          </div>
          <span className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#191815] text-white text-xs font-semibold">
            Choose
          </span>
        </motion.button>
      ) : (
        <div className="w-full rounded-2xl bg-white/92 backdrop-blur-sm border border-[#E5E0D5] px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#191815] truncate">
              {sourceFile?.name}
            </p>
            <p className="text-[10px] text-[#7D776C]">
              Original: {formatBytes(sourceFile?.size)}
              {isCropped ? " · Cropped" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={clearImage}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E2DDD2] text-xs font-medium text-[#4C4840] hover:text-[#191815] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Change
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {workingImg && (
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-white/92 backdrop-blur-sm rounded-3xl border border-[#E5E0D5] p-4 sm:p-5 space-y-3.5 shadow-[0_8px_30px_rgba(25,24,21,0.04)]">
              <div className="w-full rounded-2xl bg-[#F3F0E9] p-4 flex flex-col items-center justify-center min-h-[240px] relative overflow-hidden gap-3">
                {/* Top Preview / Crop Action Bar */}
                <div className="w-full flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#7D776C] font-medium">
                    {isCropping ? "Drag any side or corner to cut" : "Live Preview"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {isCropping ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsCropping(false)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#E2DDD2] text-[#4C4840] text-[11px] font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleApplyCrop}
                          className="px-3 py-1 rounded-lg bg-[#14533D] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3 h-3" /> Apply Crop
                        </button>
                      </>
                    ) : (
                      <>
                        {isCropped && (
                          <button
                            type="button"
                            onClick={handleResetCrop}
                            className="px-2.5 py-1 rounded-lg bg-white border border-[#E2DDD2] text-[#7D776C] hover:text-[#191815] text-[10px] font-medium cursor-pointer"
                          >
                            Reset Crop
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={startCropping}
                          className="px-3 py-1 rounded-lg bg-[#191815] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Crop className="w-3 h-3" /> Crop
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {processing && !isCropping && (
                  <div className="absolute inset-0 bg-white/55 backdrop-blur-xs flex items-center justify-center z-10 pointer-events-none">
                    <Loader2 className="w-5 h-5 text-[#191815] animate-spin" />
                  </div>
                )}

                {isCropping ? (
                  <div className="w-full flex justify-center">
                    <ReactCrop
                      crop={crop}
                      onChange={(_, percentCrop) => setCrop(percentCrop)}
                      onComplete={(pixelCrop) => setCompletedCrop(pixelCrop)}
                    >
                      <img
                        ref={cropImgRef}
                        src={workingUrl}
                        alt="Crop source"
                        className="max-h-[320px] max-w-full block object-contain rounded-md"
                      />
                    </ReactCrop>
                  </div>
                ) : (
                  <div className="relative rounded-md overflow-hidden bg-white border border-[#DDD6C8] shadow-sm">
                    {outputUrl && (
                      <img
                        src={outputUrl}
                        alt="Output preview"
                        draggable={false}
                        className="max-h-[280px] max-w-full block object-contain"
                      />
                    )}
                  </div>
                )}
              </div>

              {result && !isCropping && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-[#7D776C]">
                      {result.width}×{result.height} px · {formatBytes(result.size)}
                    </span>

                    {result.status === "original" ? (
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Original HD
                      </span>
                    ) : result.status === "ok" ? (
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        {activeMinKB > 0 ? `${activeMinKB}–${activeMaxKB} KB` : `Under ${activeMaxKB} KB`}
                      </span>
                    ) : (
                      <span className="text-amber-700 font-medium inline-flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {result.status === "below" ? `Below ${activeMinKB} KB` : `Over ${activeMaxKB} KB`}
                      </span>
                    )}
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownload}
                    disabled={processing}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#14533D] hover:bg-[#0F3F2E] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-[0_10px_24px_rgba(20,83,61,0.28)]"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download ({formatBytes(result.size)})</span>
                  </motion.button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Controls Card */}
        <div className={`${workingImg ? "lg:col-span-6" : "lg:col-span-12"}`}>
          <div className="bg-white/92 backdrop-blur-sm border border-[#E5E0D5] rounded-3xl p-5 space-y-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)]">
            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-[#5C574D]">
                File Size
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setQualityId(opt.id);
                      if (opt.id === "custom") setShowMore(true);
                    }}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      qualityId === opt.id
                        ? "bg-[#191815] border-[#191815] text-white"
                        : "bg-[#FAF9F6] border-[#E5E0D5] text-[#4C4840] hover:border-[#191815]/35"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-[#5C574D]">
                Photo &amp; Signature Size
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SIZE_PRESETS.map((dim) => (
                  <button
                    key={dim.id}
                    type="button"
                    onClick={() => handleSelectDim(dim)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      dimId === dim.id
                        ? "bg-[#191815] border-[#191815] text-white"
                        : "bg-[#FAF9F6] border-[#E5E0D5] text-[#4C4840] hover:border-[#191815]/35"
                    }`}
                  >
                    {dim.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#EEEAE2]">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-[#5C574D]">
                  Name &amp; Date on Photo <span className="font-normal text-[#9A9488]">(Optional)</span>
                </label>
                {hasStamp && (
                  <button
                    type="button"
                    onClick={() => setStampName("")}
                    className="text-[11px] text-[#7D776C] hover:text-[#191815] inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={stampName}
                  onChange={(e) => setStampName(e.target.value)}
                  placeholder="Type name to add strip"
                  className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3.5 py-2.5 text-xs text-[#191815] uppercase outline-none placeholder:normal-case placeholder:text-[#A9A294]"
                />
                <input
                  type="text"
                  value={stampDate}
                  onChange={(e) => setStampDate(e.target.value)}
                  placeholder="DD-MM-YYYY"
                  className={`w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3.5 py-2.5 text-xs outline-none transition-opacity ${
                    hasStamp ? "text-[#191815]" : "text-[#9A9488]"
                  }`}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#EEEAE2]">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                className="w-full flex items-center justify-between text-[11px] font-medium text-[#5C574D] hover:text-[#191815] cursor-pointer py-1"
              >
                <span>
                  More options (Signature White BG, Tone, Rotate, Custom)
                  {extraCount > 0 ? ` · ${extraCount} active` : ""}
                </span>
                {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              <AnimatePresence initial={false}>
                {showMore && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3.5 space-y-4">
                      {/* Custom Width/Height/KB */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block text-[10px] text-[#7D776C] mb-1">Width (px)</label>
                          <input
                            type="number"
                            min={50}
                            max={4000}
                            value={customW}
                            onChange={(e) => {
                              setDimId("custom_dim");
                              setCustomW(e.target.value);
                            }}
                            className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#7D776C] mb-1">Height (px)</label>
                          <input
                            type="number"
                            min={40}
                            max={4000}
                            value={customH}
                            onChange={(e) => {
                              setDimId("custom_dim");
                              setCustomH(e.target.value);
                            }}
                            className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#7D776C] mb-1">Min KB</label>
                          <input
                            type="number"
                            min={0}
                            max={5000}
                            value={minKB}
                            onChange={(e) => {
                              setQualityId("custom");
                              setMinKB(e.target.value);
                            }}
                            className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-[#7D776C] mb-1">Max KB</label>
                          <input
                            type="number"
                            min={2}
                            max={5000}
                            value={maxKB}
                            onChange={(e) => {
                              setQualityId("custom");
                              setMaxKB(e.target.value);
                            }}
                            className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                          />
                        </div>
                      </div>

                      {/* Signature Clean White BG */}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCleanWhiteBg((v) => !v)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                            cleanWhiteBg
                              ? "bg-[#191815] border-[#191815] text-white"
                              : "bg-[#FAF9F6] border-[#E5E0D5] text-[#6B665C]"
                          }`}
                        >
                          Clean White BG (Signature)
                        </button>

                        {cleanWhiteBg && (
                          <>
                            <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                              {["soft", "normal", "dark"].map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() => setInkStrength(lvl)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] capitalize font-medium cursor-pointer ${
                                    inkStrength === lvl
                                      ? "bg-white text-[#191815] shadow-xs"
                                      : "text-[#6B665C]"
                                  }`}
                                >
                                  {lvl}
                                </button>
                              ))}
                            </div>

                            <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                              {[
                                { id: "black", label: "Black Ink" },
                                { id: "blue", label: "Blue Ink" },
                              ].map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => setInkColor(c.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                                    inkColor === c.id
                                      ? "bg-white text-[#191815] shadow-xs"
                                      : "text-[#6B665C]"
                                  }`}
                                >
                                  {c.label}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Rotate / Flip / Border */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRotation((r) => (r + 90) % 360)}
                            className="px-3 py-1.5 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] hover:border-[#191815]/35 text-xs font-medium text-[#4C4840] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Rotate{rotation > 0 ? ` (${rotation}°)` : ""}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setFlipH((f) => !f)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                              flipH
                                ? "bg-[#191815] border-[#191815] text-white"
                                : "border-[#E5E0D5] bg-[#FAF9F6] text-[#4C4840]"
                            }`}
                          >
                            <FlipHorizontal className="w-3.5 h-3.5" />
                            <span>Flip</span>
                          </button>
                        </div>

                        <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                          {[
                            { id: "none", label: "No Border" },
                            { id: "light", label: "Light" },
                            { id: "dark", label: "Dark" },
                          ].map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setBorderStyle(b.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                                borderStyle === b.id
                                  ? "bg-white text-[#191815] shadow-xs"
                                  : "text-[#6B665C]"
                              }`}
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Brightness & Contrast */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <label className="block space-y-1">
                          <span className="flex items-center justify-between text-[#4C4840]">
                            <span className="inline-flex items-center gap-1.5">
                              <Sun className="w-3.5 h-3.5" /> Brightness
                            </span>
                            <span className="font-semibold tabular-nums">{brightness}%</span>
                          </span>
                          <input
                            type="range"
                            min={80}
                            max={130}
                            step={1}
                            value={brightness}
                            onChange={(e) => setBrightness(Number(e.target.value))}
                            className="w-full accent-[#191815]"
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="flex items-center justify-between text-[#4C4840]">
                            <span className="inline-flex items-center gap-1.5">
                              <Contrast className="w-3.5 h-3.5" /> Contrast
                            </span>
                            <span className="font-semibold tabular-nums">{contrast}%</span>
                          </span>
                          <input
                            type="range"
                            min={80}
                            max={130}
                            step={1}
                            value={contrast}
                            onChange={(e) => setContrast(Number(e.target.value))}
                            className="w-full accent-[#191815]"
                          />
                        </label>
                      </div>

                      {/* Fit / BG / Format / Reset */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                            {[
                              { id: "cover", label: "Fill" },
                              { id: "contain", label: "Fit Full" },
                            ].map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setFitMode(m.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                                  fitMode === m.id
                                    ? "bg-white text-[#191815] shadow-xs"
                                    : "text-[#6B665C]"
                                }`}
                              >
                                {m.label}
                              </button>
                            ))}
                          </div>

                          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-xl bg-[#FAF9F6] border border-[#E5E0D5]">
                            <span className="text-[10px] text-[#7D776C] mr-0.5">BG</span>
                            {BG_SWATCHES.map((sw) => (
                              <button
                                key={sw.id}
                                type="button"
                                title={sw.label}
                                onClick={() => setBgColor(sw.id)}
                                style={{ backgroundColor: sw.id }}
                                className={`w-4.5 h-4.5 rounded-full border cursor-pointer transition-transform ${
                                  bgColor === sw.id
                                    ? "border-[#191815] scale-110 ring-1 ring-[#191815]/30"
                                    : "border-[#C9C2B5]"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                            {FORMAT_OPTIONS.map((fmt) => (
                              <button
                                key={fmt.id}
                                type="button"
                                onClick={() => setOutputFormat(fmt.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                                  outputFormat === fmt.id
                                    ? "bg-white text-[#191815] shadow-xs"
                                    : "text-[#6B665C]"
                                }`}
                              >
                                {fmt.label}
                              </button>
                            ))}
                          </div>

                          {extraCount > 0 && (
                            <button
                              type="button"
                              onClick={resetExtras}
                              className="text-[11px] font-medium text-[#7D776C] hover:text-[#191815] underline cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Sticky WhatsApp Bar */}
      {workingImg &&
        result &&
        !isCropping &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed bottom-0 inset-x-0 z-40 bg-white/92 backdrop-blur-xl border-t border-[#E2DDD2] shadow-[0_-10px_32px_rgba(25,24,21,0.1)] px-3.5 sm:px-6 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="max-w-5xl mx-auto flex items-center gap-2.5">
              <div className="hidden sm:flex flex-col min-w-0 pr-2">
                <span className="text-xs font-semibold text-[#191815] leading-tight">
                  {result.width}×{result.height} px
                </span>
                <span className="text-[11px] text-[#7D776C] leading-tight">
                  {formatBytes(result.size)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleWhatsApp}
                disabled={processing}
                className="flex-1 py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(37,211,102,0.3)] cursor-pointer disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Download &amp; Open WhatsApp</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}