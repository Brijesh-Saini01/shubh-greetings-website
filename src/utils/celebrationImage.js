// Client-side image validation, compression, and high-res PNG/JPG studio card exporter.
// Zero backend or external services required.
import {
  getBackgroundById,
  getFilterCssById,
  getFontById,
} from "../data/celebrationsConfig";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
export const MAX_RAW_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB raw limit
export const MAX_IMAGE_DIMENSION = 10000; // Guard against pixel-flood / decompression bombs

export function validateUploadedImageFile(file) {
  if (!file) {
    return { valid: false, error: "No image file selected." };
  }
  const type = String(file.type || "").toLowerCase();
  if (!ALLOWED_TYPES.has(type)) {
    return {
      valid: false,
      error: "Please upload a JPG, JPEG, PNG, or WebP image.",
    };
  }
  if (file.name && !ALLOWED_EXTENSIONS.test(String(file.name))) {
    return {
      valid: false,
      error: "Unsupported file extension. Only .jpg, .jpeg, .png, and .webp are allowed.",
    };
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    return {
      valid: false,
      error: "Image is too large. Maximum allowed size is 8 MB.",
    };
  }
  return { valid: true, error: "" };
}

// Verify actual file header magic bytes to reject spoofed MIME/extension uploads (e.g. HTML/EXE renamed to .jpg)
export async function verifyImageMagicBytes(file) {
  if (!file || typeof file.slice !== "function") return true;
  try {
    const headerBuf = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    if (bytes.length < 4) return false;
    // JPEG: FF D8 FF
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    const isPng =
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a;
    // WebP: "RIFF"...."WEBP"
    const isWebp =
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return isJpeg || isPng || isWebp;
  } catch {
    return false;
  }
}

// Reads, resizes (max 960px), and compresses uploaded image to a compact Data URL
// so localStorage stays responsive and canvas rendering stays fast.
export async function compressImageFile(file, maxDimension = 960, quality = 0.82) {
  const check = validateUploadedImageFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }
  const hasValidSignature = await verifyImageMagicBytes(file);
  if (!hasValidSignature) {
    throw new Error("The selected file content is not a valid JPG, PNG, or WebP image.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode the selected image."));
      el.src = objectUrl;
    });

    if (!img.width || !img.height) {
      throw new Error("Invalid image dimensions.");
    }
    if (img.width > MAX_IMAGE_DIMENSION || img.height > MAX_IMAGE_DIMENSION) {
      throw new Error(
        `Image dimensions exceed the maximum allowed ${MAX_IMAGE_DIMENSION}x${MAX_IMAGE_DIMENSION}px.`
      );
    }

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Keep PNG transparency when uploading PNG; otherwise export compact JPEG
    const outputMime =
      file.type === "image/png" && targetW * targetH <= 500000
        ? "image/png"
        : "image/jpeg";
    return canvas.toDataURL(outputMime, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImageElement(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(ctx, text, maxWidth) {
  const paragraphs = String(text || "").split(/\r?\n/);
  const lines = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

// High-res WYSIWYG PNG/JPG export (1200 x 750)
export async function exportStudioCard({
  design,
  format = "png",
  quality = 0.92,
  fileName = "shubh-celebration-card",
}) {
  if (typeof document === "undefined") return false;

  const width = 1200;
  const height = 750;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const bg = getBackgroundById(design.backgroundId);
  const gradColors =
    design.useCustomGradient && design.customColorA && design.customColorB
      ? [design.customColorA, design.customColorB]
      : bg.colors || ["#4c1d95", "#be185d", "#d97706"];

  const grad = ctx.createLinearGradient(0, 0, width, height);
  if (gradColors.length >= 3) {
    grad.addColorStop(0, gradColors[0]);
    grad.addColorStop(0.55, gradColors[1]);
    grad.addColorStop(1, gradColors[2]);
  } else {
    grad.addColorStop(0, gradColors[0]);
    grad.addColorStop(1, gradColors[1] || gradColors[0]);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Background image (uploaded or preset) with fit/fill, zoom, position, blur, brightness
  const bgSrc = design.customBgImage || bg.image;
  if (bgSrc) {
    const bgImg = await loadImageElement(bgSrc);
    if (bgImg) {
      ctx.save();
      ctx.globalAlpha = Number.isFinite(design.bgOpacity)
        ? Math.max(0.05, Math.min(1, design.bgOpacity))
        : 0.34;
      const bgBlur = Number.isFinite(design.bgBlur) ? Math.max(0, design.bgBlur) : 0;
      const bgBrightness = Number.isFinite(design.bgBrightness)
        ? Math.max(50, Math.min(150, design.bgBrightness))
        : 100;
      ctx.filter = `blur(${bgBlur}px) brightness(${bgBrightness}%)`;
      const bgZoom = Number.isFinite(design.bgZoom) ? Math.max(1, design.bgZoom) : 1;
      const baseRatio =
        design.bgFit === "contain"
          ? Math.min(width / bgImg.width, height / bgImg.height)
          : Math.max(width / bgImg.width, height / bgImg.height);
      const ratio = baseRatio * bgZoom;
      const dw = bgImg.width * ratio;
      const dh = bgImg.height * ratio;
      const offX = ((Number(design.bgPosX || 0)) / 100) * width;
      const offY = ((Number(design.bgPosY || 0)) / 100) * height;
      ctx.drawImage(bgImg, (width - dw) / 2 + offX, (height - dh) / 2 + offY, dw, dh);
      ctx.restore();
    }
  }

  // Semi-transparent overlay scrim for text readability
  const overlayOpacity = Number.isFinite(design.overlayOpacity)
    ? Math.max(0, Math.min(0.9, design.overlayOpacity))
    : 0.4;
  if (design.overlayStyle !== "clear" && overlayOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = overlayOpacity;
    if (design.overlayStyle === "gold") {
      const ov = ctx.createLinearGradient(0, 0, width, height);
      ov.addColorStop(0, "rgba(120,53,15,0.4)");
      ov.addColorStop(1, "rgba(24,14,4,0.72)");
      ctx.fillStyle = ov;
    } else if (design.overlayStyle === "rose") {
      const ov = ctx.createLinearGradient(0, 0, width, height);
      ov.addColorStop(0, "rgba(136,19,55,0.4)");
      ov.addColorStop(1, "rgba(34,4,20,0.72)");
      ctx.fillStyle = ov;
    } else if (design.overlayStyle === "midnight") {
      const ov = ctx.createLinearGradient(0, 0, width, height);
      ov.addColorStop(0, "rgba(15,23,42,0.48)");
      ov.addColorStop(1, "rgba(2,6,23,0.8)");
      ctx.fillStyle = ov;
    } else {
      const ov = ctx.createRadialGradient(
        width / 2,
        height * 0.45,
        width * 0.08,
        width / 2,
        height * 0.45,
        width * 0.65
      );
      ov.addColorStop(0, "rgba(0,0,0,0.14)");
      ov.addColorStop(1, "rgba(0,0,0,0.68)");
      ctx.fillStyle = ov;
    }
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Sort elements by zIndex
  const elements = [...(design.elements || [])].sort(
    (a, b) => (a.zIndex || 1) - (b.zIndex || 1)
  );

  for (const el of elements) {
    const cx = (Number(el.x || 50) / 100) * width;
    const cy = (Number(el.y || 50) / 100) * height;

    if (el.type === "photo" && el.src) {
      const img = await loadImageElement(el.src);
      if (!img) continue;
      const pw = (Number(el.width || 26) / 100) * width;
      const ph = (Number(el.height || 30) / 100) * height;

      ctx.save();
      ctx.translate(cx, cy);
      const frameRotateDeg = el.panUnit === "pct" ? 0 : el.rotate || 0;
      const innerRotateDeg = el.panUnit === "pct" ? el.rotate || 0 : 0;
      ctx.rotate((frameRotateDeg * Math.PI) / 180);

      if (el.shadow) {
        ctx.shadowColor = "rgba(0,0,0,0.38)";
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
      }

      // Frame backdrop
      if (el.frame === "polaroid") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-pw / 2 - 12, -ph / 2 - 12, pw + 24, ph + 44);
        ctx.shadowColor = "transparent";
      } else if (el.frame === "gold") {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 8;
        ctx.strokeRect(-pw / 2 - 4, -ph / 2 - 4, pw + 8, ph + 8);
      }

      // Clipping shape (matches live preview identically)
      ctx.beginPath();
      if (el.frame === "circle") {
        ctx.arc(0, 0, Math.min(pw, ph) / 2, 0, Math.PI * 2);
      } else if (el.frame === "oval") {
        ctx.ellipse(0, 0, pw / 2, ph / 2, 0, 0, Math.PI * 2);
      } else if (el.frame === "heart") {
        const x0 = -pw / 2;
        const y0 = -ph / 2;
        ctx.moveTo(x0 + pw * 0.5, y0 + ph * 0.92);
        ctx.bezierCurveTo(
          x0 + pw * 0.47,
          y0 + ph * 0.89,
          x0 + pw * 0.06,
          y0 + ph * 0.62,
          x0 + pw * 0.06,
          y0 + ph * 0.34
        );
        ctx.bezierCurveTo(
          x0 + pw * 0.06,
          y0 + ph * 0.17,
          x0 + pw * 0.19,
          y0 + ph * 0.06,
          x0 + pw * 0.34,
          y0 + ph * 0.06
        );
        ctx.bezierCurveTo(
          x0 + pw * 0.43,
          y0 + ph * 0.06,
          x0 + pw * 0.48,
          y0 + ph * 0.11,
          x0 + pw * 0.5,
          y0 + ph * 0.16
        );
        ctx.bezierCurveTo(
          x0 + pw * 0.52,
          y0 + ph * 0.11,
          x0 + pw * 0.57,
          y0 + ph * 0.06,
          x0 + pw * 0.66,
          y0 + ph * 0.06
        );
        ctx.bezierCurveTo(
          x0 + pw * 0.81,
          y0 + ph * 0.06,
          x0 + pw * 0.94,
          y0 + ph * 0.17,
          x0 + pw * 0.94,
          y0 + ph * 0.34
        );
        ctx.bezierCurveTo(
          x0 + pw * 0.94,
          y0 + ph * 0.62,
          x0 + pw * 0.53,
          y0 + ph * 0.89,
          x0 + pw * 0.5,
          y0 + ph * 0.92
        );
        ctx.closePath();
      } else if (el.frame === "rounded" || el.frame === "glow") {
        const r = 22;
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(-pw / 2, -ph / 2, pw, ph, r);
        } else {
          ctx.rect(-pw / 2, -ph / 2, pw, ph);
        }
      } else {
        ctx.rect(-pw / 2, -ph / 2, pw, ph);
      }
      ctx.clip();

      const filterCss = getFilterCssById(el.filter);
      if (filterCss && filterCss !== "none") {
        ctx.filter = filterCss;
      }

      const zoom = Math.max(1, Number(el.zoom || 1));
      const baseScale =
        el.fitMode === "contain"
          ? Math.min(pw / img.width, ph / img.height)
          : Math.max(pw / img.width, ph / img.height);
      const coverScale = baseScale * zoom;
      const dw = img.width * coverScale;
      const dh = img.height * coverScale;
      const panX = el.panUnit === "pct" ? ((Number(el.panX || 0)) / 100) * pw : Number(el.panX || 0);
      const panY = el.panUnit === "pct" ? ((Number(el.panY || 0)) / 100) * ph : Number(el.panY || 0);
      ctx.translate(panX, panY);
      ctx.rotate((innerRotateDeg * Math.PI) / 180);
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    } else if (el.type === "sticker" && el.emoji) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(((el.rotate || 0) * Math.PI) / 180);
      const px = Math.round(52 * (el.scale || 1));
      ctx.font = `${px}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(el.emoji, 0, 0);
      ctx.restore();
    } else if (el.type === "text" && el.text) {
      ctx.save();
      const fontMeta = getFontById(el.fontId);
      const fontSize = Math.round(Number(el.fontSize || 20) * 1.38);
      const weight = el.bold ? "700" : "400";
      const italic = el.italic ? "italic " : "";
      ctx.font = `${italic}${weight} ${fontSize}px ${fontMeta.family}`;
      ctx.fillStyle = el.color || "#ffffff";
      ctx.textAlign = el.align || "center";
      ctx.textBaseline = "middle";
      const effect = el.effect || "shadow";
      if (effect === "glow") {
        ctx.shadowColor = "rgba(253,224,71,0.85)";
        ctx.shadowBlur = 18;
      } else if (effect === "clean") {
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
      } else {
        ctx.shadowColor = "rgba(0,0,0,0.34)";
        ctx.shadowBlur = 10;
      }

      const maxW = el.id === "txt-message" ? width * 0.78 : width * 0.86;
      const lines = wrapCanvasText(ctx, el.text, maxW);
      const lineHeight = fontSize * 1.32;
      const startY = cy - ((lines.length - 1) * lineHeight) / 2;
      const textX =
        el.align === "left" ? cx - maxW / 2 : el.align === "right" ? cx + maxW / 2 : cx;
      if (effect === "pill" && lines.length > 0) {
        const pillH = lines.length * lineHeight + 24;
        const pillW = maxW + 32;
        ctx.save();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(15,23,42,0.46)";
        if (typeof ctx.roundRect === "function") {
          ctx.beginPath();
          ctx.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 18);
          ctx.fill();
        } else {
          ctx.fillRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH);
        }
        ctx.restore();
      }
      lines.forEach((line, i) => {
        ctx.fillText(line, textX, startY + i * lineHeight, maxW);
      });
      ctx.restore();
    }
  }

  // Subtle corner frame
  ctx.strokeStyle = "rgba(255,255,255,0.32)";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  const isJpg = format === "jpg" || format === "jpeg";
  const mime = isJpg ? "image/jpeg" : "image/png";
  const ext = isJpg ? "jpg" : "png";
  const link = document.createElement("a");
  link.download = `${fileName}.${ext}`;
  link.href = canvas.toDataURL(mime, isJpg ? quality : undefined);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
