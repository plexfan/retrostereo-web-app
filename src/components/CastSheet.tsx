import {Bluetooth, Cast, Speaker, X} from 'lucide-react';
import React, {useEffect} from 'react';
import type {PlatformKind} from '../hooks/usePWAInstall';

interface CastSheetProps {
  isOpen: boolean;
  onClose: () => void;
  platform: PlatformKind;
  isInAppBrowser: boolean;
}

export const CastSheet: React.FC<CastSheetProps> = ({
  isOpen,
  onClose,
  platform,
  isInAppBrowser,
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cast-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#131724] border border-white/10 p-5 sm:p-6 shadow-2xl text-slate-100 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1b2133] border border-[#38bdf8]/35 text-[#38bdf8]">
              <Cast className="h-5 w-5" />
            </div>
            <div>
              <h2 id="cast-sheet-title" className="text-lg font-semibold text-white">
                Play on Nearby Speaker
              </h2>
              <p className="text-xs text-slate-400">
                AirPlay, Chromecast, Google Nest, or Bluetooth
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close speaker broadcast instructions"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isInAppBrowser && (
          <div className="mt-4 rounded-xl bg-[#1a2033] border border-[#38bdf8]/25 p-3.5 text-xs leading-relaxed text-slate-200">
            <span className="font-semibold text-[#38bdf8]">Opened inside Facebook?</span>{' '}
            In-app browsers restrict direct speaker casting. Tap the menu (⋯ or ⋮) and choose{' '}
            <strong className="text-white">Open in Safari</strong> or{' '}
            <strong className="text-white">Open in Chrome</strong>, or switch audio output from your
            phone&apos;s Control Center.
          </div>
        )}

        <div className="mt-5 space-y-3.5">
          <div
            className={`rounded-xl p-4 border ${
              platform === 'ios'
                ? 'bg-[#171c2b] border-[#ff7a2f]/35'
                : 'bg-[#10141f] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Speaker className="h-4 w-4 text-[#ff8c42]" />
                <h3 className="text-sm font-semibold text-white">iPhone &amp; iPad (AirPlay)</h3>
              </div>
              {platform === 'ios' && (
                <span className="text-xs font-medium text-[#ff8c42]">Your device</span>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Swipe down from the top-right corner to open <strong className="text-white">Control Center</strong>,
              then tap the <strong className="text-white">AirPlay / Audio Output</strong> icon on the
              media player card to select your speaker or smart TV.
            </p>
          </div>

          <div
            className={`rounded-xl p-4 border ${
              platform === 'android'
                ? 'bg-[#171c2b] border-[#38bdf8]/35'
                : 'bg-[#10141f] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cast className="h-4 w-4 text-[#38bdf8]" />
                <h3 className="text-sm font-semibold text-white">Android &amp; Desktop (Cast / Output)</h3>
              </div>
              {platform === 'android' && (
                <span className="text-xs font-medium text-[#38bdf8]">Your device</span>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Make sure your phone and speaker are on the same Wi-Fi, then use Chrome&apos;s{' '}
              <strong className="text-white">Cast</strong> menu (⋮ → Cast, save, and share → Cast) or
              swipe down Quick Settings and tap <strong className="text-white">Media Output</strong>.
            </p>
          </div>

          <div className="rounded-xl p-3.5 border border-white/10 bg-[#10141f] flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
            <Bluetooth className="h-4 w-4 text-[#d4a96a] shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Bluetooth Speakers (Alexa, Sonos, JBL):</strong>{' '}
              Connect in your device&apos;s Bluetooth settings and audio will route straight to your speaker.
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
};
