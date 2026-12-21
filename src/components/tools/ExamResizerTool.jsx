import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Download,
  Check,
  AlertCircle,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  Loader2,
  Image as ImageIcon,
  PenTool,
  ScanFace,
  Move,
  ZoomIn,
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
  detectFaceFraming,
} from "../../utils/imageTools";
import { shareOrOpenWhatsApp } from "../../utils/pdfAndShare";

const STUDIO_WHATSAPP = import.meta.env?.VITE_STUDIO_WHATSAPP || "919993160350";

const PHOTO_QUALITY_OPTIONS = [
  { id: "original", label: "Original HD", mode: "original", minKB: 0, maxKB: 0 },
  { id: "u50", label: "50 KB", mode: "target", minKB: 0, maxKB: 50 },
  { id: "u30", label: "30 KB", mode: "target", minKB: 0, maxKB: 30 },
  { id: "u20", label: "20 KB", mode: "target", minKB: 0, maxKB: 20 },
  { id: "custom", label: "Custom", mode: "target", minKB: 20, maxKB: 50 },
];

const PHOTO_SIZE_PRESETS = [
  { id: "orig_dim", label: "Original", keepOriginal: true, w: 0, h: 0 },
  { id: "ssc", label: "SSC", keepOriginal: false, w: 350, h: 450 },
  { id: "rrb", label: "RRB", keepOriginal: false, w: 320, h: 400 },
  { id: "bank", label: "Banking", keepOriginal: false, w: 200, h: 230 },
  { id: "custom_dim", label: "Custom", keepOriginal: false, w: 400, h: 500 },
];

const SIGN_QUALITY_OPTIONS = [
  { id: "su20", label: "20 KB", mode: "target", minKB: 0, maxKB: 20 },
  { id: "su10", label: "10 KB", mode: "target", minKB: 0, maxKB: 10 },
  { id: "sorig", label: "Original", mode: "original", minKB: 0, maxKB: 0 },
  { id: "scustom", label: "Custom", mode: "target", minKB: 5, maxKB: 20 },
];

const SIGN_SIZE_PRESETS = [
  { id: "sign_std", label: "Standard (300×120)", keepOriginal: false, w: 300, h: 120 },
  { id: "sign_bank", label: "Banking (140×60)", keepOriginal: false, w: 140, h: 60 },
  { id: "sign_orig", label: "Original", keepOriginal: true, w: 0, h: 0 },
  { id: "sign_custom", label: "Custom", keepOriginal: false, w: 300, h: 100 },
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

const DEFAULT_PAN_Y = 70;

function getTodayFormatted() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function ExamResizerTool() {
  const fileInputRef = useRef(null);
  const cropBoxRef = useRef(null);
  const dragRef = useRef(null);
  const outputUrlRef = useRef("");

  const [section, setSection] = useState("photo");
  const [sourceFile, setSourceFile] = useState(null);
  const [sourceImg, setSourceImg] = useState(null);
  const [showMore, setShowMore] = useState(false);

  const [photoQualityId, setPhotoQualityId] = useState("original");
  const [photoDimId, setPhotoDimId] = useState("orig_dim");
  const [photoW, setPhotoW] = useState(350);
  const [photoH, setPhotoH] = useState(450);
  const [photoMinKB, setPhotoMinKB] = useState(20);
  const [photoMaxKB, setPhotoMaxKB] = useState(50);
  const [photoFit, setPhotoFit] = useState("cover");
  const [photoBg, setPhotoBg] = useState("#FFFFFF");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [borderStyle, setBorderStyle] = useState("none");
  const [outputFormat, setOutputFormat] = useState("image/jpeg");

  const [cropEnabled, setCropEnabled] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(DEFAULT_PAN_Y);
  const [faceStatus, setFaceStatus] = useState("");

  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState(getTodayFormatted);

  const [signQualityId, setSignQualityId] = useState("su20");
  const [signDimId, setSignDimId] = useState("sign_std");
  const [signW, setSignW] = useState(300);
  const [signH, setSignH] = useState(120);
  const [signMinKB, setSignMinKB] = useState(5);
  const [signMaxKB, setSignMaxKB] = useState(20);
  const [cleanWhiteBg, setCleanWhiteBg] = useState(true);
  const [inkStrength, setInkStrength] = useState("normal");
  const [inkColor, setInkColor] = useState("black");
  const [signRotation, setSignRotation] = useState(0);
  const [signPadding, setSignPadding] = useState(4);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [outputUrl, setOutputUrl] = useState("");

  const isPhoto = section === "photo";
  const hasStamp = stampName.trim().length > 0;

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

  const targetPhotoW =
    activePhotoDim.id === "custom_dim" ? Number(photoW) || 400 : activePhotoDim.w;
  const targetPhotoH =
    activePhotoDim.id === "custom_dim" ? Number(photoH) || 500 : activePhotoDim.h;
  const isCropActive =
    isPhoto &&
    Boolean(sourceImg) &&
    ((!activePhotoDim.keepOriginal && photoFit === "cover") || cropEnabled);

  const photoExtraCount = [
    brightness !== 100,
    contrast !== 100,
    rotation !== 0,
    flipH,
    borderStyle !== "none",
    outputFormat !== "image/jpeg",
    photoBg !== "#FFFFFF",
  ].filter(Boolean).length;

  const signExtraCount = [
    !cleanWhiteBg,
    inkStrength !== "normal",
    inkColor !== "black",
    signRotation !== 0,
    signPadding !== 4,
  ].filter(Boolean).length;

  const activeExtraCount = isPhoto ? photoExtraCount : signExtraCount;

  const resetPhotoExtras = () => {
    setBrightness(100);
    setContrast(100);
    setRotation(0);
    setFlipH(false);
    setBorderStyle("none");
    setOutputFormat("image/jpeg");
    setPhotoBg("#FFFFFF");
    setPhotoFit("cover");
  };

  const resetSignExtras = () => {
    setCleanWhiteBg(true);
    setInkStrength("normal");
    setInkColor("black");
    setSignRotation(0);
    setSignPadding(4);
  };

  const clearImage = () => {
    setSourceFile(null);
    setSourceImg(null);
    setResult(null);
    setError("");
    setFaceStatus("");
    setCropEnabled(false);
    setZoom(1);
    setPanX(0);
    setPanY(DEFAULT_PAN_Y);
    if (outputUrlRef.current) {
      URL.revokeObjectURL(outputUrlRef.current);
      outputUrlRef.current = "";
    }
    setOutputUrl("");
  };

  const switchSection = (next) => {
    if (next === section) return;
    setSection(next);
    setShowMore(false);
    clearImage();
  };

  const runAutoFace = useCallback(async (img, tw, th) => {
    setFaceStatus("Scanning...");
    const res = await detectFaceFraming(img, tw, th);
    setZoom(res.zoom);
    setPanX(res.panX);
    setPanY(res.panY);
    setCropEnabled(true);
    if (res.method === "detected") setFaceStatus("Face centered");
    else if (res.method === "estimated") setFaceStatus("Auto-focused");
    else setFaceStatus("Drag to center");
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setError("");
      const img = await loadImageFromFile(file);
      setSourceFile(file);
      setSourceImg(img);
      setZoom(1);
      setPanX(0);
      setPanY(DEFAULT_PAN_Y);
      setRotation(0);
      setFlipH(false);
      setSignRotation(0);
      setFaceStatus("");
    } catch (err) {
      setError(err?.message || "Could not read image.");
    }
  };

  const handleSelectPhotoDim = (dim) => {
    setPhotoDimId(dim.id);
    if (dim.w > 0) setPhotoW(dim.w);
    if (dim.h > 0) setPhotoH(dim.h);

    if (dim.id === "custom_dim") setShowMore(true);

    if (dim.keepOriginal) {
      setCropEnabled(false);
      setZoom(1);
      setPanX(0);
      setPanY(DEFAULT_PAN_Y);
      setFaceStatus("");
    } else {
      setPanX(0);
      setPanY(DEFAULT_PAN_Y);
    }
  };

  const handlePointerDown = (e) => {
    if (!isCropActive || !sourceImg || !cropBoxRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = cropBoxRef.current.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPanX: panX,
      startPanY: panY,
      boxW: rect.width,
      boxH: rect.height,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current || !sourceImg) return;
    const { startX, startY, startPanX, startPanY, boxW, boxH } = dragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const swapped = rotation === 90 || rotation === 270;
    const srcW = swapped ? sourceImg.naturalHeight : sourceImg.naturalWidth;
    const srcH = swapped ? sourceImg.naturalWidth : sourceImg.naturalHeight;

    const effW = activePhotoDim.keepOriginal ? srcW : targetPhotoW;
    const effH = activePhotoDim.keepOriginal ? srcH : targetPhotoH;
    const coverScale = Math.max(effW / srcW, effH / srcH);
    const scale = coverScale * zoom;
    const slackX = Math.max(0, srcW * scale - effW);
    const slackY = Math.max(0, srcH * scale - effH);

    const dDrawX = boxW > 0 ? dx * (effW / boxW) : 0;
    const dDrawY = boxH > 0 ? dy * (effH / boxH) : 0;

    if (slackX > 1) {
      const next = startPanX + (dDrawX / (slackX / 2)) * 100;
      setPanX(Math.round(Math.max(-100, Math.min(100, next))));
    }
    if (slackY > 1) {
      const next = startPanY + (dDrawY / (slackY / 2)) * 100;
      setPanY(Math.round(Math.max(-100, Math.min(100, next))));
    }
  };

  const handlePointerUp = (e) => {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      dragRef.current = null;
    }
  };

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
              targetWidth: targetPhotoW,
              targetHeight: targetPhotoH,
              fitMode: photoFit,
              bgColor: photoBg,
              cleanWhiteBg: false,
              brightness,
              contrast,
              rotation,
              flipH,
              borderStyle,
              outputFormat,
              stampEnabled: hasStamp,
              stampName,
              stampDate,
              minKB: activePhotoQ.id === "custom" ? photoMinKB : activePhotoQ.minKB,
              maxKB: activePhotoQ.id === "custom" ? photoMaxKB : activePhotoQ.maxKB,
              zoom,
              panX,
              panY,
              hasCustomCrop: isCropActive && (zoom > 1.01 || panX !== 0 || panY !== 0),
            })
          : await resizeAndCompressImage({
              sourceFile,
              img: sourceImg,
              keepOriginalSize: activeSignDim.keepOriginal,
              qualityMode: activeSignQ.mode,
              targetWidth: activeSignDim.id === "sign_custom" ? signW : activeSignDim.w,
              targetHeight: activeSignDim.id === "sign_custom" ? signH : activeSignDim.h,
              fitMode: "contain",
              bgColor: "#FFFFFF",
              cleanWhiteBg,
              inkStrength,
              inkColor,
              rotation: signRotation,
              paddingPct: signPadding,
              outputFormat: "image/jpeg",
              stampEnabled: false,
              minKB: activeSignQ.id === "scustom" ? signMinKB : activeSignQ.minKB,
              maxKB: activeSignQ.id === "scustom" ? signMaxKB : activeSignQ.maxKB,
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
    isPhoto,
    sourceFile,
    sourceImg,
    activePhotoQ.id,
    activePhotoQ.mode,
    activePhotoQ.minKB,
    activePhotoQ.maxKB,
    activePhotoDim.id,
    activePhotoDim.keepOriginal,
    targetPhotoW,
    targetPhotoH,
    photoMinKB,
    photoMaxKB,
    photoFit,
    photoBg,
    brightness,
    contrast,
    rotation,
    flipH,
    borderStyle,
    outputFormat,
    isCropActive,
    zoom,
    panX,
    panY,
    hasStamp,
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
    inkColor,
    signRotation,
    signPadding,
  ]);

  useEffect(() => {
    return () => {
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    };
  }, []);

  const buildExportFilename = () => {
    const baseName = (sourceFile?.name || section)
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "_");
    const mime = result?.blob?.type || outputFormat || "image/jpeg";
    const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
    const kbLabel = result?.size ? Math.round(result.size / 1024) : 0;
    return `${baseName}-${result?.width || targetPhotoW}x${result?.height || targetPhotoH}-${kbLabel}kb.${ext}`;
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
      message: `Hi Shree Shyam Photo Studio, I resized my ${isPhoto ? "photo" : "signature"} (${result.width}×${result.height} px) and need help/print.`,
    });
  };

  const activeMaxKB = isPhoto
    ? activePhotoQ.id === "custom" ? photoMaxKB : activePhotoQ.maxKB
    : activeSignQ.id === "scustom" ? signMaxKB : activeSignQ.maxKB;

  const activeMinKB = isPhoto
    ? activePhotoQ.id === "custom" ? photoMinKB : activePhotoQ.minKB
    : activeSignQ.id === "scustom" ? signMinKB : activeSignQ.minKB;

  const downloadLabel = isPhoto
    ? result?.status === "original"
      ? "Download HD Photo"
      : "Download Photo"
    : "Download Signature";

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Mode Switch + Upload Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="inline-flex self-start p-1 rounded-2xl bg-white/92 backdrop-blur-sm border border-[#E5E0D5] shrink-0">
          <button
            type="button"
            onClick={() => switchSection("photo")}
            className={`relative px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              isPhoto ? "text-white" : "text-[#6B665C] hover:text-[#191815]"
            }`}
          >
            {isPhoto && (
              <motion.span
                layoutId="examModePill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-[#191815]"
              />
            )}
            <ImageIcon className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Photo</span>
          </button>

          <button
            type="button"
            onClick={() => switchSection("signature")}
            className={`relative px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              !isPhoto ? "text-white" : "text-[#6B665C] hover:text-[#191815]"
            }`}
          >
            {!isPhoto && (
              <motion.span
                layoutId="examModePill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-[#191815]"
              />
            )}
            <PenTool className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">Signature</span>
          </button>
        </div>

        {!sourceImg ? (
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 rounded-2xl border-2 border-dashed border-[#DFD8CB] hover:border-[#14533D]/45 bg-white/92 backdrop-blur-sm px-4 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0 text-left">
              <Upload className="w-4 h-4 text-[#5C574D] shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-[#191815] truncate">
                {isPhoto ? "Upload photo" : "Upload signature"}
              </span>
            </div>
            <span className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#191815] text-white text-xs font-semibold">
              Choose
            </span>
          </motion.button>
        ) : (
          <div className="flex-1 rounded-2xl bg-white/92 backdrop-blur-sm border border-[#E5E0D5] px-4 py-2 flex items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#191815] truncate">
                {sourceFile?.name}
              </p>
              <p className="text-[10px] text-[#7D776C]">
                {formatBytes(sourceFile?.size)}
                {faceStatus ? ` · ${faceStatus}` : ""}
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
      </div>

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {sourceImg && (
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-white/92 backdrop-blur-sm rounded-3xl border border-[#E5E0D5] p-4 sm:p-5 space-y-3.5 shadow-[0_8px_30px_rgba(25,24,21,0.04)]">
              <div className="w-full rounded-2xl bg-[#F3F0E9] p-4 flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden gap-2.5">
                {isPhoto && (
                  <div className="w-full flex items-center justify-between text-[11px]">
                    <span className="text-[#7D776C] inline-flex items-center gap-1">
                      {isCropActive ? (
                        <>
                          <Move className="w-3 h-3" /> Drag to crop
                        </>
                      ) : (
                        "Preview"
                      )}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const swapped = rotation === 90 || rotation === 270;
                          const effW = activePhotoDim.keepOriginal
                            ? swapped
                              ? sourceImg.naturalHeight
                              : sourceImg.naturalWidth
                            : targetPhotoW;
                          const effH = activePhotoDim.keepOriginal
                            ? swapped
                              ? sourceImg.naturalWidth
                              : sourceImg.naturalHeight
                            : targetPhotoH;
                          runAutoFace(sourceImg, effW, effH);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E2DDD2] text-[#191815] text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ScanFace className="w-3 h-3" /> Auto Face
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCropEnabled((v) => !v);
                          if (cropEnabled) {
                            setZoom(1);
                            setPanX(0);
                            setPanY(DEFAULT_PAN_Y);
                            setFaceStatus("");
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-medium cursor-pointer ${
                          isCropActive
                            ? "bg-[#191815] border-[#191815] text-white"
                            : "bg-white border-[#E2DDD2] text-[#4C4840]"
                        }`}
                      >
                        Crop
                      </button>
                    </div>
                  </div>
                )}

                {processing && (
                  <div className="absolute inset-0 bg-white/55 backdrop-blur-xs flex items-center justify-center z-10 pointer-events-none">
                    <Loader2 className="w-5 h-5 text-[#191815] animate-spin" />
                  </div>
                )}

                <div
                  ref={cropBoxRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`relative rounded-md overflow-hidden bg-white border border-[#DDD6C8] shadow-sm ${
                    isCropActive ? "cursor-grab active:cursor-grabbing touch-none select-none" : ""
                  }`}
                >
                  {outputUrl && (
                    <img
                      src={outputUrl}
                      alt="Output preview"
                      draggable={false}
                      className="max-h-[260px] max-w-full block object-contain pointer-events-none"
                    />
                  )}
                </div>

                {isCropActive && (
                  <label className="w-full max-w-[240px] flex items-center gap-2 text-[11px] text-[#4C4840]">
                    <ZoomIn className="w-3.5 h-3.5 shrink-0" />
                    <input
                      type="range"
                      min={1}
                      max={4}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="w-full accent-[#191815]"
                    />
                    <span className="font-semibold w-8 text-right">{zoom.toFixed(1)}×</span>
                  </label>
                )}
              </div>

              {result && (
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

                  {/* Highlighted Studio Pine Emerald Download Button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownload}
                    disabled={processing}
                    className="w-full py-3.5 px-5 rounded-2xl bg-[#14533D] hover:bg-[#0F3F2E] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-[0_10px_24px_rgba(20,83,61,0.28)]"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>
                      {downloadLabel} ({formatBytes(result.size)})
                    </span>
                  </motion.button>
                </div>
              )}
            </div>
          </div>
        )}

        <div className={`${sourceImg ? "lg:col-span-6" : "lg:col-span-12"}`}>
          <div className="bg-white/92 backdrop-blur-sm border border-[#E5E0D5] rounded-3xl p-5 space-y-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)]">
            {isPhoto ? (
              <>
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-[#5C574D]">
                    File Size
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PHOTO_QUALITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPhotoQualityId(opt.id);
                          if (opt.id === "custom") setShowMore(true);
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          photoQualityId === opt.id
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
                    Photo Size
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PHOTO_SIZE_PRESETS.map((dim) => (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => handleSelectPhotoDim(dim)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          photoDimId === dim.id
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
                  <p className="text-[10px] text-[#9A9488]">
                    {hasStamp
                      ? "Name & date added below photo."
                      : "Leave name blank for a plain photo."}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EEEAE2]">
                  <button
                    type="button"
                    onClick={() => setShowMore((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] font-medium text-[#5C574D] hover:text-[#191815] cursor-pointer py-1"
                  >
                    <span>
                      More options (Tone, Rotate, Format, Custom)
                      {activeExtraCount > 0 ? ` · ${activeExtraCount} active` : ""}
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
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Width (px)</label>
                              <input
                                type="number"
                                min={50}
                                max={4000}
                                value={photoW}
                                onChange={(e) => {
                                  setPhotoDimId("custom_dim");
                                  setPhotoW(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Height (px)</label>
                              <input
                                type="number"
                                min={50}
                                max={4000}
                                value={photoH}
                                onChange={(e) => {
                                  setPhotoDimId("custom_dim");
                                  setPhotoH(e.target.value);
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
                                value={photoMinKB}
                                onChange={(e) => {
                                  setPhotoQualityId("custom");
                                  setPhotoMinKB(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Max KB</label>
                              <input
                                type="number"
                                min={5}
                                max={5000}
                                value={photoMaxKB}
                                onChange={(e) => {
                                  setPhotoQualityId("custom");
                                  setPhotoMaxKB(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                          </div>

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

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                                {[
                                  { id: "cover", label: "Fill / Crop" },
                                  { id: "contain", label: "Fit Full" },
                                ].map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => {
                                      setPhotoFit(m.id);
                                      if (activePhotoDim.keepOriginal) {
                                        setPhotoDimId("ssc");
                                        setPhotoW(350);
                                        setPhotoH(450);
                                      }
                                    }}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                                      photoFit === m.id && !activePhotoDim.keepOriginal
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
                                    onClick={() => setPhotoBg(sw.id)}
                                    style={{ backgroundColor: sw.id }}
                                    className={`w-4.5 h-4.5 rounded-full border cursor-pointer transition-transform ${
                                      photoBg === sw.id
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

                              {activeExtraCount > 0 && (
                                <button
                                  type="button"
                                  onClick={resetPhotoExtras}
                                  className="text-[11px] font-medium text-[#7D776C] hover:text-[#191815] underline cursor-pointer"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>

                          {activePhotoQ.mode === "target" && outputFormat === "image/png" && (
                            <p className="text-[10px] text-[#8A8478]">
                              KB limit uses JPG automatically; pick Original HD for PNG.
                            </p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-[#5C574D]">
                    Signature Size
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SIGN_SIZE_PRESETS.map((dim) => (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => {
                          setSignDimId(dim.id);
                          if (dim.w > 0) setSignW(dim.w);
                          if (dim.h > 0) setSignH(dim.h);
                          if (dim.id === "sign_custom") setShowMore(true);
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                          signDimId === dim.id
                            ? "bg-[#191815] border-[#191815] text-white"
                            : "bg-[#FAF9F6] border-[#E5E0D5] text-[#4C4840]"
                        }`}
                      >
                        {dim.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-[#5C574D]">
                    File Size
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {SIGN_QUALITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSignQualityId(opt.id);
                          if (opt.id === "scustom") setShowMore(true);
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer ${
                          signQualityId === opt.id
                            ? "bg-[#191815] border-[#191815] text-white"
                            : "bg-[#FAF9F6] border-[#E5E0D5] text-[#4C4840]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EEEAE2]">
                  <button
                    type="button"
                    onClick={() => setShowMore((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] font-medium text-[#5C574D] hover:text-[#191815] cursor-pointer py-1"
                  >
                    <span>
                      More options (Ink, Rotate, Margin, Custom)
                      {activeExtraCount > 0 ? ` · ${activeExtraCount} active` : ""}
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
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Width (px)</label>
                              <input
                                type="number"
                                min={50}
                                max={2000}
                                value={signW}
                                onChange={(e) => {
                                  setSignDimId("sign_custom");
                                  setSignW(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Height (px)</label>
                              <input
                                type="number"
                                min={40}
                                max={2000}
                                value={signH}
                                onChange={(e) => {
                                  setSignDimId("sign_custom");
                                  setSignH(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Min KB</label>
                              <input
                                type="number"
                                min={0}
                                max={1000}
                                value={signMinKB}
                                onChange={(e) => {
                                  setSignQualityId("scustom");
                                  setSignMinKB(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#7D776C] mb-1">Max KB</label>
                              <input
                                type="number"
                                min={2}
                                max={1000}
                                value={signMaxKB}
                                onChange={(e) => {
                                  setSignQualityId("scustom");
                                  setSignMaxKB(e.target.value);
                                }}
                                className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3 py-2 text-xs text-[#191815] outline-none"
                              />
                            </div>
                          </div>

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
                              Clean White BG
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

                          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => setSignRotation((r) => (r + 90) % 360)}
                              className="px-3 py-1.5 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] hover:border-[#191815]/35 text-xs font-medium text-[#4C4840] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <RotateCw className="w-3.5 h-3.5" />
                              <span>Rotate{signRotation > 0 ? ` (${signRotation}°)` : ""}</span>
                            </button>

                            <label className="flex-1 min-w-[160px] max-w-[260px] flex items-center gap-2.5 text-[#4C4840]">
                              <span className="text-[11px] shrink-0">Margin</span>
                              <input
                                type="range"
                                min={0}
                                max={20}
                                step={1}
                                value={signPadding}
                                onChange={(e) => setSignPadding(Number(e.target.value))}
                                className="w-full accent-[#191815]"
                              />
                              <span className="font-semibold w-8 text-right tabular-nums">
                                {signPadding}%
                              </span>
                            </label>

                            {activeExtraCount > 0 && (
                              <button
                                type="button"
                                onClick={resetSignExtras}
                                className="text-[11px] font-medium text-[#7D776C] hover:text-[#191815] underline cursor-pointer"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Floating Sticky Download Bar — always visible on mobile & desktop */}
      {sourceImg &&
        result &&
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
                <span>Send on WhatsApp</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}