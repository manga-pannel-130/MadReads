import React from 'react';

interface MadReadsLogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
}

export const MadReadsLogo: React.FC<MadReadsLogoProps> = ({
  size = 36,
  className = '',
  showText = false,
}) => {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Icon: Open Book with Soundwave Equalizer on pitch black rounded square */}
      <div
        style={{ width: size, height: size }}
        className="relative bg-black rounded-xl p-1.5 flex flex-col items-center justify-center shrink-0 shadow-xs border border-white/10"
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Soundwave equalizer bars above book */}
          <g fill="#FFFFFF">
            <rect x="24" y="26" width="6" height="16" rx="3" />
            <rect x="36" y="16" width="6" height="34" rx="3" />
            <rect x="47" y="10" width="6" height="44" rx="3" />
            <rect x="58" y="16" width="6" height="34" rx="3" />
            <rect x="70" y="26" width="6" height="16" rx="3" />
          </g>

          {/* Open Book Graphic */}
          <path
            d="M50 63 C40 59, 20 60, 16 64 C14 67, 14 77, 16 79 C25 75, 42 75, 50 78 C58 75, 75 75, 84 79 C86 77, 86 67, 84 64 C80 60, 60 59, 50 63 Z"
            fill="#FFFFFF"
          />
          {/* Lower fanned pages lines */}
          <path
            d="M17 80 C26 77, 42 77, 50 80 C58 77, 74 77, 83 80"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M19 83 C28 80, 42 80, 50 83 C58 80, 72 80, 81 83"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className="font-serif font-bold text-base tracking-tight leading-none text-current">
            MadReads
          </span>
          <span className="text-[10px] opacity-75 font-sans font-medium tracking-wide">
            Community Book Tracker
          </span>
        </div>
      )}
    </div>
  );
};
