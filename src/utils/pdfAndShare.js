export function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function releaseCanvas(canvas) {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
}

export function isInAppBrowser() {
  if (typeof navigator === "undefined") return false;
  return /Instagram|FBAN|FBAV|Line|WhatsApp|Snapchat|wv/i.test(
    navigator.userAgent || ""
  );
}

async function loadImageFromFile(file) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        naturalWidth: bitmap.width,
        naturalHeight: bitmap.height,
        width: bitmap.width,
        height: bitmap.height,
        _bitmap: bitmap,
        close() {
          try {
            bitmap.close();
          } catch {
            // Ignore
          }
        },
      };
    } catch {
      // Fallback below
    }
  }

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

function canvasToBlob(canvas, type = "image/jpeg", quality = 0.92) {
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
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function buildWhatsAppUrl(phoneDigits, message = "") {
  let digits = String(phoneDigits || "").replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  const trimmed = String(message || "").trim();
  if (!digits) {
    return trimmed
      ? `https://wa.me/?text=${encodeURIComponent(trimmed)}`
      : "https://wa.me/";
  }
  return trimmed
    ? `https://wa.me/${digits}?text=${encodeURIComponent(trimmed)}`
    : `https://wa.me/${digits}`;
}

export async function shareOrOpenWhatsApp({
  blob,
  filename,
  phoneDigits,
  message = "",
  preferDirectNumber = false,
}) {
  const url = buildWhatsAppUrl(phoneDigits, message);

  // 1. Mobile native share (file-only, no extra text/quote)
  if (
    !preferDirectNumber &&
    blob &&
    filename &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof File === "function"
  ) {
    try {
      const file = new File([blob], filename, {
        type: blob.type || "application/octet-stream",
      });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return { method: "native-share" };
      }
    } catch (err) {
      if (err?.name === "AbortError") return { method: "cancelled" };
    }
  }

  // 2. Auto-download file first, then open WhatsApp chat
  if (blob && filename) {
    downloadBlob(blob, filename);
  }

  if (typeof window !== "undefined") {
    setTimeout(() => {
      window.open(url, "_blank", "noopener,noreferrer");
    }, 350);
  }
  return { method: "wa-link", url };
}

function encodePdfFromJpegPages(pages) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let byteLen = 0;

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteLen += bytes.length;
  };

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteLen += bytes.length;
  };

  pushStr("%PDF-1.4\n");

  const catalogId = 1;
  const pagesId = 2;
  const pageEntries = pages.map((_, idx) => ({
    pageId: 3 + idx * 3,
    contentId: 4 + idx * 3,
    imageId: 5 + idx * 3,
  }));

  const setObjOffset = (id) => {
    offsets[id] = byteLen;
  };

  setObjOffset(catalogId);
  pushStr(
    `${catalogId} 0 obj\n<< /Type /Catalog /Pages ${pagesId} 0 R >>\nendobj\n`
  );

  const kidsRefs = pageEntries.map((p) => `${p.pageId} 0 R`).join(" ");
  setObjOffset(pagesId);
  pushStr(
    `${pagesId} 0 obj\n<< /Type /Pages /Kids [ ${kidsRefs} ] /Count ${pages.length} >>\nendobj\n`
  );

  pages.forEach((page, i) => {
    const { pageId, contentId, imageId } = pageEntries[i];
    const {
      widthPt,
      heightPt,
      xPt,
      yPt,
      drawWpt,
      drawHpt,
      imgW,
      imgH,
      jpegBytes,
    } = page;

    const streamCmd = `q ${drawWpt.toFixed(2)} 0 0 ${drawHpt.toFixed(
      2
    )} ${xPt.toFixed(2)} ${yPt.toFixed(2)} cm /Im0 Do Q\n`;
    const streamBytes = encoder.encode(streamCmd);

    setObjOffset(pageId);
    pushStr(
      `${pageId} 0 obj\n<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${widthPt.toFixed(
        2
      )} ${heightPt.toFixed(
        2
      )}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );

    setObjOffset(contentId);
    pushStr(
      `${contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`
    );
    pushBytes(streamBytes);
    pushStr(`\nendstream\nendobj\n`);

    setObjOffset(imageId);
    pushStr(
      `${imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr(`\nendstream\nendobj\n`);
  });

  const xrefOffset = byteLen;
  const totalObjs = 2 + pages.length * 3;
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr("0000000000 65535 f \n");
  for (let id = 1; id <= totalObjs; id++) {
    pushStr(`${String(offsets[id] || 0).padStart(10, "0")} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${totalObjs + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks, { type: "application/pdf" });
}

export async function buildPdfFromImages(
  files,
  { pageSize = "a4", maxKB = 0 } = {}
) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("Please select at least one image.");
  }

  const maxBytes = Number(maxKB) > 0 ? Math.round(Number(maxKB) * 1024) : 0;
  const perImageBudget =
    maxBytes > 0
      ? Math.max(24 * 1024, Math.floor(maxBytes / files.length))
      : 0;

  const loaded = [];
  for (const file of files) {
    const img = await loadImageFromFile(file);
    loaded.push({ file, img });
  }

  try {
    let quality = 0.88;
    let maxSide = 1600;
    let pdfBlob = null;

    for (let attempt = 0; attempt < 6; attempt++) {
      const pages = [];

      for (const { img } of loaded) {
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
        const outW = Math.max(120, Math.round(srcW * scale));
        const outH = Math.max(120, Math.round(srcH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, outW, outH);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img._bitmap || img, 0, 0, outW, outH);

        let q = quality;
        let jpegBlob = await canvasToBlob(canvas, "image/jpeg", q);
        if (perImageBudget > 0 && jpegBlob.size > perImageBudget) {
          let lo = 0.25;
          let hi = q;
          for (let k = 0; k < 5; k++) {
            const mid = (lo + hi) / 2;
            const cand = await canvasToBlob(canvas, "image/jpeg", mid);
            if (cand.size <= perImageBudget) {
              jpegBlob = cand;
              q = mid;
              lo = mid;
            } else {
              hi = mid;
            }
          }
        }
        releaseCanvas(canvas);

        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        const isFit = pageSize === "fit";
        const widthPt = isFit ? Math.max(200, outW * 0.75) : 595.28;
        const heightPt = isFit ? Math.max(200, outH * 0.75) : 841.89;
        const margin = isFit ? 18 : 28;
        const availW = widthPt - margin * 2;
        const availH = heightPt - margin * 2;
        const ratio = Math.min(availW / outW, availH / outH);
        const drawWpt = outW * ratio;
        const drawHpt = outH * ratio;
        const xPt = (widthPt - drawWpt) / 2;
        const yPt = (heightPt - drawHpt) / 2;

        pages.push({
          widthPt,
          heightPt,
          xPt,
          yPt,
          drawWpt,
          drawHpt,
          imgW: outW,
          imgH: outH,
          jpegBytes,
        });
      }

      pdfBlob = encodePdfFromJpegPages(pages);
      if (maxBytes <= 0 || pdfBlob.size <= maxBytes) break;

      quality = Math.max(0.35, quality - 0.14);
      maxSide = Math.max(720, Math.round(maxSide * 0.8));
    }

    return {
      blob: pdfBlob,
      size: pdfBlob.size,
      pageCount: files.length,
      withinCap: maxBytes <= 0 || pdfBlob.size <= maxBytes,
    };
  } finally {
    for (const { img } of loaded) {
      if (typeof img.close === "function") img.close();
    }
  }
}