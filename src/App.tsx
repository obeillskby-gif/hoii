import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ImagePlus, Info, Undo2, X } from 'lucide-react';
import { A4Preview } from './components/A4Preview';
import { Header } from './components/Header';
import { HelpModal } from './components/HelpModal';
import { PhotoUploadStrip } from './components/PhotoUploadStrip';
import { PrintControls } from './components/PrintControls';
import { PrintSheetOutput } from './components/PrintSheetOutput';
import type {
  ColorMode,
  FitMode,
  NoticeState,
  PreparedPrintSheet,
  PrintPhoto,
  PrintStatus,
} from './types/print';
import {
  buildPrintSheets,
  downloadPreparedA4Photo,
  pluralizeRu,
  readImageFiles,
  revokePreparedSheets,
  rotateDeg,
} from './utils/printHelpers';

function waitForImages(urls: string[]): Promise<void> {
  return Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  ).then(() => undefined);
}

export default function App() {
  const [photos, setPhotos] = useState<PrintPhoto[]>([]);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [copies, setCopies] = useState<number>(1);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [printStatus, setPrintStatus] = useState<PrintStatus>('idle');
  const [preparedSheets, setPreparedSheets] = useState<PreparedPrintSheet[]>([]);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [windowDragActive, setWindowDragActive] = useState<boolean>(false);

  const photosRef = useRef<PrintPhoto[]>(photos);
  photosRef.current = photos;

  const preparedSheetsRef = useRef<PreparedPrintSheet[]>(preparedSheets);
  preparedSheetsRef.current = preparedSheets;

  const undoUrlsRef = useRef<string[]>([]);
  const dragDepthRef = useRef<number>(0);

  const activeIndex = Math.max(
    0,
    photos.findIndex((p) => p.id === activePhotoId)
  );
  const activePhoto = photos.length > 0 ? photos[activeIndex] ?? photos[0] : null;

  const flushUndoUrls = useCallback(() => {
    if (undoUrlsRef.current.length > 0) {
      undoUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      undoUrlsRef.current = [];
    }
  }, []);

  // Revoke remaining object URLs on unmount
  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.objectUrl));
      revokePreparedSheets(preparedSheetsRef.current);
      flushUndoUrls();
    };
  }, [flushUndoUrls]);

  const handleAddFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setIsLoadingFiles(true);
      try {
        const current = photosRef.current;
        const last = current[current.length - 1];
        const { photos: loaded, rejectedNames } = await readImageFiles(
          files,
          last ? { colorMode: last.colorMode, fitMode: last.fitMode } : undefined
        );

        if (loaded.length > 0) {
          setPhotos((prev) => [...prev, ...loaded]);
          setActivePhotoId((prevId) => prevId ?? loaded[0].id);
          setPrintStatus('idle');
        }

        if (rejectedNames.length > 0 && loaded.length === 0) {
          setNotice({
            type: 'error',
            message:
              'Этот файл не подходит для печати фото. Выберите обычную картинку (например, JPG или PNG).',
          });
        } else if (rejectedNames.length > 0) {
          setNotice({
            type: 'info',
            message: `Добавлено фото: ${loaded.length}. Не удалось открыть: ${rejectedNames.join(', ')}.`,
          });
        } else if (loaded.length > 0) {
          setNotice({
            type: 'success',
            message: `Добавлено: ${loaded.length} ${pluralizeRu(loaded.length, 'фотография', 'фотографии', 'фотографий')}. Проверьте лист А4 ниже и нажмите «Распечатать».`,
          });
        }
      } finally {
        setIsLoadingFiles(false);
      }
    },
    []
  );

  // Allow pasting images directly from messenger / clipboard (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            imageFiles.push(file);
          }
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        void handleAddFiles(imageFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleAddFiles]);

  // Friendly full-window drag & drop overlay so users don't have to aim precisely
  useEffect(() => {
    const hasFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types ?? []).includes('Files');

    const handleDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setWindowDragActive(true);
    };

    const handleDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
    };

    const handleDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setWindowDragActive(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepthRef.current = 0;
      setWindowDragActive(false);
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length > 0) {
        void handleAddFiles(files);
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);
    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [handleAddFiles]);

  const updateActivePhoto = useCallback(
    (updater: (photo: PrintPhoto) => PrintPhoto) => {
      if (!activePhoto) return;
      const targetId = activePhoto.id;
      setPhotos((prev) => prev.map((p) => (p.id === targetId ? updater(p) : p)));
      setPrintStatus('idle');
    },
    [activePhoto]
  );

  const handleChangeColor = (colorMode: ColorMode) => {
    updateActivePhoto((p) => ({ ...p, colorMode }));
  };

  const handleChangeFit = (fitMode: FitMode) => {
    updateActivePhoto((p) => ({ ...p, fitMode }));
  };

  const handleRotate = (delta: 90 | -90) => {
    updateActivePhoto((p) => ({ ...p, rotation: rotateDeg(p.rotation, delta) }));
  };

  const handleApplyToAll = () => {
    if (!activePhoto) return;
    const { colorMode, fitMode } = activePhoto;
    setPhotos((prev) => prev.map((p) => ({ ...p, colorMode, fitMode })));
    setPrintStatus('idle');
    setNotice({
      type: 'success',
      message: 'Настройки цвета и размещения применены ко всем фотографиям.',
    });
  };

  const handleRemovePhoto = (id: string) => {
    const index = photos.findIndex((p) => p.id === id);
    if (index === -1) return;
    const removed = photos[index];

    flushUndoUrls();
    undoUrlsRef.current = [removed.objectUrl];

    const next = photos.filter((p) => p.id !== id);
    setPhotos(next);
    if (activePhotoId === id) {
      const nextActive = next[Math.min(index, next.length - 1)] ?? null;
      setActivePhotoId(nextActive ? nextActive.id : null);
    }
    setPrintStatus('idle');
    setNotice({
      type: 'info',
      message: `Убрано фото №${index + 1}.`,
      undoLabel: 'Вернуть',
      onUndo: () => {
        undoUrlsRef.current = [];
        setPhotos((prev) => {
          if (prev.some((p) => p.id === removed.id)) return prev;
          const restored = [...prev];
          restored.splice(Math.min(index, restored.length), 0, removed);
          return restored;
        });
        setActivePhotoId(removed.id);
        setNotice(null);
      },
    });
  };

  const handleClearAll = () => {
    if (photos.length === 0) return;
    const snapshot = photos;
    const prevActiveId = activePhotoId;

    flushUndoUrls();
    undoUrlsRef.current = snapshot.map((p) => p.objectUrl);

    setPhotos([]);
    setActivePhotoId(null);
    setCopies(1);
    setPrintStatus('idle');
    setNotice({
      type: 'info',
      message: 'Список фотографий очищен.',
      undoLabel: 'Вернуть все фото',
      onUndo: () => {
        undoUrlsRef.current = [];
        setPhotos(snapshot);
        setActivePhotoId(prevActiveId ?? snapshot[0]?.id ?? null);
        setNotice(null);
      },
    });
  };

  const handleDismissNotice = () => {
    flushUndoUrls();
    setNotice(null);
  };

  const handleChangeCopies = (next: number) => {
    setCopies(Math.max(1, Math.min(20, next)));
    setPrintStatus('idle');
  };

  const handlePrint = async () => {
    if (photos.length === 0 || printStatus === 'preparing') return;

    setPrintStatus('preparing');
    setNotice(null);

    try {
      const nextSheets = await buildPrintSheets(photos, copies);
      revokePreparedSheets(preparedSheetsRef.current);
      setPreparedSheets(nextSheets);

      const uniqueUrls = Array.from(new Set(nextSheets.map((s) => s.imageUrl)));
      await waitForImages(uniqueUrls);

      // Give React one frame to mount the print-only <img> nodes before invoking native print
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      setPrintStatus('sent');
      window.print();
    } catch {
      setPrintStatus('error');
      setNotice({
        type: 'error',
        message: 'Не удалось подготовить листы для печати. Попробуйте ещё раз или выберите другое фото.',
      });
    }
  };

  const handleDownloadActiveA4 = async () => {
    if (!activePhoto) return;
    try {
      await downloadPreparedA4Photo(activePhoto);
      setNotice({
        type: 'success',
        message: 'Готовый лист А4 сохранён на ваше устройство.',
      });
    } catch {
      setNotice({
        type: 'error',
        message: 'Не удалось сохранить файл. Попробуйте нажать «Распечатать».',
      });
    }
  };

  const handleJumpTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActivePhotoId(photos[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (activeIndex < photos.length - 1) {
      setActivePhotoId(photos[activeIndex + 1].id);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111827] flex flex-col">
      <Header onOpenHelp={() => setIsHelpOpen(true)} onJumpTo={handleJumpTo} />

      <main className="no-print mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] text-balance">
            Распечатайте фото на обычном листе А4
          </h1>
          <p className="mt-1.5 text-[16px] text-[#475569]">
            Всё перед глазами: выберите снимок, проверьте его на белом листе и нажмите «Распечатать».
          </p>
        </div>

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[15px] ${
              notice.type === 'error'
                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                : notice.type === 'success'
                  ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                  : 'border-[#CBD5E1] bg-white text-[#1E293B]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {notice.type === 'error' ? (
                <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : notice.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="h-5 w-5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
              )}
              <span>{notice.message}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {notice.onUndo && notice.undoLabel && (
                <button
                  type="button"
                  onClick={notice.onUndo}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[14px] font-semibold text-[#111827] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{notice.undoLabel}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleDismissNotice}
                aria-label="Закрыть сообщение"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.95fr)] lg:items-start">
          <div className="space-y-6">
            <PhotoUploadStrip
              photos={photos}
              activePhotoId={activePhoto?.id ?? null}
              onSelectPhoto={setActivePhotoId}
              onAddFiles={(files) => void handleAddFiles(files)}
              onRemovePhoto={handleRemovePhoto}
              isLoading={isLoadingFiles}
            />

            <A4Preview
              photo={activePhoto}
              photoIndex={activeIndex}
              totalPhotos={photos.length}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          </div>

          <PrintControls
            activePhoto={activePhoto}
            totalPhotos={photos.length}
            copies={copies}
            printStatus={printStatus}
            onChangeColor={handleChangeColor}
            onChangeFit={handleChangeFit}
            onRotateLeft={() => handleRotate(-90)}
            onRotateRight={() => handleRotate(90)}
            onApplyToAll={handleApplyToAll}
            onChangeCopies={handleChangeCopies}
            onPrint={() => void handlePrint()}
            onClearAll={handleClearAll}
            onOpenHelp={() => setIsHelpOpen(true)}
          />
        </div>
      </main>

      <footer className="no-print border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[14px] text-[#64748B] sm:px-6 lg:px-8">
          <span>
            Все фотографии обрабатываются только в вашем браузере и никуда не отправляются.
          </span>
          <span>Формат печати: стандартный лист А4</span>
        </div>
      </footer>

      {windowDragActive && (
        <div
          className="no-print pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#1D4ED8]/15 p-6 backdrop-blur-[2px]"
          aria-hidden="true"
        >
          <div className="flex flex-col items-center rounded-3xl border-4 border-dashed border-[#1D4ED8] bg-white px-10 py-12 text-center shadow-2xl">
            <ImagePlus className="mb-3 h-14 w-14 text-[#1D4ED8]" />
            <p className="font-display text-2xl font-bold text-[#111827]">
              Отпустите фото здесь
            </p>
            <p className="mt-1 text-[16px] text-[#475569]">
              Мы сразу добавим их на лист А4
            </p>
          </div>
        </div>
      )}

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        activePhoto={activePhoto}
        onDownloadActiveA4={() => void handleDownloadActiveA4()}
      />

      <PrintSheetOutput sheets={preparedSheets} />
    </div>
  );
}
