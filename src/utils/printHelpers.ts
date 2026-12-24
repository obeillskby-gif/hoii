import type { PreparedPrintSheet, PrintPhoto, RotationDeg } from '../types/print';

// High-resolution A4 portrait canvas (~218 DPI, exact 210:297 ratio)
const A4_WIDTH_PX = 1800;
const A4_HEIGHT_PX = 2546;
// ~8mm safe printable margin for "contain" mode so home printers don't clip photo edges
const CONTAIN_MARGIN_RATIO = 8 / 210;

export function pluralizeRu(count: number, one: string, few: string, many: string): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

export function rotateDeg(current: RotationDeg, delta: 90 | -90): RotationDeg {
  return (((current + delta) % 360) + 360) % 360 as RotationDeg;
}

export function isLandscapeAfterRotation(photo: PrintPhoto): boolean {
  const swapped = photo.rotation === 90 || photo.rotation === 270;
  const width = swapped ? photo.naturalHeight : photo.naturalWidth;
  const height = swapped ? photo.naturalWidth : photo.naturalHeight;
  return width > height;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Не удалось прочитать изображение'));
    img.src = src;
  });
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `photo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isSupportedImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) {
    return true;
  }
  return /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name);
}

export interface LoadFilesResult {
  photos: PrintPhoto[];
  rejectedNames: string[];
}

export async function readImageFiles(
  files: File[],
  defaults?: Partial<Pick<PrintPhoto, 'colorMode' | 'fitMode'>>
): Promise<LoadFilesResult> {
  const photos: PrintPhoto[] = [];
  const rejectedNames: string[] = [];

  for (const file of files) {
    if (!isSupportedImageFile(file)) {
      rejectedNames.push(file.name || 'Файл');
      continue;
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await loadImage(objectUrl);
      if (!img.naturalWidth || !img.naturalHeight) {
        URL.revokeObjectURL(objectUrl);
        rejectedNames.push(file.name || 'Фото');
        continue;
      }

      photos.push({
        id: createId(),
        name: file.name || `Фото ${photos.length + 1}`,
        objectUrl,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        rotation: 0,
        colorMode: defaults?.colorMode ?? 'color',
        fitMode: defaults?.fitMode ?? 'contain',
      });
    } catch {
      URL.revokeObjectURL(objectUrl);
      rejectedNames.push(file.name || 'Фото');
    }
  }

  return { photos, rejectedNames };
}

function convertCanvasToGrayscale(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    // Perceived luminance (Rec. 709)
    const lum = Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
    data[i] = lum;
    data[i + 1] = lum;
    data[i + 2] = lum;
  }
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Renders a photo onto an exact A4 portrait canvas (1800x2546).
 * - Rotates landscape photos by +90° automatically for printing so they fill the physical A4 sheet.
 * - Converts to true grayscale pixels when B&W mode is selected (reliable in every browser including Safari).
 * - Supports "contain" (with safe white margin) and "cover" (full-bleed edge-to-edge).
 */
export async function renderPhotoToA4BlobUrl(
  photo: PrintPhoto,
  autoOrientForPortraitPrint = true
): Promise<string> {
  const img = await loadImage(photo.objectUrl);

  const userLandscape = isLandscapeAfterRotation(photo);
  const canvasWidth = autoOrientForPortraitPrint ? A4_WIDTH_PX : userLandscape ? A4_HEIGHT_PX : A4_WIDTH_PX;
  const canvasHeight = autoOrientForPortraitPrint ? A4_HEIGHT_PX : userLandscape ? A4_WIDTH_PX : A4_HEIGHT_PX;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Браузер не смог подготовить лист для печати');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Total rotation applied when drawing into the output canvas
  const totalRotation: RotationDeg =
    autoOrientForPortraitPrint && userLandscape ? rotateDeg(photo.rotation, 90) : photo.rotation;

  const swapDims = totalRotation === 90 || totalRotation === 270;
  const rotatedW = swapDims ? img.naturalHeight : img.naturalWidth;
  const rotatedH = swapDims ? img.naturalWidth : img.naturalHeight;

  const margin = photo.fitMode === 'contain' ? Math.round(Math.min(canvasWidth, canvasHeight) * CONTAIN_MARGIN_RATIO) : 0;
  const boxW = canvasWidth - margin * 2;
  const boxH = canvasHeight - margin * 2;

  const scale =
    photo.fitMode === 'cover'
      ? Math.max(boxW / rotatedW, boxH / rotatedH)
      : Math.min(boxW / rotatedW, boxH / rotatedH);

  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;

  ctx.save();
  if (photo.fitMode === 'contain' && margin > 0) {
    ctx.beginPath();
    ctx.rect(margin, margin, boxW, boxH);
    ctx.clip();
  }
  ctx.translate(canvasWidth / 2, canvasHeight / 2);
  ctx.rotate((totalRotation * Math.PI) / 180);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  if (photo.colorMode === 'bw') {
    convertCanvasToGrayscale(ctx, canvasWidth, canvasHeight);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  );
  if (!blob) {
    throw new Error('Не удалось сформировать файл листа А4');
  }

  return URL.createObjectURL(blob);
}

export async function buildPrintSheets(
  photos: PrintPhoto[],
  copies: number
): Promise<PreparedPrintSheet[]> {
  const safeCopies = Math.max(1, Math.min(20, Math.round(copies)));
  const sheets: PreparedPrintSheet[] = [];

  for (let pIndex = 0; pIndex < photos.length; pIndex++) {
    const photo = photos[pIndex];
    const imageUrl = await renderPhotoToA4BlobUrl(photo, true);
    for (let copy = 1; copy <= safeCopies; copy++) {
      sheets.push({
        id: `${photo.id}-copy-${copy}`,
        photoId: photo.id,
        name: photo.name,
        imageUrl,
        copyNumber: copy,
        photoIndex: pIndex + 1,
      });
    }
  }

  return sheets;
}

export function revokePreparedSheets(sheets: PreparedPrintSheet[]): void {
  const uniqueUrls = new Set(sheets.map((s) => s.imageUrl));
  uniqueUrls.forEach((url) => URL.revokeObjectURL(url));
}

export async function downloadPreparedA4Photo(photo: PrintPhoto): Promise<void> {
  const blobUrl = await renderPhotoToA4BlobUrl(photo, false);
  const link = document.createElement('a');
  const baseName = photo.name.replace(/\.[^.]+$/, '') || 'photo';
  link.href = blobUrl;
  link.download = `${baseName}-A4.jpg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}
