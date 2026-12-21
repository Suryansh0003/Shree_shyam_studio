import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Download,
  RotateCcw,
  ZoomIn,
  Sun,
  Grid,
  ScanFace,
  Move,
  ChevronDown,
  ChevronUp,
  X,
  Info,
} from "lucide-react";
import {
  loadImageFromFile,
  canvasToBlob,
  downloadBlob,
  detectFaceFraming,
} from "../../utils/imageTools";

// Strictly PORTRAIT (width < height) at 300 DPI; 4x6 in is default
const PAPER_SIZES = [
  { id: "4x6", label: "4 × 6 in", short: "4×6", w: 1200, h: 1800, marginTop: 30, marginX: 38, defaultAlign: "center" },
  { id: "8x12", label: "8 × 12 in", short: "8×12", w: 2400, h: 3600, marginTop: 95, marginX: 75, defaultAlign: "top" },
  { id: "a4", label: "A4 Paper", short: "A4", w: 2480, h: 3508, marginTop: 95, marginX: 80, defaultAlign: "top" },
];

const PHOTO_TYPES = [
  {
    id: "passport_std",
    label: "Passport 35×45",
    subLabel: "35 × 45 mm",
    w: 413,
    h: 531,
    layouts: {
      "4x6": [
        { id: "6", count: 6, cols: 2, rows: 3, gap: 34 },
        { id: "8", count: 8, cols: 2, rows: 4, gap: 22, rotatePhotos: true },
        { id: "12", count: 12, cols: 3, rows: 4, gap: 20 },
      ],
      "8x12": [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 40 },
        { id: "8", count: 8, cols: 4, rows: 2, gap: 36 },
        { id: "12", count: 12, cols: 4, rows: 3, gap: 34 },
      ],
      a4: [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 40 },
        { id: "8", count: 8, cols: 4, rows: 2, gap: 36 },
        { id: "12", count: 12, cols: 4, rows: 3, gap: 34 },
      ],
    },
  },
  {
    id: "passport_lg",
    label: "Passport 40×50",
    subLabel: "40 × 50 mm",
    w: 472,
    h: 591,
    layouts: {
      "4x6": [
        { id: "6", count: 6, cols: 2, rows: 3, gap: 30 },
        { id: "8", count: 8, cols: 2, rows: 4, gap: 20, rotatePhotos: true },
        { id: "12", count: 12, cols: 3, rows: 4, gap: 20 },
      ],
      "8x12": [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 40 },
        { id: "8", count: 8, cols: 4, rows: 2, gap: 36 },
        { id: "12", count: 12, cols: 4, rows: 3, gap: 34 },
      ],
      a4: [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 40 },
        { id: "8", count: 8, cols: 4, rows: 2, gap: 36 },
        { id: "12", count: 12, cols: 4, rows: 3, gap: 34 },
      ],
    },
  },
  {
    id: "pan_card",
    label: "PAN Card",
    subLabel: "25 × 35 mm",
    w: 295,
    h: 413,
    layouts: {
      "4x6": [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 28 },
        { id: "8", count: 8, cols: 2, rows: 4, gap: 24 },
        { id: "12", count: 12, cols: 3, rows: 4, gap: 24 },
      ],
      "8x12": [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 32 },
        { id: "8", count: 8, cols: 4, rows: 2, gap: 28 },
        { id: "12", count: 12, cols: 6, rows: 2, gap: 28 },
      ],
      a4: [
        { id: "6", count: 6, cols: 3, rows: 2, gap: 32 },
        { id: "8", count: 8, cols: 4, rows: 2, gap: 28 },
        { id: "12", count: 12, cols: 6, rows: 2, gap: 28 },
      ],
    },
  },
  {
    id: "us_visa",
    label: "US Visa 2×2",
    subLabel: "51 × 51 mm",
    w: 600,
    h: 600,
    layouts: {
      "4x6": [
        { id: "2", count: 2, cols: 1, rows: 2, gap: 34 },
        { id: "4", count: 4, cols: 2, rows: 2, gap: 24 },
        { id: "6", count: 6, cols: 2, rows: 3, gap: 22 },
      ],
      "8x12": [
        { id: "4", count: 4, cols: 2, rows: 2, gap: 34 },
        { id: "6", count: 6, cols: 3, rows: 2, gap: 30 },
        { id: "8", count: 8, cols: 2, rows: 4, gap: 28 },
      ],
      a4: [
        { id: "4", count: 4, cols: 2, rows: 2, gap: 34 },
        { id: "6", count: 6, cols: 3, rows: 2, gap: 30 },
        { id: "8", count: 8, cols: 2, rows: 4, gap: 28 },
      ],
    },
  },
  {
    id: "stamp",
    label: "Stamp",
    subLabel: "20 × 25 mm",
    w: 236,
    h: 295,
    layouts: {
      "4x6": [
        { id: "8", count: 8, cols: 4, rows: 2, gap: 24 },
        { id: "12", count: 12, cols: 4, rows: 3, gap: 24 },
        { id: "16", count: 16, cols: 4, rows: 4, gap: 24 },
      ],
      "8x12": [
        { id: "8", count: 8, cols: 4, rows: 2, gap: 28 },
        { id: "12", count: 12, cols: 6, rows: 2, gap: 26 },
        { id: "16", count: 16, cols: 8, rows: 2, gap: 24 },
      ],
      a4: [
        { id: "8", count: 8, cols: 4, rows: 2, gap: 28 },
        { id: "12", count: 12, cols: 6, rows: 2, gap: 26 },
        { id: "16", count: 16, cols: 8, rows: 2, gap: 24 },
      ],
    },
  },
];

// Default panY = 70 protects forehead & hair right from upload
const DEFAULT_PAN_Y = 70;

function getTodayFormatted() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function getStripHeight(photoH, lineCount) {
  if (lineCount <= 0) return 0;
  return Math.max(46, Math.round(photoH * (lineCount === 2 ? 0.155 : 0.105)));
}

function fitFontSize(ctx, lines, maxWidth, startSize, minSize = 11) {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `700 ${size}px Arial, Helvetica, sans-serif`;
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    if (widest <= maxWidth) return size;
    size -= 1;
  }
  return minSize;
}

function drawFramedPhoto(ctx, img, targetW, photoAreaH, zoom, panX, panY, brightness) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, photoAreaH);

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const coverScale = Math.max(targetW / imgW, photoAreaH / imgH);
  const scale = coverScale * zoom;

  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const slackX = Math.max(0, drawW - targetW);
  const slackY = Math.max(0, drawH - photoAreaH);

  const drawX = -slackX / 2 + (panX / 100) * (slackX / 2);
  const drawY = -slackY / 2 + (panY / 100) * (slackY / 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, targetW, photoAreaH);
  ctx.clip();
  ctx.filter = `brightness(${brightness}%)`;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

// Photo keeps FULL dims.w × dims.h untouched; Name & Date strip APPENDS below so zoom/crop NEVER shifts!
function buildSingleCanvas(img, dims, zoom, panX, panY, brightness, borderStyle, stampLines) {
  const stripH = getStripHeight(dims.h, stampLines.length);
  const totalH = dims.h + stripH;

  const canvas = document.createElement("canvas");
  canvas.width = dims.w;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, dims.w, totalH);

  drawFramedPhoto(ctx, img, dims.w, dims.h, zoom, panX, panY, brightness);

  if (stampLines.length > 0 && stripH > 0) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, dims.h, dims.w, stripH);

    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = Math.max(1.5, Math.round(dims.w / 320));
    ctx.beginPath();
    ctx.moveTo(0, dims.h + 0.5);
    ctx.lineTo(dims.w, dims.h + 0.5);
    ctx.stroke();

    const startSize = Math.floor(stripH / (stampLines.length === 2 ? 2.45 : 1.7));
    const fontSize = fitFontSize(ctx, stampLines, dims.w * 0.9, Math.max(12, startSize), 10);

    ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (stampLines.length === 1) {
      ctx.fillText(stampLines[0], dims.w / 2, dims.h + stripH / 2);
    } else {
      ctx.fillText(stampLines[0], dims.w / 2, dims.h + stripH * 0.34);
      ctx.fillText(stampLines[1], dims.w / 2, dims.h + stripH * 0.72);
    }
  }

  if (borderStyle !== "none") {
    ctx.strokeStyle = borderStyle === "dark" ? "#1E293B" : "#94A3B8";
    ctx.lineWidth = borderStyle === "dark" ? 4 : 2;
    ctx.strokeRect(
      ctx.lineWidth / 2,
      ctx.lineWidth / 2,
      dims.w - ctx.lineWidth,
      totalH - ctx.lineWidth
    );
  }
  return canvas;
}

function buildSheetCanvas(singleCanvas, dims, paper, layout, borderStyle, alignMode) {
  const sheet = document.createElement("canvas");
  sheet.width = paper.w;
  sheet.height = paper.h;
  const ctx = sheet.getContext("2d");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, paper.w, paper.h);

  const tileW = singleCanvas.width;
  const tileH = singleCanvas.height;
  const gap = layout.gap;
  let cellW = layout.rotatePhotos ? tileH : tileW;
  let cellH = layout.rotatePhotos ? tileW : tileH;

  const availW = paper.w - paper.marginX * 2 - (layout.cols - 1) * gap;
  const availH = paper.h - paper.marginTop * 2 - (layout.rows - 1) * gap;
  const fitScale = Math.min(availW / (layout.cols * cellW), availH / (layout.rows * cellH), 1);
  if (fitScale < 1) {
    cellW = Math.round(cellW * fitScale);
    cellH = Math.round(cellH * fitScale);
  }

  const gridW = layout.cols * cellW + (layout.cols - 1) * gap;
  const gridH = layout.rows * cellH + (layout.rows - 1) * gap;
  const startX = Math.round((paper.w - gridW) / 2);
  const startY =
    alignMode === "top"
      ? paper.marginTop
      : Math.max(paper.marginTop, Math.round((paper.h - gridH) / 2));

  for (let r = 0; r < layout.rows; r++) {
    for (let c = 0; c < layout.cols; c++) {
      const x = startX + c * (cellW + gap);
      const y = startY + r * (cellH + gap);

      if (layout.rotatePhotos) {
        ctx.save();
        ctx.translate(x + cellW / 2, y + cellH / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(singleCanvas, -cellH / 2, -cellW / 2, cellH, cellW);
        ctx.restore();
      } else {
        ctx.drawImage(singleCanvas, x, y, cellW, cellH);
      }

      if (borderStyle !== "none") {
        ctx.strokeStyle = borderStyle === "dark" ? "#1E293B" : "#94A3B8";
        ctx.lineWidth = paper.w >= 2000 ? 4 : 3;
        ctx.strokeRect(
          x - ctx.lineWidth / 2,
          y - ctx.lineWidth / 2,
          cellW + ctx.lineWidth,
          cellH + ctx.lineWidth
        );
      }
    }
  }

  const bottomRemaining = paper.h - (startY + gridH);
  if (bottomRemaining >= 64) {
    ctx.fillStyle = "#64748B";
    ctx.font = `500 ${paper.w >= 2000 ? 28 : 20}px Arial, Helvetica, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `Shree Shyam Photo Studio · ${paper.label} Portrait · ${dims.label} · ${layout.count} copies`,
      paper.w / 2,
      startY + gridH + 40
    );
  }

  return sheet;
}

export default function PassportSheetTool() {
  const fileInputRef = useRef(null);
  const cropBoxRef = useRef(null);
  const dragRef = useRef(null);
  const singleUrlRef = useRef("");
  const sheetUrlRef = useRef("");

  const [photoTypeId, setPhotoTypeId] = useState("passport_std");
  const [paperId, setPaperId] = useState("4x6");
  const [layoutId, setLayoutId] = useState("8");
  const [alignMode, setAlignMode] = useState("center");
  const [borderStyle, setBorderStyle] = useState("dark");
  const [showMore, setShowMore] = useState(false);

  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState(getTodayFormatted);
  const [autoSwitchMsg, setAutoSwitchMsg] = useState("");

  const [sourceFile, setSourceFile] = useState(null);
  const [sourceImg, setSourceImg] = useState(null);
  const [error, setError] = useState("");
  const [faceStatus, setFaceStatus] = useState("");

  // Starts strictly at 1.0x zoom with generous top headroom so hair never cuts off
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(DEFAULT_PAN_Y);
  const [brightness, setBrightness] = useState(100);
  const [showFaceGuide, setShowFaceGuide] = useState(true);

  const [singlePreviewUrl, setSinglePreviewUrl] = useState("");
  const [sheetPreviewUrl, setSheetPreviewUrl] = useState("");

  const activeType = useMemo(
    () => PHOTO_TYPES.find((p) => p.id === photoTypeId) || PHOTO_TYPES[0],
    [photoTypeId]
  );

  const paper = useMemo(
    () => PAPER_SIZES.find((p) => p.id === paperId) || PAPER_SIZES[0],
    [paperId]
  );

  const availableLayouts = activeType.layouts[paper.id] || activeType.layouts["4x6"];

  const layout = useMemo(
    () => availableLayouts.find((l) => l.id === layoutId) || availableLayouts[0],
    [availableLayouts, layoutId]
  );

  const hasStamp = stampName.trim().length > 0;
  const stampLines = useMemo(
    () => (hasStamp ? [stampName.trim().toUpperCase(), stampDate.trim()].filter(Boolean) : []),
    [hasStamp, stampName, stampDate]
  );

  const stripH = useMemo(
    () => getStripHeight(activeType.h, stampLines.length),
    [activeType.h, stampLines.length]
  );
  const totalTileH = activeType.h + stripH;
  const stripHeightRatio = stripH / totalTileH;

  const snapToSafeLayout = useCallback((layouts, preferId, stamped) => {
    const allowed = stamped ? layouts.filter((l) => l.count <= 8) : layouts;
    const pool = allowed.length > 0 ? allowed : layouts;
    const exact = pool.find((l) => l.id === preferId);
    if (exact) return exact.id;
    const eight = pool.find((l) => l.count === 8);
    return eight ? eight.id : pool[pool.length - 1].id;
  }, []);

  useEffect(() => {
    if (hasStamp && layout.count > 8) {
      const nextId = snapToSafeLayout(availableLayouts, "8", true);
      setLayoutId(nextId);
      setAutoSwitchMsg("Switched to 8 copies so name & date stay crisp.");
    }
  }, [hasStamp, layout.count, availableLayouts, snapToSafeLayout]);

  useEffect(() => {
    if (!autoSwitchMsg) return;
    const t = setTimeout(() => setAutoSwitchMsg(""), 4000);
    return () => clearTimeout(t);
  }, [autoSwitchMsg]);

  const handleNameChange = (e) => {
    const val = e.target.value;
    setStampName(val);
    const willHaveStamp = val.trim().length > 0;
    if (willHaveStamp && layout.count > 8) {
      const nextId = snapToSafeLayout(availableLayouts, "8", true);
      setLayoutId(nextId);
      setAutoSwitchMsg("Switched to 8 copies so name & date stay crisp.");
    } else if (!willHaveStamp) {
      setAutoSwitchMsg("");
    }
  };

  // Detect face strictly inside full dims.w × dims.h (unchanged whether name is typed or not)
  const runAutoFace = useCallback(async (img, dims) => {
    setFaceStatus("Scanning...");
    const res = await detectFaceFraming(img, dims.w, dims.h);
    setZoom(res.zoom);
    setPanX(res.panX);
    setPanY(res.panY);
    if (res.method === "detected") setFaceStatus("Face centered");
    else if (res.method === "estimated") setFaceStatus("Auto-focused");
    else setFaceStatus("Drag to center");
  }, []);

  const handleSelectPaper = (nextPaper) => {
    setPaperId(nextPaper.id);
    setAlignMode(nextPaper.defaultAlign);
    const nextLayouts = activeType.layouts[nextPaper.id] || [];
    const nextId = snapToSafeLayout(nextLayouts, layoutId, hasStamp);
    setLayoutId(nextId);
  };

  const handleSelectType = (nextType) => {
    setPhotoTypeId(nextType.id);
    const nextLayouts = nextType.layouts[paperId] || [];
    const nextId = snapToSafeLayout(nextLayouts, layoutId, hasStamp);
    setLayoutId(nextId);
    setPanX(0);
    setPanY(DEFAULT_PAN_Y);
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
      setBrightness(100);
      setZoom(1);
      setPanX(0);
      setPanY(DEFAULT_PAN_Y);
      setFaceStatus("1.0× default");
    } catch (err) {
      setError(err?.message || "Could not open image.");
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setSourceImg(null);
    setError("");
    setFaceStatus("");
    setZoom(1);
    setPanX(0);
    setPanY(DEFAULT_PAN_Y);
    if (singleUrlRef.current) {
      URL.revokeObjectURL(singleUrlRef.current);
      singleUrlRef.current = "";
    }
    if (sheetUrlRef.current) {
      URL.revokeObjectURL(sheetUrlRef.current);
      sheetUrlRef.current = "";
    }
    setSinglePreviewUrl("");
    setSheetPreviewUrl("");
  };

  const handlePointerDown = (e) => {
    if (!sourceImg || !cropBoxRef.current) return;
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

    const imgW = sourceImg.naturalWidth;
    const imgH = sourceImg.naturalHeight;
    const coverScale = Math.max(activeType.w / imgW, activeType.h / imgH);
    const scale = coverScale * zoom;
    const slackX = Math.max(0, imgW * scale - activeType.w);
    const slackY = Math.max(0, imgH * scale - activeType.h);

    const photoBoxH = boxH * (activeType.h / totalTileH);
    const dDrawX = boxW > 0 ? dx * (activeType.w / boxW) : 0;
    const dDrawY = photoBoxH > 0 ? dy * (activeType.h / photoBoxH) : 0;

    if (slackX > 1) {
      const nextPanX = startPanX + (dDrawX / (slackX / 2)) * 100;
      setPanX(Math.round(Math.max(-100, Math.min(100, nextPanX))));
    }
    if (slackY > 1) {
      const nextPanY = startPanY + (dDrawY / (slackY / 2)) * 100;
      setPanY(Math.round(Math.max(-100, Math.min(100, nextPanY))));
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
      try {
        const single = buildSingleCanvas(
          sourceImg,
          activeType,
          zoom,
          panX,
          panY,
          brightness,
          borderStyle,
          stampLines
        );
        const sheet = buildSheetCanvas(single, activeType, paper, layout, borderStyle, alignMode);

        const [singleBlob, sheetBlob] = await Promise.all([
          canvasToBlob(single, "image/jpeg", 0.9),
          canvasToBlob(sheet, "image/jpeg", 0.8),
        ]);

        if (cancelled) return;

        const nextSingleUrl = URL.createObjectURL(singleBlob);
        const nextSheetUrl = URL.createObjectURL(sheetBlob);

        if (singleUrlRef.current) URL.revokeObjectURL(singleUrlRef.current);
        if (sheetUrlRef.current) URL.revokeObjectURL(sheetUrlRef.current);
        singleUrlRef.current = nextSingleUrl;
        sheetUrlRef.current = nextSheetUrl;

        setSinglePreviewUrl(nextSingleUrl);
        setSheetPreviewUrl(nextSheetUrl);
      } catch {
        if (!cancelled) setError("Preview failed.");
      }
    }, 90);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sourceImg, activeType, paper, layout, zoom, panX, panY, brightness, borderStyle, alignMode, stampLines]);

  useEffect(() => {
    return () => {
      if (singleUrlRef.current) URL.revokeObjectURL(singleUrlRef.current);
      if (sheetUrlRef.current) URL.revokeObjectURL(sheetUrlRef.current);
    };
  }, []);

  const handleDownloadSingle = async () => {
    if (!sourceImg) return;
    const single = buildSingleCanvas(
      sourceImg,
      activeType,
      zoom,
      panX,
      panY,
      brightness,
      borderStyle,
      stampLines
    );
    const blob = await canvasToBlob(single, "image/jpeg", 0.97);
    downloadBlob(blob, `${activeType.id}-single-300dpi.jpg`);
  };

  const handleDownloadSheet = async () => {
    if (!sourceImg) return;
    const single = buildSingleCanvas(
      sourceImg,
      activeType,
      zoom,
      panX,
      panY,
      brightness,
      borderStyle,
      stampLines
    );
    const sheet = buildSheetCanvas(single, activeType, paper, layout, borderStyle, alignMode);
    const blob = await canvasToBlob(sheet, "image/jpeg", 0.97);
    downloadBlob(blob, `${activeType.id}-${paper.id}-portrait-${layout.count}copies.jpg`);
  };

  const copiesButtonLabel = `${paper.short} (${layout.count} Copies) Download`;

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Compact Upload Strip */}
      {!sourceImg ? (
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.988 }}
          onClick={() => fileInputRef.current?.click()}
          className="group w-full rounded-2xl border-2 border-dashed border-[#DFD8CB] hover:border-[#14533D]/45 bg-white/95 backdrop-blur-sm px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer shadow-[0_6px_22px_rgba(25,24,21,0.03)]"
        >
          <div className="flex items-center gap-3 min-w-0 text-left">
            <div className="w-9 h-9 rounded-xl bg-[#F3F0E9] group-hover:bg-[#191815] flex items-center justify-center transition-colors shrink-0">
              <Upload className="w-4 h-4 text-[#191815] group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-[#191815] truncate">
                Upload portrait photo
              </p>
              <p className="text-[10px] text-[#7D776C] truncate">
                Starts at 1.0× · Default 4 × 6 in portrait
              </p>
            </div>
          </div>
          <span className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#191815] text-white text-xs font-semibold">
            Choose
          </span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-2xl bg-white/95 border border-[#E5E0D5] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_4px_16px_rgba(25,24,21,0.03)]"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#191815] truncate">{sourceFile?.name}</p>
            <p className="text-[10px] text-[#7D776C]">
              {activeType.subLabel} · {faceStatus || "1.0×"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E2DDD2] text-xs font-medium text-[#4C4840] hover:text-[#191815] inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> Change
          </button>
        </motion.div>
      )}

      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LIVE PREVIEW */}
        <AnimatePresence>
          {sourceImg && (
            <motion.div
              key="passport-preview"
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-3 order-1"
            >
              <div className="bg-white/95 backdrop-blur-sm rounded-3xl border border-[#E5E0D5] p-4 sm:p-5 space-y-4 shadow-[0_12px_36px_rgba(25,24,21,0.05)]">
                {/* Single Drag-to-Crop */}
                <div className="bg-[#F3F0E9] rounded-2xl p-3.5 flex flex-col items-center gap-2.5">
                  <div className="w-full flex items-center justify-between text-[11px]">
                    <span className="text-[#7D776C] inline-flex items-center gap-1">
                      <Move className="w-3 h-3" /> Drag to adjust
                    </span>
                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => runAutoFace(sourceImg, activeType)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-[#E2DDD2] text-[#191815] text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer hover:border-[#191815]/30 transition-colors"
                      >
                        <ScanFace className="w-3 h-3" /> Auto Face
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => setShowFaceGuide((v) => !v)}
                        className="text-[10px] font-medium text-[#5C574D] hover:text-[#191815] cursor-pointer"
                      >
                        {showFaceGuide ? "Hide Guide" : "Show Guide"}
                      </button>
                    </div>
                  </div>

                  <div
                    ref={cropBoxRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{ aspectRatio: `${activeType.w} / ${totalTileH}` }}
                    className="relative w-36 sm:w-40 rounded-md overflow-hidden bg-white shadow-sm cursor-grab active:cursor-grabbing touch-none select-none"
                  >
                    {singlePreviewUrl && (
                      <img
                        src={singlePreviewUrl}
                        alt="Passport crop preview"
                        draggable={false}
                        className="w-full h-full object-contain pointer-events-none"
                      />
                    )}
                    {showFaceGuide && (
                      <div
                        aria-hidden="true"
                        style={{ bottom: `${stripHeightRatio * 100}%` }}
                        className="pointer-events-none absolute top-0 inset-x-0 flex items-center justify-center"
                      >
                        <div className="w-[62%] h-[62%] -mt-2 rounded-full border-2 border-dashed border-[#B88A44] shadow-[0_0_0_999px_rgba(25,24,21,0.12)]" />
                      </div>
                    )}
                  </div>

                  <div className="w-full max-w-[240px] flex items-center gap-2 text-[11px] text-[#4C4840]">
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
                    <span className="font-semibold w-9 text-right">{zoom.toFixed(1)}×</span>
                    {(zoom > 1.01 || panY !== DEFAULT_PAN_Y || panX !== 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          setZoom(1);
                          setPanX(0);
                          setPanY(DEFAULT_PAN_Y);
                          setFaceStatus("1.0× default");
                        }}
                        className="text-[10px] text-[#7D776C] hover:text-[#191815] underline shrink-0 cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Portrait Sheet Preview */}
                <div className="bg-[#F3F0E9] rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#7D776C] font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Grid className="w-3 h-3" /> {paper.label} Portrait · {layout.count} Copies
                    </span>
                    <span className="text-[#9A9488] tabular-nums">
                      {paper.w}×{paper.h} px
                    </span>
                  </div>

                  {sheetPreviewUrl && (
                    <motion.div
                      key={`${paper.id}-${layout.id}-${hasStamp ? "named" : "plain"}`}
                      initial={{ opacity: 0.7, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className="w-full flex justify-center"
                    >
                      <img
                        src={sheetPreviewUrl}
                        alt="Print sheet preview"
                        className="max-h-[300px] rounded-md border border-[#D4CEC2] shadow-sm bg-white object-contain"
                      />
                    </motion.div>
                  )}
                </div>

                {/* Highlighted Inline Download Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.975 }}
                    onClick={handleDownloadSingle}
                    className="py-3 px-4 rounded-2xl bg-[#FBF3E2] hover:bg-[#F5E7C8] border-2 border-[#C49245] text-[#5C3B0C] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_4px_14px_rgba(196,146,69,0.16)]"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Single Download</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.975 }}
                    onClick={handleDownloadSheet}
                    className="py-3 px-4 rounded-2xl bg-[#14533D] hover:bg-[#0F3F2E] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_10px_24px_rgba(20,83,61,0.28)]"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{copiesButtonLabel}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CONTROLS CARD */}
        <div className={`${sourceImg ? "lg:col-span-6 order-2" : "lg:col-span-12"}`}>
          <div className="bg-white/95 backdrop-blur-sm border border-[#E5E0D5] rounded-3xl p-5 space-y-5 shadow-[0_10px_32px_rgba(25,24,21,0.035)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-[#5C574D]">
                  Paper (Portrait)
                </label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#F3F0E9] border border-[#E7E2D8]">
                  {PAPER_SIZES.map((p) => {
                    const active = paperId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPaper(p)}
                        className={`relative py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-medium cursor-pointer transition-colors ${
                          active ? "text-white" : "text-[#5C574D] hover:text-[#191815]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="passportPaperPill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#191815] shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{p.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-[11px] font-semibold text-[#5C574D]">
                    Copies on Sheet
                  </label>
                  {hasStamp && (
                    <span className="text-[10px] text-[#8A8478]">Max 8 with name</span>
                  )}
                </div>

                <div
                  className={`grid gap-1 p-1 rounded-2xl bg-[#F3F0E9] border border-[#E7E2D8] ${
                    availableLayouts.length === 2 ? "grid-cols-2" : "grid-cols-3"
                  }`}
                >
                  {availableLayouts.map((item) => {
                    const active = layout.id === item.id;
                    const disabled = hasStamp && item.count > 8;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          if (!disabled) {
                            setLayoutId(item.id);
                            setAutoSwitchMsg("");
                          }
                        }}
                        title={disabled ? "Clear name to print more than 8 copies" : ""}
                        className={`relative py-2 px-1.5 rounded-xl text-[11px] sm:text-xs font-medium transition-colors ${
                          disabled
                            ? "text-[#B5AFA4] line-through cursor-not-allowed opacity-60"
                            : active
                            ? "text-white cursor-pointer"
                            : "text-[#5C574D] hover:text-[#191815] cursor-pointer"
                        }`}
                      >
                        {active && !disabled && (
                          <motion.span
                            layoutId="passportCopiesPill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#191815] shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{item.count} Copies</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-semibold text-[#5C574D]">
                Photo Type
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PHOTO_TYPES.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleSelectType(item)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      photoTypeId === item.id
                        ? "bg-[#191815] border-[#191815] text-white shadow-xs"
                        : "bg-[#FAF9F6] border-[#E5E0D5] text-[#4C4840] hover:border-[#191815]/35"
                    }`}
                  >
                    {item.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#EEEAE2]">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-[#5C574D]">
                  Name &amp; Date on Every Photo <span className="font-normal text-[#9A9488]">(Optional)</span>
                </label>
                {hasStamp && (
                  <button
                    type="button"
                    onClick={() => {
                      setStampName("");
                      setAutoSwitchMsg("");
                    }}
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
                  onChange={handleNameChange}
                  placeholder="Type name to add strip"
                  className="w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3.5 py-2.5 text-xs text-[#191815] uppercase outline-none placeholder:normal-case placeholder:text-[#A9A294] transition-colors"
                />
                <input
                  type="text"
                  value={stampDate}
                  onChange={(e) => setStampDate(e.target.value)}
                  placeholder="DD-MM-YYYY"
                  className={`w-full bg-[#FAF9F6] border border-[#DDD6C8] focus:border-[#191815] rounded-xl px-3.5 py-2.5 text-xs outline-none transition-colors ${
                    hasStamp ? "text-[#191815]" : "text-[#9A9488]"
                  }`}
                />
              </div>

              <AnimatePresence mode="wait">
                {autoSwitchMsg ? (
                  <motion.p
                    key="switch-note"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[11px] font-medium text-[#7C561E] bg-[#F7EFE0] border border-[#E6D6B7] rounded-xl px-3 py-1.5 inline-flex items-center gap-1.5"
                  >
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>{autoSwitchMsg}</span>
                  </motion.p>
                ) : (
                  <motion.p
                    key="default-note"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[10px] text-[#9A9488]"
                  >
                    {hasStamp
                      ? `Strip added below photo (zero crop change · max 8 copies).`
                      : "Leave name blank for plain photos (up to 12 copies)."}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="pt-2 border-t border-[#EEEAE2]">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                className="w-full flex items-center justify-between text-[11px] font-medium text-[#6B665C] hover:text-[#191815] cursor-pointer py-1"
              >
                <span>More adjustments (Border, Light &amp; Position)</span>
                {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              <AnimatePresence initial={false}>
                {showMore && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex gap-1.5">
                          {[
                            { id: "dark", label: "Dark Border" },
                            { id: "light", label: "Light" },
                            { id: "none", label: "None" },
                          ].map((b) => (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => setBorderStyle(b.id)}
                              className={`px-3 py-1.5 rounded-xl border text-xs cursor-pointer ${
                                borderStyle === b.id
                                  ? "bg-[#191815] border-[#191815] text-white"
                                  : "bg-[#FAF9F6] border-[#E5E0D5] text-[#6B665C]"
                              }`}
                            >
                              {b.label}
                            </button>
                          ))}
                        </div>

                        <div className="inline-flex p-1 rounded-xl bg-[#F3F0E9]">
                          <button
                            type="button"
                            onClick={() => setAlignMode("top")}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              alignMode === "top" ? "bg-white text-[#191815] shadow-xs" : "text-[#6B665C]"
                            }`}
                          >
                            Top
                          </button>
                          <button
                            type="button"
                            onClick={() => setAlignMode("center")}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                              alignMode === "center" ? "bg-white text-[#191815] shadow-xs" : "text-[#6B665C]"
                            }`}
                          >
                            Center
                          </button>
                        </div>
                      </div>

                      <label className="block space-y-1 text-xs">
                        <span className="flex items-center justify-between text-[#4C4840]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sun className="w-3.5 h-3.5" /> Brightness
                          </span>
                          <span className="font-semibold">{brightness}%</span>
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
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Sticky Download Bar — always visible on mobile & desktop via portal */}
      {sourceImg &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed bottom-0 inset-x-0 z-40 bg-white/92 backdrop-blur-xl border-t border-[#E2DDD2] shadow-[0_-10px_32px_rgba(25,24,21,0.1)] px-3.5 sm:px-6 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="max-w-5xl mx-auto grid grid-cols-12 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="col-span-5 py-3 px-2.5 sm:px-4 rounded-2xl bg-[#FBF3E2] hover:bg-[#F5E7C8] border-2 border-[#C49245] text-[#5C3B0C] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Single Download</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSheet}
                className="col-span-7 py-3 px-3 sm:px-5 rounded-2xl bg-[#14533D] hover:bg-[#0F3F2E] text-white text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 shadow-[0_8px_22px_rgba(20,83,61,0.28)] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {paper.short} · {layout.count} Copies Download
                </span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}