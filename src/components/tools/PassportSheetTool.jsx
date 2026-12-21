import { useState, useEffect, useRef, useMemo } from "react";
import {
  Upload,
  Download,
  RotateCcw,
  ZoomIn,
  MoveVertical,
  MoveHorizontal,
  Sun,
  Grid,
  Check,
} from "lucide-react";
import {
  loadImageFromFile,
  canvasToBlob,
  downloadBlob,
} from "../../utils/imageTools";

// Exact dimensions at 300 DPI (1 inch = 25.4 mm)
const PASSPORT_PRESETS = [
  {
    id: "in_passport",
    label: "Indian Passport",
    sub: "35 × 45 mm",
    w: 413,
    h: 531,
    layouts: [
      { id: "8up", count: 8, cols: 4, rows: 2, sheetW: 1800, sheetH: 1200, gap: 24, sheetLabel: "4×6 in" },
      { id: "6up", count: 6, cols: 3, rows: 2, sheetW: 1800, sheetH: 1200, gap: 36, sheetLabel: "4×6 in" },
      { id: "4up", count: 4, cols: 2, rows: 2, sheetW: 1800, sheetH: 1200, gap: 48, sheetLabel: "4×6 in" },
    ],
  },
  {
    id: "pan_card",
    label: "PAN Card",
    sub: "25 × 35 mm",
    w: 295,
    h: 413,
    layouts: [
      { id: "12up", count: 12, cols: 3, rows: 4, sheetW: 1200, sheetH: 1800, gap: 24, sheetLabel: "4×6 in" },
      { id: "8up", count: 8, cols: 4, rows: 2, sheetW: 1800, sheetH: 1200, gap: 36, sheetLabel: "4×6 in" },
    ],
  },
  {
    id: "us_visa",
    label: "US Visa / 2×2 in",
    sub: "51 × 51 mm",
    w: 600,
    h: 600,
    layouts: [
      { id: "6up", count: 6, cols: 3, rows: 2, sheetW: 2100, sheetH: 1500, gap: 32, sheetLabel: "5×7 in" },
      { id: "4up", count: 4, cols: 2, rows: 2, sheetW: 2100, sheetH: 1500, gap: 48, sheetLabel: "5×7 in" },
      { id: "2up", count: 2, cols: 2, rows: 1, sheetW: 1800, sheetH: 1200, gap: 60, sheetLabel: "4×6 in" },
    ],
  },
  {
    id: "stamp",
    label: "Stamp Size",
    sub: "20 × 25 mm",
    w: 236,
    h: 295,
    layouts: [
      { id: "18up", count: 18, cols: 6, rows: 3, sheetW: 1800, sheetH: 1200, gap: 28, sheetLabel: "4×6 in" },
      { id: "12up", count: 12, cols: 4, rows: 3, sheetW: 1800, sheetH: 1200, gap: 36, sheetLabel: "4×6 in" },
    ],
  },
];

function drawFramedPhoto(ctx, img, targetW, targetH, zoom, panX, panY, brightness) {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const coverScale = Math.max(targetW / imgW, targetH / imgH);
  const scale = coverScale * zoom;

  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const slackX = drawW - targetW;
  const slackY = drawH - targetH;

  const drawX = -slackX / 2 + (panX / 100) * (slackX / 2);
  const drawY = -slackY / 2 + (panY / 100) * (slackY / 2);

  ctx.save();
  ctx.filter = `brightness(${brightness}%)`;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function buildSingleCanvas(img, preset, zoom, panX, panY, brightness) {
  const canvas = document.createElement("canvas");
  canvas.width = preset.w;
  canvas.height = preset.h;
  const ctx = canvas.getContext("2d");
  drawFramedPhoto(ctx, img, preset.w, preset.h, zoom, panX, panY, brightness);
  return canvas;
}

function buildSheetCanvas(singleCanvas, preset, layout, showCutBorder) {
  const sheet = document.createElement("canvas");
  sheet.width = layout.sheetW;
  sheet.height = layout.sheetH;
  const ctx = sheet.getContext("2d");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, layout.sheetW, layout.sheetH);

  const gap = layout.gap;
  const gridW = layout.cols * preset.w + (layout.cols - 1) * gap;
  const gridH = layout.rows * preset.h + (layout.rows - 1) * gap;
  const startX = Math.round((layout.sheetW - gridW) / 2);
  const startY = Math.round((layout.sheetH - gridH) / 2);

  for (let r = 0; r < layout.rows; r++) {
    for (let c = 0; c < layout.cols; c++) {
      const x = startX + c * (preset.w + gap);
      const y = startY + r * (preset.h + gap);
      ctx.drawImage(singleCanvas, x, y, preset.w, preset.h);

      if (showCutBorder) {
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 1, y - 1, preset.w + 2, preset.h + 2);
      }
    }
  }

  const bottomMargin = layout.sheetH - (startY + gridH);
  if (bottomMargin >= 48) {
    ctx.fillStyle = "#94A3B8";
    ctx.font = "500 20px Arial, Helvetica, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `Shree Shyam Photo Studio · ${layout.sheetLabel} · ${preset.label} (${preset.sub}) · ${layout.count} copies · 300 DPI`,
      layout.sheetW / 2,
      layout.sheetH - Math.round(bottomMargin / 2)
    );
  }

  return sheet;
}

export default function PassportSheetTool() {
  const fileInputRef = useRef(null);
  const singleUrlRef = useRef("");
  const sheetUrlRef = useRef("");

  const [presetId, setPresetId] = useState("in_passport");
  const [layoutId, setLayoutId] = useState("8up");

  const [sourceFile, setSourceFile] = useState(null);
  const [sourceImg, setSourceImg] = useState(null);
  const [error, setError] = useState("");

  const [zoom, setZoom] = useState(1.1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(35);
  const [brightness, setBrightness] = useState(100);
  const [showCutBorder, setShowCutBorder] = useState(true);
  const [showFaceGuide, setShowFaceGuide] = useState(true);

  const [singlePreviewUrl, setSinglePreviewUrl] = useState("");
  const [sheetPreviewUrl, setSheetPreviewUrl] = useState("");

  const preset = useMemo(
    () => PASSPORT_PRESETS.find((p) => p.id === presetId) || PASSPORT_PRESETS[0],
    [presetId]
  );

  const layout = useMemo(
    () => preset.layouts.find((l) => l.id === layoutId) || preset.layouts[0],
    [preset, layoutId]
  );

  const handleSelectPreset = (nextPreset) => {
    setPresetId(nextPreset.id);
    setLayoutId(nextPreset.layouts[0].id);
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
      setZoom(1.1);
      setPanX(0);
      setPanY(35);
      setBrightness(100);
    } catch (err) {
      setError(err?.message || "Could not open image.");
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setSourceImg(null);
    setError("");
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

  useEffect(() => {
    if (!sourceImg) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const single = buildSingleCanvas(
          sourceImg,
          preset,
          zoom,
          panX,
          panY,
          brightness
        );
        const sheet = buildSheetCanvas(single, preset, layout, showCutBorder);

        const [singleBlob, sheetBlob] = await Promise.all([
          canvasToBlob(single, "image/jpeg", 0.92),
          canvasToBlob(sheet, "image/jpeg", 0.88),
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
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sourceImg, preset, layout, zoom, panX, panY, brightness, showCutBorder]);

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
      preset,
      zoom,
      panX,
      panY,
      brightness
    );
    const blob = await canvasToBlob(single, "image/jpeg", 0.97);
    downloadBlob(blob, `${preset.id}-single-300dpi.jpg`);
  };

  const handleDownloadSheet = async () => {
    if (!sourceImg) return;
    const single = buildSingleCanvas(
      sourceImg,
      preset,
      zoom,
      panX,
      panY,
      brightness
    );
    const sheet = buildSheetCanvas(single, preset, layout, showCutBorder);
    const blob = await canvasToBlob(sheet, "image/jpeg", 0.97);
    downloadBlob(
      blob,
      `${preset.id}-${layout.count}up-${layout.sheetLabel.replace(/\s+/g, "")}.jpg`
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: Single Crop + Sheet Preview */}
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
                Upload Portrait Photo
              </p>
              <p className="text-xs text-[#7D776C] max-w-xs mb-6">
                300 DPI print-ready sheet.
              </p>
              <span className="px-6 py-2.5 rounded-full bg-[#191815] text-white text-xs font-semibold tracking-wide">
                Choose Photo
              </span>
            </button>
          ) : (
            <div className="w-full space-y-5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#6B665C] truncate max-w-[75%]">
                  {sourceFile?.name}
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[#6B665C] hover:text-[#191815] inline-flex items-center gap-1 font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Change
                </button>
              </div>

              {/* Single Crop Preview */}
              <div className="flex flex-col items-center gap-3 bg-[#F3F0E9] border border-[#E7E2D8] rounded-2xl p-4">
                <div className="w-full flex items-center justify-between text-[10px] uppercase tracking-wider text-[#7D776C] font-medium">
                  <span>Single · {preset.sub}</span>
                  <button
                    type="button"
                    onClick={() => setShowFaceGuide((v) => !v)}
                    className="text-[#9A6F2E] hover:underline cursor-pointer"
                  >
                    {showFaceGuide ? "Hide Guide" : "Show Guide"}
                  </button>
                </div>

                <div
                  style={{ aspectRatio: `${preset.w} / ${preset.h}` }}
                  className="relative w-40 sm:w-44 rounded-lg overflow-hidden bg-white shadow-[0_10px_24px_rgba(25,24,21,0.1)] border border-[#E2DDD2]"
                >
                  {singlePreviewUrl && (
                    <img
                      src={singlePreviewUrl}
                      alt="Passport crop"
                      className="w-full h-full object-cover"
                    />
                  )}
                  {showFaceGuide && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      <div className="w-[62%] h-[58%] -mt-3 rounded-full border-2 border-dashed border-[#B88A44]/90 shadow-[0_0_0_999px_rgba(25,24,21,0.16)]" />
                    </div>
                  )}
                </div>
              </div>

              {/* Print Sheet Preview */}
              <div className="bg-[#F3F0E9] border border-[#E7E2D8] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#7D776C] font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Grid className="w-3 h-3 text-[#B88A44]" />
                    {layout.sheetLabel} · {layout.count} Copies
                  </span>
                  <span className="text-[#9A6F2E]">
                    {layout.sheetW}×{layout.sheetH} px
                  </span>
                </div>

                {sheetPreviewUrl && (
                  <div className="w-full flex justify-center">
                    <img
                      src={sheetPreviewUrl}
                      alt="Print sheet preview"
                      className="max-h-[240px] rounded-md border border-[#E2DDD2] shadow-[0_10px_24px_rgba(25,24,21,0.08)] bg-white object-contain"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadSingle}
                  className="py-3 px-4 rounded-2xl bg-[#FAF9F6] border border-[#DDD6C8] text-[#191815] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#F3F0E9] transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#B88A44]" />
                  <span>Single HD JPG</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadSheet}
                  className="py-3 px-4 rounded-2xl bg-[#191815] hover:bg-[#2C2A25] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{layout.count}-Copy Sheet</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
            {error}
          </p>
        )}
      </div>

      {/* RIGHT: Controls */}
      <div className="lg:col-span-6 space-y-5">
        <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-3.5">
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
            1. Standard Size
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            {PASSPORT_PRESETS.map((item) => {
              const active = presetId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPreset(item)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#B88A44] bg-[#F7EFE0] text-[#191815]"
                      : "border-[#E7E2D8] bg-[#FAF9F6] text-[#4C4840] hover:border-[#C9B99B]"
                  }`}
                >
                  <p className="text-xs font-semibold">{item.label}</p>
                  <p className="text-[10px] text-[#7D776C] mt-0.5">{item.sub}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-3.5">
          <label className="block text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
            2. Sheet Layout
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {preset.layouts.map((item) => {
              const active = layout.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLayoutId(item.id)}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                    active
                      ? "bg-[#191815] border-[#191815] text-white"
                      : "border-[#E7E2D8] bg-[#FAF9F6] text-[#4C4840] hover:border-[#C9B99B]"
                  }`}
                >
                  <p className="text-sm font-bold">{item.count}</p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      active ? "text-white/75" : "text-[#7D776C]"
                    }`}
                  >
                    {item.sheetLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E7E2D8] rounded-3xl p-5 shadow-[0_6px_24px_rgba(25,24,21,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#7D776C] font-semibold">
              3. Crop &amp; Light
            </span>
            <button
              type="button"
              onClick={() => {
                setZoom(1.1);
                setPanX(0);
                setPanY(35);
                setBrightness(100);
              }}
              className="text-[11px] font-medium text-[#9A6F2E] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-[#4C4840]">
                <span className="inline-flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-[#B88A44]" /> Zoom
                </span>
                <span className="font-medium">{zoom.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min={1}
                max={2.4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#191815]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-[#4C4840]">
                <span className="inline-flex items-center gap-1.5">
                  <MoveVertical className="w-3.5 h-3.5 text-[#B88A44]" /> Up /
                  Down
                </span>
                <span className="font-medium">{panY}%</span>
              </span>
              <input
                type="range"
                min={-100}
                max={100}
                step={1}
                value={panY}
                onChange={(e) => setPanY(Number(e.target.value))}
                className="w-full accent-[#191815]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-[#4C4840]">
                <span className="inline-flex items-center gap-1.5">
                  <MoveHorizontal className="w-3.5 h-3.5 text-[#B88A44]" /> Left
                  / Right
                </span>
                <span className="font-medium">{panX}%</span>
              </span>
              <input
                type="range"
                min={-100}
                max={100}
                step={1}
                value={panX}
                onChange={(e) => setPanX(Number(e.target.value))}
                className="w-full accent-[#191815]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-[#4C4840]">
                <span className="inline-flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-[#B88A44]" /> Brightness
                </span>
                <span className="font-medium">{brightness}%</span>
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

          <button
            type="button"
            onClick={() => setShowCutBorder((v) => !v)}
            className={`w-full py-2.5 px-4 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
              showCutBorder
                ? "border-[#B88A44] bg-[#F7EFE0] text-[#7C561E]"
                : "border-[#E7E2D8] bg-[#FAF9F6] text-[#6B665C] hover:text-[#191815]"
            }`}
          >
            {showCutBorder && <Check className="w-3.5 h-3.5" />}
            <span>Cut Border</span>
          </button>
        </section>
      </div>
    </div>
  );
}