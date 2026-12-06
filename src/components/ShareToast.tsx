import {Check} from 'lucide-react';
import React from 'react';

interface ShareToastProps {
  visible: boolean;
  message: string;
}

export const ShareToast: React.FC<ShareToastProps> = ({visible, message}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-16 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-xl bg-[#161b2a] border border-[#38bdf8]/40 px-4 py-2.5 text-sm font-medium text-white shadow-2xl"
    >
      <Check className="h-4 w-4 text-[#38bdf8] shrink-0" />
      <span className="whitespace-nowrap">{message}</span>
    </div>
  );
};
