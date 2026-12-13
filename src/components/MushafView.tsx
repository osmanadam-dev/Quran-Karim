import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Bookmark, 
  Copy, 
  Check, 
  Sparkles, 
  Volume2, 
  Eye, 
  EyeOff, 
  Palette, 
  ZoomIn, 
  ZoomOut, 
  List, 
  BookOpen,
  X,
  Download
} from 'lucide-react';
import { SurahMeta, AyahData, TranslationEdition, AyahWord, Reciter } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { renderTajweedArabic } from '../utils/tajweedParser';
import { getQuickWordTafsir, WordLexicon } from '../utils/quranRoots';
import { getScriptFontClass } from '../data/scriptPresets';
import { AyahEndMarker } from './AyahEndMarker';

interface MushafViewProps {
  currentSurah: SurahMeta;
  ayahs: AyahData[];
  selectedTranslation: TranslationEdition;
  selectedReciter?: Reciter;
  arabicFontSize: number;
  setArabicFontSize?: (size: number) => void;
  arabicFontFamily: string;
  showTransliteration: boolean;
  showTajweed: boolean;
  setShowTajweed?: (show: boolean) => void;
  currentPlayingAyah: number | null;
  isPlayingAudio: boolean;
  onPlayAyah: (ayahNumber: number) => void;
  onOpenTadabbur: (ayah: AyahData) => void;
  onBookmarkAyah: (ayah: AyahData) => void;
  savedBookmarkIds: Set<string>;
  onSwitchToListMode: () => void;
  autoScrollEnabled?: boolean;
  onOpenDownloadModal?: () => void;
}

export const MushafView: React.FC<MushafViewProps> = ({
  currentSurah,
  ayahs,
  arabicFontSize,
  setArabicFontSize,
  arabicFontFamily,
  showTajweed,
  setShowTajweed,
  currentPlayingAyah,
  isPlayingAudio,
  onPlayAyah,
  onOpenTadabbur,
  onBookmarkAyah,
  savedBookmarkIds,
  onSwitchToListMode,
  autoScrollEnabled = true,
  onOpenDownloadModal
}) => {
  const { isDark, isLight, isSepia } = useTheme();
  const { isArabic, t } = useLanguage();
  const activeMushafAyahRef = useRef<HTMLSpanElement | null>(null);

  // Smooth auto-scroll to keep current active verse centered in Mushaf view
  useEffect(() => {
    if (autoScrollEnabled && isPlayingAudio && currentPlayingAyah && activeMushafAyahRef.current) {
      activeMushafAyahRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [currentPlayingAyah, isPlayingAudio, autoScrollEnabled]);

  const [hideTranslations, setHideTranslations] = useState(true);
  const [selectedAyahAction, setSelectedAyahAction] = useState<AyahData | null>(null);
  const [copiedAyahNum, setCopiedAyahNum] = useState<number | null>(null);
  const [quickTafsirWord, setQuickTafsirWord] = useState<{
    word: AyahWord;
    ayah: AyahData;
    lexicon: WordLexicon;
    x?: number;
    y?: number;
  } | null>(null);
  const [playingWordId, setPlayingWordId] = useState<number | null>(null);

  const getFontFamilyClass = () => {
    return getScriptFontClass(arabicFontFamily);
  };

  const handleCopy = (ayah: AyahData) => {
    const text = `${currentSurah.englishName} (${currentSurah.number}:${ayah.numberInSurah})\n${ayah.text}\n\n"${ayah.translation || ''}"`;
    navigator.clipboard.writeText(text);
    setCopiedAyahNum(ayah.numberInSurah);
    setTimeout(() => setCopiedAyahNum(null), 2000);
  };

  const handlePlayWordAudio = (word: AyahWord, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!word.audioUrl) return;
    try {
      setPlayingWordId(word.id);
      const audio = new Audio(`https://audio.qurancdn.com/${word.audioUrl}`);
      audio.onended = () => setPlayingWordId(null);
      audio.onerror = () => setPlayingWordId(null);
      audio.play().catch(() => setPlayingWordId(null));
    } catch {
      setPlayingWordId(null);
    }
  };

  const handleWordClick = (word: AyahWord, ayah: AyahData, e: React.MouseEvent) => {
    e.stopPropagation();
    const lex = getQuickWordTafsir(word.textUthmani, word.translation?.text);
    setQuickTafsirWord({
      word,
      ayah,
      lexicon: lex
    });
  };

  return (
    <div className="space-y-4">
      {/* Compact Mushaf Reading Toolbar */}
      <div className={`p-2.5 sm:p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-2.5 transition-colors ${
        isLight
          ? 'bg-slate-50 border-slate-200 text-slate-800'
          : isSepia
          ? 'bg-[#f4ebd9]/70 border-[#dfd0bc] text-[#2b1f17]'
          : 'bg-stone-950/70 border-stone-800 text-stone-100'
      }`}>
        <div className="flex items-center gap-2">
          <button
            onClick={onSwitchToListMode}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              isLight ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700' : isSepia ? 'bg-white hover:bg-[#faf3e6] border-[#cfb895] text-[#2b1f17]' : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200'
            }`}
            title="Switch back to Verse-by-Verse List View"
          >
            <List className="w-3.5 h-3.5" />
            <span>{isArabic ? 'عرض آية بآية' : 'Verse by Verse'}</span>
          </button>

          <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
            isLight
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : isSepia
              ? 'bg-[#fbf1e0] text-[#9e6f21] border-[#9e6f21]/40'
              : 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30'
          }`}>
            {isArabic ? 'مصحف متصل' : 'Mushaf Page'}
          </span>
        </div>

        {/* Display Toggles */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Hide / Show Translations Toggle */}
          <button
            onClick={() => setHideTranslations(!hideTranslations)}
            className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              hideTranslations
                ? isDark ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-[#14532d] text-white border-[#14532d]'
                : isLight
                ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                : isSepia
                ? 'bg-white hover:bg-[#faf3e6] border-[#cfb895] text-[#2b1f17]'
                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200'
            }`}
            title="Toggle between Pure Arabic Mushaf and Interlinear Translation"
          >
            {hideTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>
              {isArabic 
                ? (hideTranslations ? 'نص عربي خالص' : 'إظهار الترجمة') 
                : (hideTranslations ? 'Pure Arabic' : 'Show Translations')}
            </span>
          </button>

          {/* Tajweed Toggle */}
          <button
            onClick={() => setShowTajweed && setShowTajweed(!showTajweed)}
            className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              showTajweed
                ? isSepia ? 'bg-[#fbf1e0] text-[#9e6f21] border-[#9e6f21]' : 'bg-teal-600 text-white border-teal-600'
                : isLight
                ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                : isSepia
                ? 'bg-white hover:bg-[#faf3e6] border-[#cfb895] text-[#634f43]'
                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>{isArabic ? 'التجويد' : 'Tajweed'}</span>
          </button>

          {/* Font Resizer */}
          {setArabicFontSize && (
            <div className={`flex items-center rounded-xl border ${
              isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-white border-[#cfb895]' : 'bg-stone-800 border-stone-700'
            }`}>
              <button
                onClick={() => setArabicFontSize(Math.max(1.5, arabicFontSize - 0.2))}
                className="px-2 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-s-xl cursor-pointer"
                title="Decrease Font"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-mono text-[11px] font-bold tabular-nums">
                {arabicFontSize.toFixed(1)}x
              </span>
              <button
                onClick={() => setArabicFontSize(Math.min(3.5, arabicFontSize + 0.2))}
                className="px-2 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-e-xl cursor-pointer"
                title="Increase Font"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Download for Offline Button */}
          {onOpenDownloadModal && (
            <button
              onClick={onOpenDownloadModal}
              className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isLight
                  ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950'
                  : isSepia
                  ? 'bg-white hover:bg-[#faf3e6] border-[#cfb895] text-[#14532d]'
                  : 'bg-emerald-950/40 hover:bg-emerald-900/60 border-emerald-500/40 text-emerald-300'
              }`}
              title={isArabic ? 'تحميل السورة للعمل بدون إنترنت' : 'Download Surah for Offline Access'}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isArabic ? 'تحميل' : 'Download'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Ornate Printed Mushaf Page Canvas (Flows seamlessly inside parent Mushaf Card) */}
      <div 
        className={`relative overflow-hidden rounded-2xl border p-4 sm:p-8 transition-all ${
          isLight
            ? 'bg-[#fffefb] border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fdfbf7] border-[#dfd0bc] text-[#2b1f17]'
            : 'bg-[#181615] border-stone-800 text-stone-100'
        }`}
      >
        {/* Continuous Flowing Mushaf Arabic Layout */}
        <div 
          className="relative z-10 text-justify leading-[2.6] sm:leading-[3.0] md:leading-[3.3] select-text" 
          dir="rtl"
          style={{ textJustify: 'inter-word' }}
        >
          {ayahs.map((ayah) => {
            const isPlayingThis = currentPlayingAyah === ayah.numberInSurah;
            const isBookmarked = savedBookmarkIds.has(`${currentSurah.number}:${ayah.numberInSurah}`);
            const isSelected = selectedAyahAction?.numberInSurah === ayah.numberInSurah;

            return (
              <span 
                key={ayah.numberInSurah}
                id={`mushaf-ayah-${ayah.numberInSurah}`}
                ref={isPlayingThis ? activeMushafAyahRef : null}
                onClick={() => setSelectedAyahAction(isSelected ? null : ayah)}
                className={`inline transition-all duration-200 rounded-lg px-1 py-0.5 cursor-pointer ${
                  isPlayingThis
                    ? isLight
                      ? 'bg-emerald-100/90 text-emerald-950 ring-2 ring-emerald-400 font-medium'
                      : isSepia
                      ? 'bg-[#e7efe6] text-[#14532d] ring-2 ring-[#14532d]/50 font-medium'
                      : 'bg-emerald-950/80 text-emerald-200 ring-2 ring-emerald-500 font-medium drop-shadow-md'
                    : isSelected
                    ? isLight
                      ? 'bg-amber-100/80'
                      : isSepia
                      ? 'bg-[#fbf1e0]'
                      : 'bg-amber-950/40'
                    : isLight
                    ? 'hover:bg-slate-100/70'
                    : isSepia
                    ? 'hover:bg-[#f4ebd9]/70'
                    : 'hover:bg-stone-800/60'
                }`}
              >
                {/* Words with Quick Tafsir on click / hover */}
                {ayah.words && ayah.words.length > 0 ? (
                  ayah.words.map((word) => {
                    if (word.charTypeName === 'end') {
                      return null;
                    }
                    const isWordHovered = quickTafsirWord?.word.id === word.id && quickTafsirWord?.ayah.numberInSurah === ayah.numberInSurah;

                    return (
                      <span
                        key={word.id || `${ayah.numberInSurah}-${word.position}`}
                        onClick={(e) => handleWordClick(word, ayah, e)}
                        title={`Click for Quick Tafsir & Root: "${word.translation?.text || ''}"`}
                        className={`inline-block mx-[2px] transition-transform hover:scale-105 select-text ${getFontFamilyClass()} ${
                          isWordHovered
                            ? 'text-[#9e6f21] dark:text-amber-400 underline underline-offset-8 decoration-[#9e6f21]'
                            : ''
                        }`}
                        style={{ fontSize: `${arabicFontSize}rem` }}
                      >
                        {showTajweed ? renderTajweedArabic(word.textUthmani, true) : word.textUthmani}
                      </span>
                    );
                  })
                ) : (
                  <span
                    className={`${getFontFamilyClass()} mx-1`}
                    style={{ fontSize: `${arabicFontSize}rem` }}
                  >
                    {showTajweed ? renderTajweedArabic(ayah.text, true) : ayah.text}
                  </span>
                )}

                {/* Ayah End Ornate Symbol with verse number centered inside */}
                <AyahEndMarker
                  number={ayah.numberInSurah}
                  isActive={isPlayingThis}
                  sizeRem={arabicFontSize}
                  className={
                    isPlayingThis
                      ? isLight ? 'text-emerald-700' : isSepia ? 'text-[#14532d]' : 'text-emerald-400'
                      : isLight ? 'text-emerald-800' : isSepia ? 'text-[#9e6f21]' : 'text-emerald-500'
                  }
                />

                {/* Optional Interlinear Translation below verse if translations are turned ON in Mushaf */}
                {!hideTranslations && ayah.translation && (
                  <span 
                    className={`block text-xs sm:text-sm font-sans font-normal my-2 p-2 rounded-xl text-left border ${
                      isLight
                        ? 'bg-slate-50/80 border-slate-200 text-slate-700'
                        : isSepia
                        ? 'bg-[#eae0d0]/50 border-[#dfd3c3] text-[#4d3d2e]'
                        : 'bg-stone-900/60 border-stone-800 text-stone-300'
                    }`}
                    dir="ltr"
                  >
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 mr-1.5">
                      ({ayah.numberInSurah})
                    </span>
                    {ayah.translation}
                  </span>
                )}
              </span>
            );
          })}
        </div>

        {/* Selected Ayah Quick Control Drawer (when clicked in Mushaf) */}
        {selectedAyahAction && (
          <div 
            className={`mt-6 p-4 rounded-2xl border shadow-xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-150 ${
              isLight
                ? 'bg-white border-slate-200 text-slate-800 shadow-slate-300/60'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
                : 'bg-stone-900 border-stone-750 text-stone-100 shadow-black'
            }`}
            dir="ltr"
          >
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                {selectedAyahAction.numberInSurah}
              </span>
              <div>
                <h4 className="text-xs font-bold">
                  Surah {currentSurah.englishName} : Ayah {selectedAyahAction.numberInSurah}
                </h4>
                <p className={`text-[11px] truncate max-w-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                  {selectedAyahAction.translation}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onPlayAyah(selectedAyahAction.numberInSurah)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isArabic ? 'تشغيل' : 'Play'}</span>
              </button>

              <button
                onClick={() => onOpenTadabbur(selectedAyahAction)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                  isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700' : isSepia ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]' : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{isArabic ? 'تدبر وتفسير' : 'Tafsir'}</span>
              </button>

              <button
                onClick={() => onBookmarkAyah(selectedAyahAction)}
                className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                  savedBookmarkIds.has(`${currentSurah.number}:${selectedAyahAction.numberInSurah}`)
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    : isLight
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                    : isSepia
                    ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                    : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                }`}
                title="Bookmark Ayah"
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
              </button>

              <button
                onClick={() => handleCopy(selectedAyahAction)}
                className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                  isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600' : isSepia ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]' : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                }`}
                title="Copy Ayah text"
              >
                {copiedAyahNum === selectedAyahAction.numberInSurah ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                onClick={() => setSelectedAyahAction(null)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Quick Tafsir Floating Modal/Popover */}
        {quickTafsirWord && (
          <div 
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in`}
            onClick={() => setQuickTafsirWord(null)}
          >
            <div 
              className={`w-full max-w-md p-4 sm:p-6 rounded-3xl border shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[85dvh] overflow-y-auto ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800 shadow-slate-400/40'
                  : isSepia
                  ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319] shadow-amber-950/30'
                  : 'bg-stone-900 border-stone-750 text-stone-100 shadow-black'
              }`}
              dir={isArabic ? 'rtl' : 'ltr'}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with Close */}
              <div className="flex items-center justify-between pb-3 border-b border-inherit">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">
                      {isArabic ? 'تفسير ومعجم الكلمة السريع' : 'Quick Word Tafsir & Root'}
                    </h3>
                    <p className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                      {isArabic ? `الآية ${quickTafsirWord.ayah.numberInSurah}` : `Ayah ${quickTafsirWord.ayah.numberInSurah} • Word #${quickTafsirWord.word.position}`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setQuickTafsirWord(null)}
                  className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Word Display & Audio */}
              <div className={`p-4 rounded-2xl border text-center relative overflow-hidden ${
                isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
              }`}>
                <div className="text-3xl sm:text-4xl font-quran text-emerald-700 dark:text-emerald-300 my-1" dir="rtl">
                  {quickTafsirWord.word.textUthmani}
                </div>
                {quickTafsirWord.word.transliteration?.text && (
                  <div className="text-xs font-mono italic text-stone-500 dark:text-stone-400 mt-1">
                    {quickTafsirWord.word.transliteration.text}
                  </div>
                )}
                {quickTafsirWord.word.translation?.text && (
                  <div className="text-sm font-bold text-amber-600 dark:text-amber-400 mt-1">
                    "{quickTafsirWord.word.translation.text}"
                  </div>
                )}

                {quickTafsirWord.word.audioUrl && (
                  <div className="mt-3 flex justify-center">
                    <button
                      onClick={(e) => handlePlayWordAudio(quickTafsirWord.word, e)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                        playingWordId === quickTafsirWord.word.id
                          ? 'bg-emerald-600 text-white border-emerald-600 animate-pulse'
                          : isLight
                          ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                          : isSepia
                          ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                          : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{playingWordId === quickTafsirWord.word.id ? (isArabic ? 'جاري النطق...' : 'Pronouncing...') : (isArabic ? 'استمع لنطق الكلمة' : 'Listen to Pronunciation')}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Root & Linguistic Analysis Card */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className={`p-3 rounded-xl border ${
                  isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
                }`}>
                  <span className={`block text-[10px] font-bold uppercase tracking-wider mb-0.5 ${isLight ? 'text-slate-400' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                    {isArabic ? 'الجذر اللغوي:' : 'Arabic Root:'}
                  </span>
                  <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 flex items-baseline gap-1.5">
                    <span>{quickTafsirWord.lexicon.rootArabic}</span>
                    <span className="text-xs font-normal opacity-70">({quickTafsirWord.lexicon.rootTransliteration})</span>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border ${
                  isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
                }`}>
                  <span className={`block text-[10px] font-bold uppercase tracking-wider mb-0.5 ${isLight ? 'text-slate-400' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                    {isArabic ? 'الموقع الإعرابي:' : 'Part of Speech:'}
                  </span>
                  <div className="text-xs font-semibold truncate text-amber-600 dark:text-amber-400">
                    {quickTafsirWord.lexicon.pos}
                  </div>
                </div>
              </div>

              {/* Tafsir Definition */}
              <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                isLight ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950' : isSepia ? 'bg-[#eae0d0]/60 border-[#cfc1b0] text-[#3d2b1f]' : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-200'
              }`}>
                <div className="font-bold flex items-center gap-1 mb-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" />
                  <span>{isArabic ? 'البيان والتفسير الموجز:' : 'Lexical Explanation:'}</span>
                </div>
                <p>
                  {quickTafsirWord.lexicon.briefTafsir}
                </p>
              </div>

              {/* Action Buttons: Root Explorer & Full Morphology */}
              <div className="pt-1">
                <button
                  onClick={() => {
                    const targetAyah = quickTafsirWord.ayah;
                    setQuickTafsirWord(null);
                    onOpenTadabbur(targetAyah);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/20"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isArabic ? 'تدبر وتفسير الآية الشريفة' : 'Tafsir & Verse Reflections'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mushaf Page Footer */}
        <div className="relative z-10 flex items-center justify-between pt-6 mt-8 border-t-2 border-double border-inherit text-xs opacity-70">
          <span>سورة {currentSurah.name}</span>
          <span className="font-mono font-bold">الصفحة {currentSurah.number}</span>
          <span>{currentSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
        </div>
      </div>
    </div>
  );
};
