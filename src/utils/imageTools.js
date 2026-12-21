export function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load image."));
    };
    img.src = url;
  });
}

export function canvasToBlob(canvas, type = "image/jpeg", quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Export failed."));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function applyCleanSignatureFilter(ctx, width, height, inkStrength = "normal") {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Threshold tuning for soft, normal, or dark crisp ink on pure white
  const presets = {
    soft: { whitePoint: 190, blackPoint: 70, darkVal: 35 },
    normal: { whitePoint: 175, blackPoint: 100, darkVal: 18 },
    dark: { whitePoint: 162, blackPoint: 122, darkVal: 8 },
  };
  const { whitePoint, blackPoint, darkVal } = presets[inkStrength] || presets.normal;

  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    let val;
    if (gray >= whitePoint) {
      val = 255;
    } else if (gray <= blackPoint) {
      val = darkVal;
    } else {
      const t = (gray - blackPoint) / (whitePoint - blackPoint);
      val = Math.round(darkVal + t * (255 - darkVal));
    }
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
  }

  ctx.putImageData(imageData, 0, 0);
}

function fitFontSize(ctx, lines, maxWidth, startSize, minSize = 10) {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `700 ${size}px Arial, Helvetica, sans-serif`;
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    if (widest <= maxWidth) return size;
    size -= 1;
  }
  return minSize;
}

function renderToCanvas({
  img,
  photoW,
  photoH,
  totalH,
  fitMode,
  bgColor,
  cleanWhiteBg,
  inkStrength,
  stampLines,
}) {
  const canvas = document.createElement("canvas");
  canvas.width = photoW;
  canvas.height = totalH;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, photoW, totalH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, photoW, photoH);
  ctx.clip();

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const scale =
    fitMode === "contain"
      ? Math.min(photoW / imgW, photoH / imgH)
      : Math.max(photoW / imgW, photoH / imgH);

  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const offsetX = (photoW - drawW) / 2;
  const offsetY =
    fitMode === "contain" ? (photoH - drawH) / 2 : (photoH - drawH) * 0.22;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, offsetX, drawH > 0 ? offsetY : 0, drawW, drawH);

  if (cleanWhiteBg) {
    applyCleanSignatureFilter(ctx, photoW, photoH, inkStrength);
  }
  ctx.restore();

  const stripHeight = totalH - photoH;
  if (stampLines.length > 0 && stripHeight > 0) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, photoH, photoW, stripHeight);

    ctx.strokeStyle = "#E4E4E7";
    ctx.lineWidth = Math.max(1, Math.round(photoW / 500));
    ctx.beginPath();
    ctx.moveTo(0, photoH + 0.5);
    ctx.lineTo(photoW, photoH + 0.5);
    ctx.stroke();

    const startFont = Math.floor(
      stripHeight / (stampLines.length === 2 ? 2.45 : 1.7)
    );
    const fontSize = fitFontSize(
      ctx,
      stampLines,
      photoW * 0.92,
      Math.max(10, startFont),
      8
    );

    ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (stampLines.length === 1) {
      ctx.fillText(stampLines[0], photoW / 2, photoH + stripHeight / 2);
    } else {
      ctx.fillText(stampLines[0], photoW / 2, photoH + stripHeight * 0.33);
      ctx.fillText(stampLines[1], photoW / 2, photoH + stripHeight * 0.72);
    }
  }

  return canvas;
}

async function compressCanvasToTarget(canvas, minBytes, maxBytes, minQuality = 0.05) {
  let bestBlob = await canvasToBlob(canvas, "image/jpeg", 0.94);
  let bestQuality = 0.94;

  if (bestBlob.size < minBytes) {
    const maxQBlob = await canvasToBlob(canvas, "image/jpeg", 1.0);
    if (maxQBlob.size <= maxBytes) {
      return { blob: maxQBlob, quality: 1.0 };
    }
    return { blob: bestBlob, quality: bestQuality };
  }

  if (bestBlob.size <= maxBytes) {
    return { blob: bestBlob, quality: bestQuality };
  }

  let low = minQuality;
  let high = 0.94;
  let found = null;
  let foundQ = minQuality;

  for (let i = 0; i < 8; i++) {
    const mid = (low + high) / 2;
    const candidate = await canvasToBlob(canvas, "image/jpeg", mid);
    if (candidate.size <= maxBytes) {
      found = candidate;
      foundQ = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  if (found) {
    return { blob: found, quality: foundQ };
  }

  const fallback = await canvasToBlob(canvas, "image/jpeg", minQuality);
  return { blob: fallback, quality: minQuality };
}

export async function resizeAndCompressImage({
  sourceFile = null,
  img,
  keepOriginalSize = true,
  qualityMode = "original", // "original" | "target"
  targetWidth,
  targetHeight,
  fitMode = "cover",
  bgColor = "#FFFFFF",
  cleanWhiteBg = false,
  inkStrength = "normal",
  stampEnabled = false,
  stampName = "",
  stampDate = "",
  minKB = 0,
  maxKB = 50,
}) {
  const nameLine = stampName.trim().toUpperCase();
  const dateLine = stampDate.trim();
  const stampLines = stampEnabled ? [nameLine, dateLine].filter(Boolean) : [];

  // Pass untouched original file when no resize/filter/compression is requested
  if (
    qualityMode === "original" &&
    keepOriginalSize &&
    !stampEnabled &&
    !cleanWhiteBg &&
    sourceFile
  ) {
    return {
      blob: sourceFile,
      size: sourceFile.size,
      quality: 100,
      width: img.naturalWidth,
      height: img.naturalHeight,
      status: "original",
    };
  }

  const computeDims = (scaleFactor = 1) => {
    const baseW = keepOriginalSize
      ? img.naturalWidth
      : Math.max(50, Math.round(Number(targetWidth) || 350));
    const baseH = keepOriginalSize
      ? img.naturalHeight
      : Math.max(40, Math.round(Number(targetHeight) || 450));

    const w = Math.max(50, Math.round(baseW * scaleFactor));
    const h = Math.max(40, Math.round(baseH * scaleFactor));

    if (stampLines.length === 0) {
      return { photoW: w, photoH: h, totalH: h };
    }

    if (keepOriginalSize) {
      // Append strip below so original HD photo is never cropped
      const stripH = Math.max(
        36,
        Math.round(h * (stampLines.length === 2 ? 0.16 : 0.1))
      );
      return { photoW: w, photoH: h, totalH: h + stripH };
    }

    const stripH = Math.max(
      24,
      Math.round(h * (stampLines.length === 2 ? 0.2 : 0.14))
    );
    return { photoW: w, photoH: h - stripH, totalH: h };
  };

  if (qualityMode === "original") {
    const { photoW, photoH, totalH } = computeDims(1);
    const canvas = renderToCanvas({
      img,
      photoW,
      photoH,
      totalH,
      fitMode: keepOriginalSize ? "contain" : fitMode,
      bgColor,
      cleanWhiteBg,
      inkStrength,
      stampLines,
    });
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.97);
    return {
      blob,
      size: blob.size,
      quality: 97,
      width: photoW,
      height: totalH,
      status: "original",
    };
  }

  const safeMinKB = Math.max(0, Number(minKB) || 0);
  const safeMaxKB = Math.max(safeMinKB > 0 ? safeMinKB : 1, Number(maxKB) || 50);
  const minBytes = Math.round(safeMinKB * 1024);
  const maxBytes = Math.round(safeMaxKB * 1024);

  let scaleFactor = 1;
  let finalDims = computeDims(1);
  let best = null;

  if (keepOriginalSize) {
    // Gracefully reduce resolution only if needed to preserve visual sharpness under target KB
    for (let attempt = 0; attempt < 8; attempt++) {
      const dims = computeDims(scaleFactor);
      const canvas = renderToCanvas({
        img,
        ...dims,
        fitMode: "contain",
        bgColor,
        cleanWhiteBg,
        inkStrength,
        stampLines,
      });

      const attemptRes = await compressCanvasToTarget(canvas, minBytes, maxBytes, 0.45);
      finalDims = dims;
      best = attemptRes;

      if (attemptRes.blob.size <= maxBytes || Math.max(dims.photoW, dims.photoH) <= 220) {
        break;
      }
      scaleFactor *= 0.78;
    }

    if (best.blob.size > maxBytes) {
      const canvas = renderToCanvas({
        img,
        ...finalDims,
        fitMode: "contain",
        bgColor,
        cleanWhiteBg,
        inkStrength,
        stampLines,
      });
      best = await compressCanvasToTarget(canvas, minBytes, maxBytes, 0.08);
    }
  } else {
    const canvas = renderToCanvas({
      img,
      ...finalDims,
      fitMode,
      bgColor,
      cleanWhiteBg,
      inkStrength,
      stampLines,
    });
    best = await compressCanvasToTarget(canvas, minBytes, maxBytes, 0.05);
  }

  let status = "ok";
  if (safeMinKB > 0 && best.blob.size < minBytes) status = "below";
  if (best.blob.size > maxBytes) status = "above";

  return {
    blob: best.blob,
    size: best.blob.size,
    quality: Math.round(best.quality * 100),
    width: finalDims.photoW,
    height: finalDims.totalH,
    status,
  };
}