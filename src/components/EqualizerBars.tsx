import React from 'react';

interface EqualizerBarsProps {
  active: boolean;
  className?: string;
}

const BAR_COLORS = [
  'bg-[#ff7a2f]',
  'bg-[#ff914d]',
  'bg-[#f5b041]',
  'bg-[#d4a96a]',
  'bg-[#5eead4]',
  'bg-[#38bdf8]',
  'bg-[#22d3ee]',
  'bg-[#38bdf8]',
  'bg-[#ff7a2f]',
];

const BAR_DELAYS = ['0ms', '140ms', '280ms', '90ms', '210ms', '340ms', '120ms', '250ms', '60ms'];
const IDLE_HEIGHTS = ['h-1.5', 'h-2.5', 'h-1.5', 'h-3', 'h-2', 'h-3.5', 'h-2', 'h-2.5', 'h-1.5'];

export const EqualizerBars: React.FC<EqualizerBarsProps> = ({active, className = ''}) => {
  return (
    <div
      className={`flex items-end justify-center gap-1 h-5 ${className}`}
      aria-hidden="true"
    >
      {BAR_COLORS.map((color, idx) => (
        <span
          key={idx}
          style={{
            animationDelay: BAR_DELAYS[idx],
            animationDuration: `${780 + (idx % 4) * 140}ms`,
          }}
          className={`w-1 rounded-full transition-all duration-200 ${color} ${
            active ? 'h-5 animate-eq-bar opacity-95' : `${IDLE_HEIGHTS[idx]} opacity-40`
          }`}
        />
      ))}
    </div>
  );
};
