import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Download, 
  Copy, 
  Share2, 
  Check, 
  Sparkles, 
  Palette, 
  Eye, 
  Sliders, 
  Smartphone, 
  Square,
  BookOpen,
  Feather
} from 'lucide-react';
import { AyahData, SurahMeta } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export type CardThemeId = 'emerald-gold' | 'midnight-slate' | 'warm-parchment' | 'royal-indigo' | 'minimal-modern';

interface CardThemeConfig {
  id: CardThemeId;
  name: string;
  arName: string;
  bgGradient: string;
  canvasBg: string[];
  canvasBorder: string;
  canvasAccent: string;
  canvasTextPrimary: string;
  canvasTextSecondary: string;
  canvasReferenceBadge: string;
  canvasBadgeText: string;
  previewBg: string;
  previewText: string;
}

const CARD_THEMES: CardThemeConfig[] = [
  {
    id: 'emerald-gold',
    name: 'Emerald & Gold',
    arName: 'زمردي وذهبي',
    bgGradient: 'from-emerald-950 via-teal-950 to-stone-950',
    canvasBg: ['#062419', '#021811', '#0a3827'],
    canvasBorder: '#d4af37',
    canvasAccent: '#f59e0b',
    canvasTextPrimary: '#fef3c7',
    canvasTextSecondary: '#a7f3d0',
    canvasReferenceBadge: '#064e3b',
    canvasBadgeText: '#fde68a',
    previewBg: 'bg-emerald-900',
    previewText: 'text-amber-200'
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Obsidian',
    arName: 'سواد ليلي أنيق',
    bgGradient: 'from-stone-950 via-slate-950 to-neutral-950',
    canvasBg: ['#09090b', '#18181b', '#0c0a09'],
    canvasBorder: '#38bdf8',
    canvasAccent: '#38bdf8',
    canvasTextPrimary: '#f8fafc',
    canvasTextSecondary: '#94a3b8',
    canvasReferenceBadge: '#1e293b',
    canvasBadgeText: '#7dd3fc',
    previewBg: 'bg-stone-950',
    previewText: 'text-sky-300'
  },
  {
    id: 'warm-parchment',
    name: 'Antique Mushaf',
    arName: 'ورق المصحف الدافئ',
    bgGradient: 'from-[#f5ebd9] via-[#eee0c9] to-[#e4d1b5]',
    canvasBg: ['#f8f2e6', '#ede0cc', '#e5d3ba'],
    canvasBorder: '#8c5929',
    canvasAccent: '#b45309',
    canvasTextPrimary: '#241a12',
    canvasTextSecondary: '#5a422d',
    canvasReferenceBadge: '#dfcaa9',
    canvasBadgeText: '#3d250f',
    previewBg: 'bg-[#ede0cc]',
    previewText: 'text-[#3d250f]'
  },
  {
    id: 'royal-indigo',
    name: 'Royal Starlight',
    arName: 'أرجواني ملكي',
    bgGradient: 'from-indigo-950 via-purple-950 to-slate-950',
    canvasBg: ['#1e1b4b', '#2e1065', '#0f172a'],
    canvasBorder: '#c084fc',
    canvasAccent: '#e879f9',
    canvasTextPrimary: '#fdf4ff',
    canvasTextSecondary: '#cbd5e1',
    canvasReferenceBadge: '#3b0764',
    canvasBadgeText: '#f5d0fe',
    previewBg: 'bg-indigo-950',
    previewText: 'text-purple-200'
  },
  {
    id: 'minimal-modern',
    name: 'Minimalist Clean',
    arName: 'أبيض عصري ناصع',
    bgGradient: 'from-white via-slate-50 to-slate-100',
    canvasBg: ['#ffffff', '#f8fafc', '#f1f5f9'],
    canvasBorder: '#059669',
    canvasAccent: '#10b981',
    canvasTextPrimary: '#0f172a',
    canvasTextSecondary: '#475569',
    canvasReferenceBadge: '#ecfdf5',
    canvasBadgeText: '#065f46',
    previewBg: 'bg-slate-100',
    previewText: 'text-slate-900'
  }
];

interface VerseShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  surah: SurahMeta;
  ayah: AyahData | null;
}

export const VerseShareModal: React.FC<VerseShareModalProps> = ({
  isOpen,
  onClose,
  surah,
  ayah
}) => {
  const { isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedTheme, setSelectedTheme] = useState<CardThemeId>('emerald-gold');
  const [aspectRatio, setAspectRatio] = useState<'square' | 'story'>('square');
  const [showBismillah, setShowBismillah] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(false);
  const [showWatermark, setShowWatermark] = useState(true);
  const [fontSizeScale, setFontSizeScale] = useState<number>(1.0);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  const currentThemeConfig = CARD_THEMES.find((c) => c.id === selectedTheme) || CARD_THEMES[0];

  // Draw Card onto Canvas
  const renderCanvas = () => {
    if (!canvasRef.current || !ayah) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set resolution (2x for crisp Retina output)
    const isSquare = aspectRatio === 'square';
    const width = 1080;
    const height = isSquare ? 1080 : 1920;

    canvas.width = width;
    canvas.height = height;

    // 1. Background Gradient
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, currentThemeConfig.canvasBg[0]);
    gradient.addColorStop(0.5, currentThemeConfig.canvasBg[1]);
    gradient.addColorStop(1, currentThemeConfig.canvasBg[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Ornamental Border
    const padding = 54;
    ctx.strokeStyle = currentThemeConfig.canvasBorder;
    ctx.lineWidth = 3;
    ctx.strokeRect(padding, padding, width - padding * 2, height - padding * 2);

    // Corner Ornaments
    const cornerSize = 24;
    const drawCorner = (x: number, y: number, angle: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.fillStyle = currentThemeConfig.canvasAccent;
      ctx.fillRect(-cornerSize / 2, -3, cornerSize, 6);
      ctx.fillRect(-3, -cornerSize / 2, 6, cornerSize);
      ctx.restore();
    };

    drawCorner(padding, padding, 0);
    drawCorner(width - padding, padding, 90);
    drawCorner(width - padding, height - padding, 180);
    drawCorner(padding, height - padding, 270);

    // Inner subtle border
    ctx.strokeStyle = currentThemeConfig.canvasBorder + '33'; // 20% alpha
    ctx.lineWidth = 1;
    ctx.strokeRect(padding + 12, padding + 12, width - (padding + 12) * 2, height - (padding + 12) * 2);

    let currentY = padding + 60;

    // 3. Top Header: Surah & Ayah Reference Badge
    const badgeText = `${surah.englishName} • ${surah.name} (${surah.number}:${ayah.numberInSurah})`;
    ctx.font = 'bold 26px "Amiri", "Traditional Arabic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textWidth = ctx.measureText(badgeText).width;
    const badgePadX = 36;
    const badgeHeight = 52;
    const badgeX = width / 2 - textWidth / 2 - badgePadX;

    // Rounded badge background
    ctx.fillStyle = currentThemeConfig.canvasReferenceBadge;
    ctx.beginPath();
    ctx.roundRect(badgeX, currentY, textWidth + badgePadX * 2, badgeHeight, 26);
    ctx.fill();

    ctx.strokeStyle = currentThemeConfig.canvasBorder + '88';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = currentThemeConfig.canvasBadgeText;
    ctx.fillText(badgeText, width / 2, currentY + badgeHeight / 2);

    currentY += badgeHeight + 40;

    // 4. Bismillah Calligraphy (optional)
    if (showBismillah) {
      ctx.font = '28px "Amiri", "Traditional Arabic", serif';
      ctx.fillStyle = currentThemeConfig.canvasAccent;
      ctx.fillText('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', width / 2, currentY);
      currentY += 45;

      // Divider
      ctx.strokeStyle = currentThemeConfig.canvasAccent + '44';
      ctx.beginPath();
      ctx.moveTo(width / 2 - 120, currentY);
      ctx.lineTo(width / 2 + 120, currentY);
      ctx.stroke();
      currentY += 40;
    } else {
      currentY += 20;
    }

    // Helper: Wrap text
    const wrapText = (text: string, x: number, startY: number, maxWidth: number, lineHeight: number, isRtl: boolean = false) => {
      const words = text.split(' ');
      let line = '';
      let y = startY;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxWidth && n > 0) {
          ctx.fillText(line.trim(), x, y);
          line = words[n] + ' ';
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), x, y);
      return y + lineHeight;
    };

    // 5. Arabic Ayah Text + Centered Ayah Medallion
    const arabicFontSize = Math.round(44 * fontSizeScale);
    ctx.font = `${arabicFontSize}px "Amiri", "KFGQPC Uthman Taha Naskh", "Traditional Arabic", serif`;
    ctx.fillStyle = currentThemeConfig.canvasTextPrimary;
    ctx.textAlign = 'center';

    const arabicMaxWidth = width - 180;
    const arabicLineHeight = Math.round(arabicFontSize * 2.1);
    currentY = wrapText(ayah.text, width / 2, currentY + 10, arabicMaxWidth, arabicLineHeight, true);

    // Draw ornamental Ayah End Medallion with verse number centered inside
    const medX = width / 2;
    const medY = currentY + 4;
    const medSize = 26;
    ctx.save();
    ctx.translate(medX, medY);
    ctx.strokeStyle = currentThemeConfig.canvasAccent;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-medSize * 0.62, -medSize * 0.62, medSize * 1.24, medSize * 1.24);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-medSize * 0.62, -medSize * 0.62, medSize * 1.24, medSize * 1.24);
    ctx.rotate(-Math.PI / 4);
    ctx.beginPath();
    ctx.arc(0, 0, medSize * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = currentThemeConfig.canvasReferenceBadge;
    ctx.fill();
    ctx.stroke();
    ctx.font = `bold ${String(ayah.numberInSurah).length >= 3 ? 13 : 16}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
    ctx.fillStyle = currentThemeConfig.canvasBadgeText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(ayah.numberInSurah), 0, 1);
    ctx.restore();
    currentY += 38;

    // 6. Transliteration (if enabled)
    if (showTransliteration && ayah.transliteration) {
      currentY += 15;
      ctx.font = 'italic 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = currentThemeConfig.canvasAccent;
      const transLineHeight = 36;
      currentY = wrapText(ayah.transliteration, width / 2, currentY, width - 220, transLineHeight);
    }

    // 7. Translation Text (if enabled)
    if (showTranslation && ayah.translation) {
      currentY += 25;

      // Small ornamental divider
      ctx.fillStyle = currentThemeConfig.canvasAccent + '66';
      ctx.fillRect(width / 2 - 40, currentY - 12, 80, 2);

      const transFontSize = Math.round(26 * fontSizeScale);
      ctx.font = `400 ${transFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
      ctx.fillStyle = currentThemeConfig.canvasTextSecondary;
      const engLineHeight = Math.round(transFontSize * 1.6);
      currentY = wrapText(`"${ayah.translation}"`, width / 2, currentY + 10, width - 200, engLineHeight);
    }

    // 8. Footer Brand / Watermark
    if (showWatermark) {
      const footerY = height - padding - 36;
      ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = currentThemeConfig.canvasAccent;
      ctx.textAlign = 'center';
      ctx.fillText('✨ Noble Quran AI Companion', width / 2, footerY);

      ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = currentThemeConfig.canvasTextSecondary + 'aa';
      ctx.fillText('Interactive Reading, Tafsir & Tadabbur', width / 2, footerY + 22);
    }
  };

  useEffect(() => {
    if (isOpen && ayah) {
      // Small timeout to allow font rendering
      const timer = setTimeout(() => {
        renderCanvas();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [
    isOpen,
    ayah,
    selectedTheme,
    aspectRatio,
    showBismillah,
    showTranslation,
    showTransliteration,
    showWatermark,
    fontSizeScale
  ]);

  if (!isOpen || !ayah) return null;

  // Download Card as PNG Image
  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `Quran_${surah.englishName}_${ayah.numberInSurah}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2500);
  };

  // Copy Image to Clipboard
  const handleCopyImage = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        setCopiedImage(true);
        setTimeout(() => setCopiedImage(false), 2000);
      });
    } catch (err) {
      console.error('Failed to copy image to clipboard:', err);
    }
  };

  // Web Share API
  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    setIsGenerating(true);
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (blob && navigator.share && navigator.canShare && navigator.canShare({ files: [new File([blob], 'verse.png', { type: 'image/png' })] })) {
          const file = new File([blob], `Quran_${surah.englishName}_${ayah.numberInSurah}.png`, { type: 'image/png' });
          await navigator.share({
            title: `${surah.englishName} (${surah.number}:${ayah.numberInSurah})`,
            text: `${ayah.text}\n\n"${ayah.translation}"\n\n— Noble Quran Companion`,
            files: [file]
          });
        } else if (navigator.share) {
          await navigator.share({
            title: `${surah.englishName} (${surah.number}:${ayah.numberInSurah})`,
            text: `${ayah.text}\n\n"${ayah.translation}"\n\n— Surah ${surah.englishName} (${surah.number}:${ayah.numberInSurah})`
          });
        } else {
          handleDownload();
        }
      });
    } catch (e) {
      console.warn('Share canceled or error:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  // Copy plain quote text
  const handleCopyText = () => {
    const text = `${surah.englishName} (${surah.number}:${ayah.numberInSurah})\n${ayah.text}\n\n"${ayah.translation || ''}"\n\n— Noble Quran AI Companion`;
    navigator.clipboard.writeText(text);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`rounded-3xl w-full max-w-4xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${
          isLight ? 'border-slate-200 bg-slate-50/70' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]/80' : 'border-stone-800 bg-stone-950/60'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${
              isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}>
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">{t.shareVerse}</h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                {isArabic ? `${surah.name} • الآية ${ayah.numberInSurah}` : `${surah.englishName} • Ayah ${ayah.numberInSurah}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isLight ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' : isSepia ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]' : 'text-stone-400 hover:text-white hover:bg-stone-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Live Card Canvas Preview */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <div className={`w-full max-w-sm sm:max-w-md p-3 rounded-2xl border shadow-xl flex flex-col items-center ${
              isLight ? 'bg-slate-100/80 border-slate-200' : isSepia ? 'bg-[#fdfbf7] border-[#dfd0bc]' : 'bg-stone-950/80 border-stone-800'
            }`}>
              <canvas
                ref={canvasRef}
                className="w-full h-auto rounded-xl shadow-2xl border border-white/10 max-h-[460px] object-contain transition-all"
              />
            </div>
            <p className={`text-[11px] mt-2.5 text-center ${isLight ? 'text-slate-400' : 'text-stone-500'}`}>
              {t.verseCardGenerated} (1080x{aspectRatio === 'square' ? '1080' : '1920'} HD)
            </p>
          </div>

          {/* Right Column: Customization Controls */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* Aspect Ratio Selector */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-2">
                {isArabic ? 'أبعاد البطاقة' : 'Card Format'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAspectRatio('square')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    aspectRatio === 'square'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : isLight
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                      : isSepia
                      ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                      : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                  }`}
                >
                  <Square className="w-4 h-4" />
                  <span>{isArabic ? 'مربع (1:1)' : 'Square (1:1)'}</span>
                </button>
                <button
                  onClick={() => setAspectRatio('story')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    aspectRatio === 'story'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : isLight
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                      : isSepia
                      ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                      : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>{isArabic ? 'قصة / ستوري (9:16)' : 'Story / Reels (9:16)'}</span>
                </button>
              </div>
            </div>

            {/* Theme Selector */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-2">
                {t.cardTheme}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CARD_THEMES.map((themeItem) => (
                  <button
                    key={themeItem.id}
                    onClick={() => setSelectedTheme(themeItem.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-all ${
                      selectedTheme === themeItem.id
                        ? 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-500/10'
                        : isLight
                        ? 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                        : isSepia
                        ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0]'
                        : 'bg-stone-800/80 hover:bg-stone-800 border-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-4 h-4 rounded-full border ${themeItem.previewBg} ${themeItem.previewText}`} />
                      <span className="truncate">{isArabic ? themeItem.arName : themeItem.name}</span>
                    </div>
                    {selectedTheme === themeItem.id && <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Visibility Toggles */}
            <div className="space-y-2.5 pt-1">
              <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                {isArabic ? 'عناصر البطاقة' : 'Card Elements'}
              </label>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => setShowBismillah(!showBismillah)}
                  className={`p-2 rounded-xl border flex items-center justify-between transition-colors ${
                    showBismillah
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-semibold'
                      : isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <span>{isArabic ? 'البسملة' : 'Bismillah'}</span>
                  {showBismillah ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 opacity-40" />}
                </button>

                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className={`p-2 rounded-xl border flex items-center justify-between transition-colors ${
                    showTranslation
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-semibold'
                      : isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <span>{isArabic ? 'الترجمة' : 'Translation'}</span>
                  {showTranslation ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 opacity-40" />}
                </button>

                <button
                  onClick={() => setShowTransliteration(!showTransliteration)}
                  className={`p-2 rounded-xl border flex items-center justify-between transition-colors ${
                    showTransliteration
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-semibold'
                      : isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <span>{isArabic ? 'النقحرة الصوتية' : 'Transliteration'}</span>
                  {showTransliteration ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 opacity-40" />}
                </button>

                <button
                  onClick={() => setShowWatermark(!showWatermark)}
                  className={`p-2 rounded-xl border flex items-center justify-between transition-colors ${
                    showWatermark
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-semibold'
                      : isLight ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-stone-800 border-stone-700 text-stone-400'
                  }`}
                >
                  <span>{t.watermark}</span>
                  {showWatermark ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5 opacity-40" />}
                </button>
              </div>
            </div>

            {/* Font Scale Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-stone-600 dark:text-stone-300">
                  {isArabic ? 'حجم خط الآية' : 'Text Size Scale'}
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {Math.round(fontSizeScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.75"
                max="1.35"
                step="0.05"
                value={fontSizeScale}
                onChange={(e) => setFontSizeScale(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className={`p-3.5 sm:p-5 border-t flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 ${
          isLight ? 'border-slate-200 bg-slate-50' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]' : 'border-stone-800 bg-stone-950'
        }`}>
          <button
            onClick={handleCopyText}
            className={`px-3.5 py-2.5 min-h-[40px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              isLight
                ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                : isSepia
                ? 'bg-[#f1e5d2] hover:bg-[#e5d5bc] text-[#2b1f17] border-[#cfb895]'
                : 'bg-stone-800 hover:bg-stone-750 text-stone-200 border-stone-700'
            }`}
          >
            {copiedQuote ? <Check className="w-4 h-4 text-emerald-500" /> : <Feather className="w-4 h-4" />}
            <span>{copiedQuote ? (isArabic ? 'تم النسخ!' : 'Quote Copied!') : (isArabic ? 'نسخ كنص' : 'Copy Quote')}</span>
          </button>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <button
              onClick={handleCopyImage}
              className={`flex-1 sm:flex-none px-3 py-2.5 min-h-[40px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                  : isSepia
                  ? 'bg-[#f1e5d2] hover:bg-[#e5d5bc] text-[#2b1f17] border-[#cfb895]'
                  : 'bg-stone-800 hover:bg-stone-750 text-stone-200 border-stone-700'
              }`}
            >
              {copiedImage ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copiedImage ? (isArabic ? 'تم نسخ الصورة!' : 'Image Copied!') : t.copyCardImage}</span>
            </button>

            <button
              onClick={handleDownload}
              className={`flex-1 sm:flex-none px-3.5 py-2.5 min-h-[40px] rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer ${
                isSepia ? 'bg-[#14532d] hover:bg-[#15803d]' : 'bg-emerald-600 hover:bg-emerald-500 hover:shadow-emerald-600/30'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{t.downloadCard}</span>
            </button>

            <button
              onClick={handleNativeShare}
              className={`w-full sm:w-auto px-4 py-2.5 min-h-[40px] rounded-xl text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer ${
                isSepia ? 'bg-gradient-to-r from-[#14532d] to-[#15803d]' : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500'
              }`}
            >
              <Share2 className="w-4 h-4" />
              <span>{t.shareCard}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
