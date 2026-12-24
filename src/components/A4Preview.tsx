import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileImage } from 'lucide-react';
import type { PrintPhoto } from '../types/print';
import { isLandscapeAfterRotation } from '../utils/printHelpers';

interface A4PreviewProps {
  photo: PrintPhoto | null;
  photoIndex: number;
  totalPhotos: number;
  onPrev: () => void;
  onNext: () => void;
}

const CONTAIN_MARGIN_RATIO = 8 / 210;

export function A4Preview({ photo, photoIndex, totalPhotos, onPrev, onNext }: A4PreviewProps) {
  const innerBoxRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const isLandscape = photo ? isLandscapeAfterRotation(photo) : false;

  useEffect(() => {
    const el = innerBoxRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setBoxSize({ width: rect.width, height: rect.height });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [photo?.id, photo?.fitMode, isLandscape]);

  let drawW = 0;
  let drawH = 0;

  if (photo && boxSize.width > 0 && boxSize.height > 0) {
    const swapDims = photo.rotation === 90 || photo.rotation === 270;
    const rotatedW = swapDims ? photo.naturalHeight : photo.naturalWidth;
    const rotatedH = swapDims ? photo.naturalWidth : photo.naturalHeight;

    const scale =
      photo.fitMode === 'cover'
        ? Math.max(boxSize.width / rotatedW, boxSize.height / rotatedH)
        : Math.min(boxSize.width / rotatedW, boxSize.height / rotatedH);

    drawW = photo.naturalWidth * scale;
    drawH = photo.naturalHeight * scale;
  }

  // Exact matching margins to the Canvas A4 renderer (~8mm safe white border on contain mode)
  const insetStyle =
    photo?.fitMode === 'contain'
      ? isLandscape
        ? { top: `${(CONTAIN_MARGIN_RATIO * 100).toFixed(2)}%`, bottom: `${(CONTAIN_MARGIN_RATIO * 100).toFixed(2)}%`, left: `${((8 / 297) * 100).toFixed(2)}%`, right: `${((8 / 297) * 100).toFixed(2)}%` }
        : { top: `${((8 / 297) * 100).toFixed(2)}%`, bottom: `${((8 / 297) * 100).toFixed(2)}%`, left: `${(CONTAIN_MARGIN_RATIO * 100).toFixed(2)}%`, right: `${(CONTAIN_MARGIN_RATIO * 100).toFixed(2)}%` }
      : { top: 0, right: 0, bottom: 0, left: 0 };

  return (
    <section
      id="step-preview"
      aria-labelledby="step-preview-heading"
      className="scroll-mt-20 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="step-preview-heading"
          className="font-display flex items-center gap-3 text-xl sm:text-2xl font-bold text-[#111827]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-lg font-extrabold text-white tabular-nums">
            2
          </span>
          <span>Проверьте лист А4</span>
        </h2>

        <span className="text-[15px] text-[#475569] tabular-nums">
          {photo
            ? `Фото ${photoIndex + 1} из ${totalPhotos} · А4 (${isLandscape ? 'горизонтально' : 'вертикально'})`
            : 'Обычный лист 21 × 29,7 см'}
        </span>
      </div>

      {/* Drafting mat canvas hosting the realistic physical A4 paper sheet */}
      <div className="flex min-h-[380px] sm:min-h-[470px] flex-col items-center justify-center rounded-xl bg-[#EEF0F4] p-6 sm:p-8">
        <div
          className={`paper-shadow relative bg-white overflow-hidden transition-transform duration-150 ${
            isLandscape ? 'w-full max-w-[540px] aspect-[297/210]' : 'w-full max-w-[360px] aspect-[210/297]'
          }`}
        >
          {photo ? (
            <div
              ref={innerBoxRef}
              style={{
                position: 'absolute',
                ...insetStyle,
              }}
              className="flex items-center justify-center overflow-hidden bg-white"
            >
              {drawW > 0 && drawH > 0 && (
                <img
                  src={photo.objectUrl}
                  alt={`Предпросмотр фото ${photo.name} на листе А4`}
                  referrerPolicy="no-referrer"
                  style={{
                    width: `${drawW}px`,
                    height: `${drawH}px`,
                    maxWidth: 'none',
                    maxHeight: 'none',
                    transform: `rotate(${photo.rotation}deg)`,
                    filter: photo.colorMode === 'bw' ? 'grayscale(100%)' : 'none',
                  }}
                  className="pointer-events-none select-none transition-[transform,filter] duration-150"
                />
              )}
              {photo.fitMode === 'contain' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-dashed border-[#CBD5E1]/70"
                />
              )}
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-8 text-center">
              <FileImage className="mb-4 h-12 w-12 text-[#94A3B8]" aria-hidden="true" />
              <p className="font-display text-lg font-bold text-[#334155]">
                Здесь появится ваше фото
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#64748B]">
                Так вы заранее увидите, как снимок ляжет на обычный лист бумаги А4.
              </p>
            </div>
          )}
        </div>

        {photo && (
          <p className="mt-4 max-w-lg text-center text-[14px] text-[#475569]">
            {photo.fitMode === 'contain'
              ? 'Пунктирная рамка показывает безопасные белые поля по краям — ничего важного не обрежется.'
              : 'Фото займёт весь лист А4 без белых полей; лишние края сверху или по бокам обрежутся.'}
            {isLandscape
              ? ' При печати мы сами повернём лист, чтобы фото вышло максимально крупным.'
              : ''}
          </p>
        )}

        {totalPhotos > 1 && (
          <div className="mt-5 flex w-full max-w-[440px] items-center justify-between gap-3">
            <button
              type="button"
              onClick={onPrev}
              disabled={photoIndex <= 0}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#111827] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Предыдущее</span>
            </button>

            <span className="text-[15px] font-semibold text-[#334155] tabular-nums whitespace-nowrap">
              {photoIndex + 1} / {totalPhotos}
            </span>

            <button
              type="button"
              onClick={onNext}
              disabled={photoIndex >= totalPhotos - 1}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#111827] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <span>Следующее</span>
              <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
