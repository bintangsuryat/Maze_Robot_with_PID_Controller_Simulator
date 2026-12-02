import React from 'react';
import { Pause, Play } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { Language } from '../types/simulation';

interface TopBarProps {
  lang: Language;
  isRunning: boolean;
  t: Translations;
  onChangeLang: (lang: Language) => void;
  onToggleRun: () => void;
  onOpenGuide: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  isRunning,
  t,
  onChangeLang,
  onToggleRun,
  onOpenGuide,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#24242B] bg-[#070709]/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#arena-section"
          className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-50 whitespace-nowrap shrink-0"
        >
          {t.appName}
        </a>

        {/* Zone 2: Clean Text Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
          <a
            href="#arena-section"
            className="hover:text-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navArena}
          </a>
          <a
            href="#chart-section"
            className="hover:text-zinc-50 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navChart}
          </a>
          <button
            type="button"
            onClick={onOpenGuide}
            className="hover:text-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navGuide}
          </button>
        </nav>

        {/* Zone 3: Language & Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-lg border border-[#24242B] bg-[#111114] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeLang('id')}
              className={`rounded-md px-2 py-1 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                lang === 'id'
                  ? 'bg-[#1D1D24] text-[#14F1D9]'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-md px-2 py-1 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-[#1D1D24] text-[#14F1D9]'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isRunning
                ? 'bg-amber-400 text-[#070709] hover:bg-amber-300'
                : 'bg-[#14F1D9] text-[#070709] hover:bg-[#4FF8E5]'
            }`}
          >
            {isRunning ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isRunning ? t.pause : t.play}
          </button>
        </div>
      </div>
    </header>
  );
};
