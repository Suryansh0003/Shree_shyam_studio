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

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function getTransformedSource(img, rotation = 0, flipH = false) {
  const normRot = ((rotation % 360) + 360) % 360;
  if (normRot === 0 && !flipH) {
    return { source: img, width: img.naturalWidth, height: img.naturalHeight };
  }

  const swap = normRot === 90 || normRot === 270;
  const w = swap ? img.naturalHeight : img.naturalWidth;
  const h = swap ? img.naturalWidth : img.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.translate(w / 2, h / 2);
  if (flipH) ctx.scale(-1, 1);
  ctx.rotate((normRot * Math.PI) / 180);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  return { source: canvas, width: w, height: h };
}

function framingFromFaceBox(imgW, imgH, targetW, targetH, faceCx, faceCy, faceH) {
  const coverScale = Math.max(targetW / imgW, targetH / imgH);
  const desiredScale = (targetH * 0.5) / Math.max(faceH, 1);
  const zoom = clamp(desiredScale / coverScale, 1.0, 3.8);

  const scale = coverScale * zoom;
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const slackX = Math.max(0, drawW - targetW);
  const slackY = Math.max(0, drawH - targetH);

  const drawX = targetW * 0.5 - faceCx * scale;
  const drawY = targetH * 0.44 - faceCy * scale;

  const panX =
    slackX > 1 ? clamp(((drawX + slackX / 2) / (slackX / 2)) * 100, -100, 100) : 0;
  const panY =
    slackY > 1 ? clamp(((drawY + slackY / 2) / (slackY / 2)) * 100, -100, 100) : 0;

  return {
    zoom: Math.round(zoom * 20) / 20,
    panX: Math.round(panX),
    panY: Math.round(panY),
  };
}

export async function detectFaceFraming(img, targetW, targetH) {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;

  if (typeof window !== "undefined" && "FaceDetector" in window) {
    try {
      const detector = new window.FaceDetector({
        fastMode: true,
        maxDetectedFaces: 3,
      });
      const faces = await detector.detect(img);
      if (faces && faces.length > 0) {
        const largest = faces.reduce((best, curr) => {
          const bestArea = best.boundingBox.width * best.boundingBox.height;
          const currArea = curr.boundingBox.width * curr.boundingBox.height;
          return currArea > bestArea ? curr : best;
        });
        const box = largest.boundingBox;
        const framing = framingFromFaceBox(
          imgW,
          imgH,
          targetW,
          targetH,
          box.x + box.width / 2,
          box.y + box.height / 2,
          box.height
        );
        return { ...framing, method: "detected" };
      }
    } catch {
      // Fallback below
    }
  }

  try {
    const sampleW = 120;
    const sampleH = Math.max(80, Math.round((imgH / imgW) * sampleW));
    const canvas = document.createElement("canvas");
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, sampleW, sampleH);
    const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

    let sumW = 0;
    let sumX = 0;
    let sumY = 0;
    let sumY2 = 0;
    let count = 0;

    const minX = Math.floor(sampleW * 0.1);
    const maxX = Math.ceil(sampleW * 0.9);
    const minY = Math.floor(sampleH * 0.04);
    const maxY = Math.ceil(sampleH * 0.72);

    for (let y = minY; y < maxY; y++) {
      for (let x = minX; x < maxX; x++) {
        const idx = (y * sampleW + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const Y = 0.299 * r + 0.587 * g + 0.114 * b;
        const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        if (Y > 60 && Y < 235 && Cb >= 78 && Cb <= 125 && Cr >= 134 && Cr <= 173) {
          const nx = (x / sampleW - 0.5) / 0.3;
          const ny = (y / sampleH - 0.32) / 0.28;
          const w = Math.exp(-0.5 * (nx * nx + ny * ny));
          if (w > 0.12) {
            sumW += w;
            sumX += x * w;
            sumY += y * w;
            sumY2 += y * y * w;
            count += 1;
          }
        }
      }
    }

    if (count > sampleW * sampleH * 0.015 && sumW > 0) {
      const cx = (sumX / sumW) * (imgW / sampleW);
      const meanY = sumY / sumW;
      const stdY = Math.sqrt(Math.max(1, sumY2 / sumW - meanY * meanY));
      const cy = meanY * (imgH / sampleH);
      const estFaceH = clamp(stdY * 2.7, sampleH * 0.18, sampleH * 0.55) * (imgH / sampleH);

      const framing = framingFromFaceBox(imgW, imgH, targetW, targetH, cx, cy, estFaceH);
      return { ...framing, method: "estimated" };
    }
  } catch {
    // Ignore canvas read failure
  }

  return { zoom: 1.15, panX: 0, panY: 42, method: "fallback" };
}

function applyCleanSignatureFilter(
  ctx,
  width,
  height,
  inkStrength = "normal",
  inkColor = "black"
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const presets = {
    soft: { whitePoint: 190, blackPoint: 70, darkVal: 35 },
    normal: { whitePoint: 175, blackPoint: 100, darkVal: 18 },
    dark: { whitePoint: 162, blackPoint: 122, darkVal: 8 },
  };
  const { whitePoint, blackPoint, darkVal } = presets[inkStrength] || presets.normal;

  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    let t;
    if (gray >= whitePoint) {
      t = 1;
    } else if (gray <= blackPoint) {
      t = 0;
    } else {
      t = (gray - blackPoint) / (whitePoint - blackPoint);
    }

    if (inkColor === "blue") {
      // Smooth transition from deep ballpoint blue to pure white paper
      const rDark = darkVal;
      const gDark = Math.min(255, darkVal + 24);
      const bDark = Math.min(255, darkVal + 135);
      data[i] = Math.round(rDark + t * (255 - rDark));
      data[i + 1] = Math.round(gDark + t * (255 - gDark));
      data[i + 2] = Math.round(bDark + t * (255 - bDark));
    } else {
      const val = Math.round(darkVal + t * (255 - darkVal));
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    }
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
  source,
  srcW,
  srcH,
  photoW,
  photoH,
  totalH,
  fitMode,
  bgColor,
  cleanWhiteBg,
  inkStrength,
  inkColor,
  brightness,
  contrast,
  paddingPct,
  borderStyle,
  stampLines,
  zoom = 1,
  panX = 0,
  panY = 0,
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

  const padFactor = clamp(Number(paddingPct) || 0, 0, 30) / 100;
  const innerW = Math.max(10, photoW * (1 - padFactor * 2));
  const innerH = Math.max(10, photoH * (1 - padFactor * 2));
  const innerX = (photoW - innerW) / 2;
  const innerY = (photoH - innerH) / 2;

  let drawW;
  let drawH;
  let offsetX;
  let offsetY;

  if (fitMode === "contain") {
    const scale = Math.min(innerW / srcW, innerH / srcH);
    drawW = srcW * scale;
    drawH = srcH * scale;
    offsetX = innerX + (innerW - drawW) / 2;
    offsetY = innerY + (innerH - drawH) / 2;
  } else {
    const safeZoom = clamp(Number(zoom) || 1, 1, 4);
    const safePanX = clamp(Number(panX) || 0, -100, 100);
    const safePanY = clamp(Number(panY) || 0, -100, 100);

    const coverScale = Math.max(innerW / srcW, innerH / srcH);
    const scale = coverScale * safeZoom;
    drawW = srcW * scale;
    drawH = srcH * scale;

    const slackX = Math.max(0, drawW - innerW);
    const slackY = Math.max(0, drawH - innerH);
    offsetX = innerX - slackX / 2 + (safePanX / 100) * (slackX / 2);
    offsetY = innerY - slackY / 2 + (safePanY / 100) * (slackY / 2);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (brightness !== 100 || contrast !== 100) {
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
  }
  ctx.drawImage(source, offsetX, offsetY, drawW, drawH);
  ctx.filter = "none";

  if (cleanWhiteBg) {
    applyCleanSignatureFilter(ctx, photoW, photoH, inkStrength, inkColor);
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

  if (borderStyle && borderStyle !== "none") {
    const bw = Math.max(2, Math.round(Math.min(photoW, totalH) * 0.008));
    ctx.strokeStyle = borderStyle === "dark" ? "#1E293B" : "#94A3B8";
    ctx.lineWidth = bw;
    ctx.strokeRect(bw / 2, bw / 2, photoW - bw, totalH - bw);
  }

  return canvas;
}

async function compressCanvasToTarget(
  canvas,
  mimeType,
  minBytes,
  maxBytes,
  minQuality = 0.05
) {
  const effectiveMime = mimeType === "image/webp" ? "image/webp" : "image/jpeg";
  let bestBlob = await canvasToBlob(canvas, effectiveMime, 0.94);
  let bestQuality = 0.94;

  if (bestBlob.size < minBytes) {
    const maxQBlob = await canvasToBlob(canvas, effectiveMime, 1.0);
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
    const candidate = await canvasToBlob(canvas, effectiveMime, mid);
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

  const fallback = await canvasToBlob(canvas, effectiveMime, minQuality);
  return { blob: fallback, quality: minQuality };
}

export async function resizeAndCompressImage({
  sourceFile = null,
  img,
  keepOriginalSize = true,
  qualityMode = "original",
  targetWidth,
  targetHeight,
  fitMode = "cover",
  bgColor = "#FFFFFF",
  cleanWhiteBg = false,
  inkStrength = "normal",
  inkColor = "black",
  brightness = 100,
  contrast = 100,
  rotation = 0,
  flipH = false,
  paddingPct = 0,
  borderStyle = "none",
  outputFormat = "image/jpeg",
  stampEnabled = false,
  stampName = "",
  stampDate = "",
  minKB = 0,
  maxKB = 50,
  zoom = 1,
  panX = 0,
  panY = 0,
  hasCustomCrop = false,
}) {
  const nameLine = stampName.trim().toUpperCase();
  const dateLine = stampDate.trim();
  const stampLines = stampEnabled ? [nameLine, dateLine].filter(Boolean) : [];
  const normRot = ((rotation % 360) + 360) % 360;
  const isUntouchedFormat =
    !sourceFile?.type || sourceFile.type === outputFormat;

  const isUntouched =
    qualityMode === "original" &&
    keepOriginalSize &&
    !stampEnabled &&
    !cleanWhiteBg &&
    !hasCustomCrop &&
    brightness === 100 &&
    contrast === 100 &&
    normRot === 0 &&
    !flipH &&
    borderStyle === "none" &&
    Number(paddingPct || 0) === 0 &&
    isUntouchedFormat &&
    sourceFile;

  if (isUntouched) {
    return {
      blob: sourceFile,
      size: sourceFile.size,
      quality: 100,
      width: img.naturalWidth,
      height: img.naturalHeight,
      status: "original",
    };
  }

  const { source, width: srcW, height: srcH } = getTransformedSource(
    img,
    normRot,
    flipH
  );

  const computeDims = (scaleFactor = 1) => {
    const baseW = keepOriginalSize
      ? srcW
      : Math.max(50, Math.round(Number(targetWidth) || 350));
    const baseH = keepOriginalSize
      ? srcH
      : Math.max(40, Math.round(Number(targetHeight) || 450));

    const w = Math.max(50, Math.round(baseW * scaleFactor));
    const h = Math.max(40, Math.round(baseH * scaleFactor));

    if (stampLines.length === 0) {
      return { photoW: w, photoH: h, totalH: h };
    }

    if (keepOriginalSize) {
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
      source,
      srcW,
      srcH,
      photoW,
      photoH,
      totalH,
      fitMode: keepOriginalSize && !hasCustomCrop ? "contain" : fitMode,
      bgColor,
      cleanWhiteBg,
      inkStrength,
      inkColor,
      brightness,
      contrast,
      paddingPct,
      borderStyle,
      stampLines,
      zoom,
      panX,
      panY,
    });
    const exportMime =
      outputFormat === "image/png" || outputFormat === "image/webp"
        ? outputFormat
        : "image/jpeg";
    const blob = await canvasToBlob(canvas, exportMime, 0.97);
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
    for (let attempt = 0; attempt < 8; attempt++) {
      const dims = computeDims(scaleFactor);
      const canvas = renderToCanvas({
        source,
        srcW,
        srcH,
        ...dims,
        fitMode: hasCustomCrop ? "cover" : "contain",
        bgColor,
        cleanWhiteBg,
        inkStrength,
        inkColor,
        brightness,
        contrast,
        paddingPct,
        borderStyle,
        stampLines,
        zoom,
        panX,
        panY,
      });

      const attemptRes = await compressCanvasToTarget(
        canvas,
        outputFormat,
        minBytes,
        maxBytes,
        0.45
      );
      finalDims = dims;
      best = attemptRes;

      if (attemptRes.blob.size <= maxBytes || Math.max(dims.photoW, dims.photoH) <= 220) {
        break;
      }
      scaleFactor *= 0.78;
    }

    if (best.blob.size > maxBytes) {
      const canvas = renderToCanvas({
        source,
        srcW,
        srcH,
        ...finalDims,
        fitMode: hasCustomCrop ? "cover" : "contain",
        bgColor,
        cleanWhiteBg,
        inkStrength,
        inkColor,
        brightness,
        contrast,
        paddingPct,
        borderStyle,
        stampLines,
        zoom,
        panX,
        panY,
      });
      best = await compressCanvasToTarget(
        canvas,
        outputFormat,
        minBytes,
        maxBytes,
        0.08
      );
    }
  } else {
    const canvas = renderToCanvas({
      source,
      srcW,
      srcH,
      ...finalDims,
      fitMode,
      bgColor,
      cleanWhiteBg,
      inkStrength,
      inkColor,
      brightness,
      contrast,
      paddingPct,
      borderStyle,
      stampLines,
      zoom,
      panX,
      panY,
    });
    best = await compressCanvasToTarget(
      canvas,
      outputFormat,
      minBytes,
      maxBytes,
      0.05
    );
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