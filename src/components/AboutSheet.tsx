import {Radio, X} from 'lucide-react';
import React, {useEffect} from 'react';
import {STATION_CONFIG} from '../config/stationConfig';

interface AboutSheetProps {
  isOpen: boolean;
  onClose: () => void;
  logoError: boolean;
  onLogoError: () => void;
}

export const AboutSheet: React.FC<AboutSheetProps> = ({
  isOpen,
  onClose,
  logoError,
  onLogoError,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-3xl border border-white/10 bg-[#131724] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-slate-100 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/20 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#1b2133] ring-1 ring-[#d4a96a]/60">
              {!logoError ? (
                <img
                  src={STATION_CONFIG.LOGO_ARTWORK_URL}
                  alt={`${STATION_CONFIG.STATION_NAME} official logo`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={onLogoError}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-[#d4a96a]">
                  RS
                </div>
              )}
            </div>
            <div>
              <h2 id="about-sheet-title" className="text-lg font-semibold text-white">
                About RetroStereo
              </h2>
              <p className="text-xs text-[#d4a96a]">24/7 Commercial-Free Online Radio</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close About RetroStereo"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-200">
          {STATION_CONFIG.DESCRIPTION}
        </p>

        {/* Clean Genre & Decade Tag Strip */}
        <div className="mt-4 rounded-xl border border-white/10 bg-[#0d111b] px-4 py-3 text-xs leading-relaxed text-slate-300">
          <span className="font-mono font-medium text-[#ff8c42]">
            60s • 70s • 80s • 90s • 2000s
          </span>
          <span className="mx-2 text-slate-500" aria-hidden="true">
            |
          </span>
          <span>
            Classic Rock • R&amp;B • Disco • Latin Pop • Latin Oldies • Rock en Español • Salsa •
            Merengue • Cumbia
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span>retrostereo.vip</span>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] cursor-pointer rounded-xl bg-white/10 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
