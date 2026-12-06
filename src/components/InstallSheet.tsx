import {Download, MoreVertical, Share, Smartphone, X} from 'lucide-react';
import React, {useEffect} from 'react';
import type {PlatformKind} from '../hooks/usePWAInstall';

interface InstallSheetProps {
  isOpen: boolean;
  onClose: () => void;
  platform: PlatformKind;
  isInAppBrowser: boolean;
  canPromptNative: boolean;
  onNativeInstall: () => Promise<boolean>;
}

export const InstallSheet: React.FC<InstallSheetProps> = ({
  isOpen,
  onClose,
  platform,
  isInAppBrowser,
  canPromptNative,
  onNativeInstall,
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

  const handleInstallClick = async () => {
    const accepted = await onNativeInstall();
    if (accepted) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#131724] border border-white/10 p-5 sm:p-6 shadow-2xl text-slate-100 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle Affordance */}
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1b2133] border border-[#d4a96a]/30 text-[#d4a96a]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 id="install-sheet-title" className="text-lg font-semibold text-white">
                Add RetroStereo to Home Screen
              </h2>
              <p className="text-xs text-slate-400">
                Launch in one tap like a native radio app
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Native One-Tap Prompt when supported (Chrome / Edge / Android) */}
        {canPromptNative && (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff7a2f] to-[#e85d24] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform active:scale-[0.98] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Install RetroStereo App
            </button>
          </div>
        )}

        {/* Helpful Note for Facebook / Instagram In-App Browsers */}
        {isInAppBrowser && (
          <div className="mt-4 rounded-xl bg-[#1a2033] border border-[#38bdf8]/25 p-3.5 text-xs leading-relaxed text-slate-200">
            <span className="font-semibold text-[#38bdf8]">Opened from Facebook or Messenger?</span>{' '}
            Tap the menu button (⋯ or ⋮) and choose{' '}
            <strong className="text-white">Open in Safari</strong> (iPhone) or{' '}
            <strong className="text-white">Open in Chrome</strong> (Android) first to add to your
            Home Screen.
          </div>
        )}

        {/* Platform-Specific Clear Steps */}
        <div className="mt-5 space-y-4">
          <div
            className={`rounded-xl p-4 border ${
              platform === 'ios'
                ? 'bg-[#171c2b] border-[#ff7a2f]/35'
                : 'bg-[#10141f] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">iPhone &amp; iPad (Safari)</h3>
              {platform === 'ios' && (
                <span className="text-xs font-medium text-[#ff8c42]">Your device</span>
              )}
            </div>
            <ol className="mt-2.5 space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#ff8c42] mt-0.5">01</span>
                <span>
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-white">
                    Share <Share className="h-3.5 w-3.5 text-[#38bdf8]" />
                  </span>{' '}
                  button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#ff8c42] mt-0.5">02</span>
                <span>
                  Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#ff8c42] mt-0.5">03</span>
                <span>
                  Tap <strong className="text-white">Add</strong> in the top-right corner.
                </span>
              </li>
            </ol>
          </div>

          <div
            className={`rounded-xl p-4 border ${
              platform === 'android'
                ? 'bg-[#171c2b] border-[#38bdf8]/35'
                : 'bg-[#10141f] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Android (Chrome)</h3>
              {platform === 'android' && (
                <span className="text-xs font-medium text-[#38bdf8]">Your device</span>
              )}
            </div>
            <ol className="mt-2.5 space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#38bdf8] mt-0.5">01</span>
                <span>
                  Tap the browser{' '}
                  <span className="inline-flex items-center gap-0.5 font-medium text-white">
                    Menu <MoreVertical className="h-3.5 w-3.5 text-slate-300" />
                  </span>{' '}
                  in the top-right corner.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#38bdf8] mt-0.5">02</span>
                <span>
                  Tap <strong className="text-white">Install app</strong> or{' '}
                  <strong className="text-white">Add to Home screen</strong>.
                </span>
              </li>
            </ol>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
