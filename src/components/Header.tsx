import { HelpCircle } from 'lucide-react';

interface HeaderProps {
  onOpenHelp: () => void;
  onJumpTo: (sectionId: string) => void;
}

export function Header({ onOpenHelp, onJumpTo }: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#step-upload"
          onClick={(e) => {
            e.preventDefault();
            onJumpTo('step-upload');
          }}
          className="font-display text-xl font-extrabold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded-md"
        >
          Печать фото
        </a>

        <nav
          aria-label="Шаги печати"
          className="hidden md:flex items-center gap-6 text-[15px] font-medium text-[#475569]"
        >
          <button
            type="button"
            onClick={() => onJumpTo('step-upload')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111827] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded"
          >
            1. Фото
          </button>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <button
            type="button"
            onClick={() => onJumpTo('step-preview')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111827] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded"
          >
            2. Лист А4
          </button>
          <span aria-hidden="true" className="text-[#CBD5E1]">
            ·
          </span>
          <button
            type="button"
            onClick={() => onJumpTo('step-print')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#111827] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] rounded"
          >
            3. Печать
          </button>
        </nav>

        <button
          type="button"
          onClick={onOpenHelp}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-[15px] font-semibold text-[#111827] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC] hover:border-[#CBD5E1] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
        >
          <HelpCircle className="h-5 w-5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
          <span>Подсказка</span>
        </button>
      </div>
    </header>
  );
}
