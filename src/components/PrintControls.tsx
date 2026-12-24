import {
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import type { ColorMode, FitMode, PrintPhoto, PrintStatus } from '../types/print';
import { pluralizeRu } from '../utils/printHelpers';

interface PrintControlsProps {
  activePhoto: PrintPhoto | null;
  totalPhotos: number;
  copies: number;
  printStatus: PrintStatus;
  onChangeColor: (mode: ColorMode) => void;
  onChangeFit: (mode: FitMode) => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onApplyToAll: () => void;
  onChangeCopies: (next: number) => void;
  onPrint: () => void;
  onClearAll: () => void;
  onOpenHelp: () => void;
}

export function PrintControls({
  activePhoto,
  totalPhotos,
  copies,
  printStatus,
  onChangeColor,
  onChangeFit,
  onRotateLeft,
  onRotateRight,
  onApplyToAll,
  onChangeCopies,
  onPrint,
  onClearAll,
  onOpenHelp,
}: PrintControlsProps) {
  const hasPhotos = totalPhotos > 0 && activePhoto !== null;
  const totalSheets = totalPhotos * copies;
  const isPreparing = printStatus === 'preparing';

  const summaryText = hasPhotos
    ? `${totalSheets} ${pluralizeRu(totalSheets, 'лист А4', 'листа А4', 'листов А4')}`
    : '0 листов';

  const breakdownText = hasPhotos
    ? `${totalPhotos} ${pluralizeRu(totalPhotos, 'фото', 'фото', 'фото')} × ${copies} ${pluralizeRu(copies, 'копия', 'копии', 'копий')}`
    : '';

  return (
    <aside
      id="step-print"
      aria-labelledby="step-print-heading"
      className="scroll-mt-20 lg:sticky lg:top-24 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
    >
      <div className="mb-5">
        <h2
          id="step-print-heading"
          className="font-display flex items-center gap-3 text-xl sm:text-2xl font-bold text-[#111827]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-lg font-extrabold text-white tabular-nums">
            3
          </span>
          <span>Настройте и распечатайте</span>
        </h2>
      </div>

      <div className={`space-y-6 ${!hasPhotos ? 'opacity-55' : ''}`}>
        {/* Color mode */}
        <div>
          <span className="mb-2.5 block text-[15px] font-semibold text-[#111827]">
            Цвет печати
          </span>
          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Цвет печати">
            <button
              type="button"
              disabled={!hasPhotos}
              aria-pressed={activePhoto?.colorMode === 'color'}
              onClick={() => onChangeColor('color')}
              className={`min-h-[52px] rounded-xl border-2 px-3 py-2.5 text-[16px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                activePhoto?.colorMode === 'color'
                  ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                  : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              Цветное
            </button>
            <button
              type="button"
              disabled={!hasPhotos}
              aria-pressed={activePhoto?.colorMode === 'bw'}
              onClick={() => onChangeColor('bw')}
              className={`min-h-[52px] rounded-xl border-2 px-3 py-2.5 text-[16px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                activePhoto?.colorMode === 'bw'
                  ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                  : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              Чёрно-белое
            </button>
          </div>
        </div>

        {/* Fit mode */}
        <div>
          <span className="mb-2.5 block text-[15px] font-semibold text-[#111827]">
            Как разместить на А4
          </span>
          <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Размещение на листе А4">
            <button
              type="button"
              disabled={!hasPhotos}
              aria-pressed={activePhoto?.fitMode === 'contain'}
              onClick={() => onChangeFit('contain')}
              className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl border-2 px-2.5 py-2 text-center transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                activePhoto?.fitMode === 'contain'
                  ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                  : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              <span className="text-[15px] font-semibold leading-snug whitespace-nowrap">
                Вся фотография
              </span>
              <span className="text-[13px] font-normal text-[#475569] leading-tight">
                без обрезки
              </span>
            </button>
            <button
              type="button"
              disabled={!hasPhotos}
              aria-pressed={activePhoto?.fitMode === 'cover'}
              onClick={() => onChangeFit('cover')}
              className={`flex min-h-[64px] flex-col items-center justify-center rounded-xl border-2 px-2.5 py-2 text-center transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                activePhoto?.fitMode === 'cover'
                  ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]'
                  : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
              }`}
            >
              <span className="text-[15px] font-semibold leading-snug whitespace-nowrap">
                На весь лист
              </span>
              <span className="text-[13px] font-normal text-[#475569] leading-tight">
                края обрежутся
              </span>
            </button>
          </div>
        </div>

        {/* Rotate buttons */}
        <div>
          <span className="mb-2.5 block text-[15px] font-semibold text-[#111827]">
            Повернуть фото
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!hasPhotos}
              onClick={onRotateLeft}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2.5 text-[15px] font-semibold text-[#111827] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <RotateCcw className="h-5 w-5 shrink-0 text-[#475569]" aria-hidden="true" />
              <span>Влево</span>
            </button>
            <button
              type="button"
              disabled={!hasPhotos}
              onClick={onRotateRight}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-[#E2E8F0] bg-white px-3 py-2.5 text-[15px] font-semibold text-[#111827] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <RotateCw className="h-5 w-5 shrink-0 text-[#475569]" aria-hidden="true" />
              <span>Вправо</span>
            </button>
          </div>
        </div>

        {totalPhotos > 1 && (
          <button
            type="button"
            onClick={onApplyToAll}
            className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-[14px] font-semibold text-[#334155] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#93C5FD] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Применить цвет и вид ко всем {totalPhotos} фото
          </button>
        )}

        {/* Divider */}
        <hr className="border-[#E2E8F0]" />

        {/* Copies stepper */}
        <div>
          <div className="mb-2.5 flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-semibold text-[#111827]">Сколько копий</span>
            <span className="text-[14px] text-[#475569]">от 1 до 20</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={!hasPhotos || copies <= 1}
              onClick={() => onChangeCopies(copies - 1)}
              aria-label="Уменьшить количество копий"
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F8FAFC] hover:border-[#94A3B8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Minus className="h-7 w-7" aria-hidden="true" />
            </button>

            <div className="flex flex-1 flex-col items-center text-center">
              <span className="font-display text-3xl font-extrabold text-[#111827] tabular-nums leading-none">
                {copies}
              </span>
              <span className="mt-1 text-[14px] text-[#475569]">
                {pluralizeRu(copies, 'копия', 'копии', 'копий')}
              </span>
            </div>

            <button
              type="button"
              disabled={!hasPhotos || copies >= 20}
              onClick={() => onChangeCopies(copies + 1)}
              aria-label="Увеличить количество копий"
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F8FAFC] hover:border-[#94A3B8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Plus className="h-7 w-7" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Print Summary & Primary Action */}
      <div className="mt-6 border-t border-[#E2E8F0] pt-5">
        <div className="mb-3 flex items-baseline justify-between gap-2 text-[15px]">
          <span className="text-[#475569]">Будет напечатано:</span>
          <span className="font-bold text-[#111827] tabular-nums">
            {summaryText}
            {breakdownText && (
              <span className="ml-1.5 font-normal text-[#475569]">({breakdownText})</span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={onPrint}
          disabled={!hasPhotos || isPreparing}
          className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-[#1D4ED8] px-6 text-[18px] font-bold text-white shadow-sm hover:bg-[#1E40AF] active:scale-[0.99] disabled:bg-[#CBD5E1] disabled:text-[#475569] disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          {isPreparing ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin shrink-0" aria-hidden="true" />
              <span>Готовим листы...</span>
            </>
          ) : (
            <>
              <Printer className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>{hasPhotos ? 'Распечатать' : 'Сначала выберите фото'}</span>
            </>
          )}
        </button>

        {printStatus === 'sent' && hasPhotos && (
          <p className="mt-3 flex items-start gap-2 text-[14px] font-medium text-[#15803D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Окно печати открылось. Если нужно напечатать ещё раз, просто нажмите «Распечатать».
            </span>
          </p>
        )}

        <p className="mt-3 text-[14px] leading-relaxed text-[#475569]">
          В открывшемся окне выберите ваш принтер и нажмите кнопку «Печать».{' '}
          {copies > 1 ? (
            <strong className="font-semibold text-[#111827]">
              Поле «Копий» в окне принтера оставьте 1 — мы уже подготовили {summaryText}.
            </strong>
          ) : (
            'Все размеры листа А4 уже настроены автоматически.'
          )}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={onOpenHelp}
            className="text-[14px] font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
          >
            Не печатает? Подсказка
          </button>

          {hasPhotos && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#64748B] hover:text-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] rounded"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Очистить всё</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
