import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface AyahEndMarkerProps {
  number: number;
  isActive?: boolean;
  sizeRem?: number;
  className?: string;
  title?: string;
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatVerseMarkerNumber(num: number, useArabicDigits: boolean): string {
  const str = String(num);
  if (!useArabicDigits) return str;
  return str.replace(/\d/g, (d) => ARABIC_INDIC_DIGITS[Number(d)] ?? d);
}

/**
 * Ornate Islamic Rub-el-Hizb Ayah End Medallion (۝) with the verse number
 * centered cleanly inside the designated inner circle across all fonts and scripts.
 */
export const AyahEndMarker: React.FC<AyahEndMarkerProps> = ({
  number,
  isActive = false,
  sizeRem,
  className = '',
  title,
}) => {
  const { isArabic } = useLanguage();
  const displayNum = formatVerseMarkerNumber(number, isArabic);
  const digitCount = String(number).length;

  // Scale badge gracefully with surrounding Arabic font size
  const containerSizeRem = sizeRem ? Math.max(1.5, sizeRem * 0.96) : undefined;

  // Adjust inner numeral scale so 1, 2, or 3-digit numbers fit centered inside the inner circle
  const numScaleRatio = digitCount >= 3 ? 0.32 : digitCount === 2 ? 0.38 : 0.44;
  const numFontSizeStyle = containerSizeRem
    ? { fontSize: `${(containerSizeRem * numScaleRatio).toFixed(3)}rem` }
    : undefined;

  return (
    <span
      dir="ltr"
      title={title || (isArabic ? `الآية ${displayNum}` : `Verse ${number}`)}
      aria-label={isArabic ? `الآية ${displayNum}` : `Verse ${number}`}
      style={
        containerSizeRem
          ? {
              width: `${containerSizeRem.toFixed(3)}rem`,
              height: `${containerSizeRem.toFixed(3)}rem`,
            }
          : undefined
      }
      className={`inline-flex items-center justify-center relative align-middle select-none shrink-0 mx-1.5 transition-transform duration-200 ${
        !containerSizeRem ? 'w-7 h-7 sm:w-8 sm:h-8' : ''
      } ${isActive ? 'scale-110' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Outer Islamic 8-Pointed Octagram Frame */}
        <rect
          x="8.5"
          y="8.5"
          width="27"
          height="27"
          rx="3"
          stroke="currentColor"
          strokeWidth={isActive ? '1.6' : '1.25'}
          strokeOpacity={isActive ? '0.95' : '0.78'}
        />
        <rect
          x="8.5"
          y="8.5"
          width="27"
          height="27"
          rx="3"
          transform="rotate(45 22 22)"
          stroke="currentColor"
          strokeWidth={isActive ? '1.6' : '1.25'}
          strokeOpacity={isActive ? '0.95' : '0.78'}
        />
        {/* Inner Designated Circular Space for the Verse Number */}
        <circle
          cx="22"
          cy="22"
          r="12.5"
          fill="currentColor"
          fillOpacity={isActive ? '0.14' : '0.07'}
          stroke="currentColor"
          strokeWidth={isActive ? '1.75' : '1.35'}
        />
      </svg>

      {/* Verse Number Centered Inside the Designated Space */}
      <span
        style={numFontSizeStyle}
        className={`absolute inset-0 flex items-center justify-center font-sans font-bold tabular-nums leading-none tracking-tight ${
          !numFontSizeStyle
            ? digitCount >= 3
              ? 'text-[9px] sm:text-[10px]'
              : digitCount === 2
              ? 'text-[10px] sm:text-[11px]'
              : 'text-[11px] sm:text-xs'
            : ''
        }`}
      >
        {displayNum}
      </span>
    </span>
  );
};
