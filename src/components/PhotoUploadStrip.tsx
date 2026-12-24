import { useRef, useState } from 'react';
import { ImagePlus, Plus, X } from 'lucide-react';
import type { PrintPhoto } from '../types/print';
import { pluralizeRu } from '../utils/printHelpers';

interface PhotoUploadStripProps {
  photos: PrintPhoto[];
  activePhotoId: string | null;
  onSelectPhoto: (id: string) => void;
  onAddFiles: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  isLoading: boolean;
}

export function PhotoUploadStrip({
  photos,
  activePhotoId,
  onSelectPhoto,
  onAddFiles,
  onRemovePhoto,
  isLoading,
}: PhotoUploadStripProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const openPicker = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList && fileList.length > 0) {
      onAddFiles(Array.from(fileList));
    }
    // Reset value so the same file can be chosen again if removed
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === e.target) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length > 0) {
      onAddFiles(dropped);
    }
  };

  const countText =
    photos.length > 0
      ? `${photos.length} ${pluralizeRu(photos.length, 'фотография', 'фотографии', 'фотографий')}`
      : 'Можно выбрать сразу несколько';

  return (
    <section
      id="step-upload"
      aria-labelledby="step-upload-heading"
      className="scroll-mt-20 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Выбрать фотографии с устройства"
      />

      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="step-upload-heading"
          className="font-display flex items-center gap-3 text-xl sm:text-2xl font-bold text-[#111827]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-lg font-extrabold text-white tabular-nums">
            1
          </span>
          <span>Выберите фото</span>
        </h2>
        <span className="text-[15px] text-[#475569] tabular-nums">{countText}</span>
      </div>

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          disabled={isLoading}
          className={`group flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 sm:py-12 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
            isDraggingOver
              ? 'border-[#1D4ED8] bg-[#EFF6FF]'
              : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#1D4ED8] hover:bg-[#EFF6FF]/60'
          }`}
        >
          <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#1D4ED8] shadow-sm border border-[#E2E8F0] group-hover:scale-105 transition-transform">
            <ImagePlus className="h-8 w-8" aria-hidden="true" />
          </span>
          <span className="font-display text-lg sm:text-xl font-bold text-[#111827]">
            {isLoading ? 'Загружаем фотографии...' : 'Нажмите сюда, чтобы выбрать фото'}
          </span>
          <span className="mt-2 max-w-md text-[15px] leading-relaxed text-[#475569]">
            Или просто перетащите фото с компьютера прямо в это окно. Можно также нажать Ctrl+V,
            если вы скопировали фото из мессенджера.
          </span>
          <span className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1D4ED8] px-7 py-3 text-[16px] font-semibold text-white group-hover:bg-[#1E40AF] transition-colors whitespace-nowrap">
            Открыть папку с фото
          </span>
        </button>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-xl transition-colors ${isDraggingOver ? 'bg-[#EFF6FF] ring-2 ring-[#1D4ED8]' : ''}`}
        >
          <div className="strip-scroll flex items-center gap-3 overflow-x-auto pb-2 pt-1">
            {photos.map((photo, index) => {
              const isActive = photo.id === activePhotoId;
              return (
                <div key={photo.id} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectPhoto(photo.id)}
                    aria-label={`Выбрать фото ${index + 1}: ${photo.name}`}
                    aria-pressed={isActive}
                    className={`group relative flex h-[92px] w-[92px] flex-col items-center justify-center overflow-hidden rounded-xl border-2 bg-[#F8FAFC] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                      isActive
                        ? 'border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20'
                        : 'border-[#E2E8F0] hover:border-[#94A3B8]'
                    }`}
                  >
                    <img
                      src={photo.objectUrl}
                      alt={photo.name}
                      referrerPolicy="no-referrer"
                      style={{
                        transform: `rotate(${photo.rotation}deg)`,
                        filter: photo.colorMode === 'bw' ? 'grayscale(100%)' : 'none',
                      }}
                      className="h-full w-full object-cover transition-transform duration-150"
                    />
                    <span
                      className={`absolute bottom-1.5 left-1.5 inline-flex h-6 min-w-[24px] items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums ${
                        isActive ? 'bg-[#1D4ED8] text-white' : 'bg-[#111827]/75 text-white'
                      }`}
                    >
                      {index + 1}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemovePhoto(photo.id);
                    }}
                    aria-label={`Убрать фото ${index + 1}`}
                    title="Убрать фото"
                    className="absolute -right-2 -top-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] shadow-sm hover:bg-[#FEE2E2] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={openPicker}
              disabled={isLoading}
              className="flex h-[92px] min-w-[118px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 text-center text-[#111827] hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Plus className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span className="text-[14px] font-semibold leading-tight">
                {isLoading ? 'Загрузка...' : 'Добавить ещё'}
              </span>
            </button>
          </div>
          <p className="mt-2 text-[14px] text-[#475569]">
            Нажмите на любое фото выше, чтобы проверить и настроить его перед печатью.
          </p>
        </div>
      )}
    </section>
  );
}
