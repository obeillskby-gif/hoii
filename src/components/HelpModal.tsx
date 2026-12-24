import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import type { PrintPhoto } from '../types/print';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePhoto: PrintPhoto | null;
  onDownloadActiveA4: () => void;
}

export function HelpModal({
  isOpen,
  onClose,
  activePhoto,
  onDownloadActiveA4,
}: HelpModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="help-modal-title" className="font-display text-2xl font-bold text-[#111827]">
            Короткая подсказка
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть подсказку"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 text-[16px] leading-relaxed text-[#334155]">
          <div>
            <h3 className="font-display mb-1.5 text-lg font-bold text-[#111827]">
              Как распечатать фото за 3 шага
            </h3>
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>Нажмите большую синюю кнопку выбора и отметьте нужное фото (или несколько).</li>
              <li>Посмотрите на белый лист А4 — при необходимости поверните фото или сделайте чёрно-белым.</li>
              <li>Нажмите синюю кнопку «Распечатать», выберите свой принтер и подтвердите печать.</li>
            </ol>
          </div>

          <hr className="border-[#E2E8F0]" />

          <div>
            <h3 className="font-display mb-1.5 text-lg font-bold text-[#111827]">
              Как добавить фото из WhatsApp или Telegram
            </h3>
            <p>
              Сохраните присланное фото на компьютер или телефон, затем нажмите «Открыть папку с
              фото» и найдите его в папке «Загрузки». На компьютере можно проще: нажмите правой
              кнопкой по фото → «Копировать», а потом здесь нажмите{' '}
              <strong className="font-semibold text-[#111827]">Ctrl + V</strong>.
            </p>
          </div>

          <hr className="border-[#E2E8F0]" />

          <div>
            <h3 className="font-display mb-1.5 text-lg font-bold text-[#111827]">
              Если принтер не появляется в списке
            </h3>
            <p>
              Убедитесь, что принтер включён в розетку, в нём есть бумага А4 и он подключён кабелем
              или к тому же Wi-Fi. Если вы печатаете с другого устройства, можно сохранить готовый
              лист А4 файлом ниже.
            </p>
          </div>

          <hr className="border-[#E2E8F0]" />

          <div>
            <h3 className="font-display mb-1.5 text-lg font-bold text-[#111827]">
              Почему остаются тонкие белые края?
            </h3>
            <p>
              Большинство домашних принтеров не печатают вплотную к краю листа. В режиме «Вся
              фотография» мы специально оставляем ровное поле, чтобы не обрезались лица и текст. В
              режиме «На весь лист» фото заполняет лист максимально — в окне принтера при желании
              выберите «Без полей».
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          {activePhoto ? (
            <button
              type="button"
              onClick={onDownloadActiveA4}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#111827] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Download className="h-5 w-5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
              <span>Сохранить этот лист файлом</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1D4ED8] px-6 py-2.5 text-[16px] font-semibold text-white hover:bg-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Понятно, закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
