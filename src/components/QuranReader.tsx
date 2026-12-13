import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Sparkles, 
  Bookmark, 
  Copy, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Info, 
  Volume2, 
  BookOpen, 
  Loader2,
  Languages,
  Radio,
  X,
  Palette,
  HelpCircle,
  Eye,
  EyeOff,
  Brain,
  RotateCcw,
  LayoutGrid,
  List,
  Columns2,
  Share2,
  ArrowUpDown,
  Type,
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  Lightbulb,
  SlidersHorizontal,
  Download
} from 'lucide-react';
import { SurahMeta, AyahData, TranslationEdition, Reciter, AyahWord, InstantTafsirData } from '../types';
import { PRELOADED_SURAHS, TRANSLATION_EDITIONS } from '../data/quranMetadata';
import { QURAN_SCRIPT_PRESETS, getScriptFontClass } from '../data/scriptPresets';
import { useTheme } from '../context/ThemeContext';
import { useStreak } from '../context/StreakContext';
import { useLanguage } from '../context/LanguageContext';
import { useReadingHistory } from '../context/ReadingHistoryContext';
import { renderTajweedArabic } from '../utils/tajweedParser';
import { getQuickWordTafsir } from '../utils/quranRoots';
import { MushafView } from './MushafView';
import { VerseShareModal } from './VerseShareModal';
import { QuickScriptSwitcher } from './QuickScriptSwitcher';
import { DownloadSurahModal } from './DownloadSurahModal';
import { AyahEndMarker } from './AyahEndMarker';
import { ContinueReadingSection } from './ContinueReadingSection';

interface QuranReaderProps {
  currentSurah: SurahMeta;
  onSelectSurah: (surahNumber: number) => void;
  onOpenSurahModal?: () => void;
  onOpenQuickJump?: () => void;
  onOpenDownloadModal?: () => void;
  onJumpToAyah?: (surahNumber: number, ayahNumber: number) => void;
  selectedTranslation: TranslationEdition;
  onSelectTranslation?: (translation: TranslationEdition) => void;
  selectedReciter?: Reciter;
  onSelectReciter?: (reciter: Reciter) => void;
  isComparisonMode?: boolean;
  setIsComparisonMode?: (enabled: boolean) => void;
  secondaryTranslation?: TranslationEdition;
  setSecondaryTranslation?: (t: TranslationEdition) => void;
  arabicFontSize: number;
  setArabicFontSize?: (size: number) => void;
  translationFontSize: number;
  setTranslationFontSize?: (size: number) => void;
  arabicFontFamily: string;
  setArabicFontFamily?: (font: string) => void;
  showTransliteration: boolean;
  showTajweed?: boolean;
  setShowTajweed?: (show: boolean) => void;
  onOpenTajweedGuide?: () => void;
  hifzMode?: boolean;
  setHifzMode?: (enabled: boolean) => void;
  isFocusMode?: boolean;
  onToggleFocusMode?: () => void;
  currentPlayingAyah: number | null;
  isPlayingAudio: boolean;
  audioProgressPercent?: number;
  audioCurrentTime?: number;
  audioDuration?: number;
  onPlayAyah: (ayahNumber: number) => void;
  onSeekToTime?: (timeInSeconds: number) => void;
  onOpenTadabbur: (ayah: AyahData) => void;
  onBookmarkAyah: (ayah: AyahData) => void;
  savedBookmarkIds: Set<string>;
}

export const QuranReader: React.FC<QuranReaderProps> = ({
  currentSurah,
  onSelectSurah,
  onOpenSurahModal,
  onOpenQuickJump,
  onOpenDownloadModal,
  onJumpToAyah,
  selectedTranslation,
  onSelectTranslation,
  selectedReciter,
  onSelectReciter,
  isComparisonMode: isComparisonModeProp,
  setIsComparisonMode: setIsComparisonModeProp,
  secondaryTranslation: secondaryTranslationProp,
  setSecondaryTranslation: setSecondaryTranslationProp,
  arabicFontSize,
  setArabicFontSize,
  translationFontSize,
  setTranslationFontSize,
  arabicFontFamily,
  setArabicFontFamily,
  showTransliteration,
  showTajweed = false,
  setShowTajweed,
  onOpenTajweedGuide,
  hifzMode = false,
  setHifzMode,
  isFocusMode = false,
  onToggleFocusMode,
  currentPlayingAyah,
  isPlayingAudio,
  audioProgressPercent = 0,
  audioCurrentTime = 0,
  audioDuration = 0,
  onPlayAyah,
  onSeekToTime,
  onOpenTadabbur,
  onBookmarkAyah,
  savedBookmarkIds
}) => {
  const { isDark, isLight, isSepia } = useTheme();
  const { recordUniqueAyah, recordReadingTime } = useStreak();
  const { isArabic, t } = useLanguage();
  const { recentVerses, recordRecentVerse, recordSurahVerseStudied } = useReadingHistory();
  const [showContinuePanel, setShowContinuePanel] = useState(false);

  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedAyahNum, setCopiedAyahNum] = useState<number | null>(null);
  const [showSurahOverview, setShowSurahOverview] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'mushaf'>(() => {
    return (localStorage.getItem('ai_quran_view_mode') as 'list' | 'mushaf') || 'list';
  });
  const [showWordBreakdown, setShowWordBreakdown] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_wbw_mode') === 'true';
  });
  const [isScriptSwitcherOpen, setIsScriptSwitcherOpen] = useState(false);
  const [isFontToolbarOpen, setIsFontToolbarOpen] = useState(false);
  const [isDownloadSurahModalOpen, setIsDownloadSurahModalOpen] = useState(false);
  const [showMobileReaderTools, setShowMobileReaderTools] = useState(false);
  const [isFocusFadeEnabled, setIsFocusFadeEnabled] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_focus_fade') !== 'false';
  });
  const [selectedFocusAyah, setSelectedFocusAyah] = useState<number | null>(null);
  
  // Instant AI Tafsir state per ayah
  const [instantTafsirState, setInstantTafsirState] = useState<Record<number, {
    loading: boolean;
    data?: InstantTafsirData;
    error?: string;
    isExpanded: boolean;
  }>>({});

  // Split-Screen comparison state
  const [internalIsSplitMode, setInternalIsSplitMode] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_split_mode') === 'true';
  });
  const isSplitMode = isComparisonModeProp !== undefined ? isComparisonModeProp : internalIsSplitMode;

  const [splitCompareType, setSplitCompareType] = useState<'secondary-translation' | 'transliteration'>(() => {
    return (localStorage.getItem('ai_quran_split_compare_type') as any) || 'secondary-translation';
  });

  const [internalSecondaryTranslation, setInternalSecondaryTranslation] = useState<TranslationEdition>(() => {
    const savedId = localStorage.getItem('ai_quran_secondary_translation');
    if (savedId) {
      const found = TRANSLATION_EDITIONS.find(t => t.id === savedId);
      if (found) return found;
    }
    return selectedTranslation.id === 'en.sahih' 
      ? TRANSLATION_EDITIONS.find(t => t.id === 'en.khattab') || TRANSLATION_EDITIONS[1]
      : TRANSLATION_EDITIONS.find(t => t.id === 'en.sahih') || TRANSLATION_EDITIONS[0];
  });
  const secondaryTranslation = secondaryTranslationProp !== undefined ? secondaryTranslationProp : internalSecondaryTranslation;

  const [secondaryTranslationsMap, setSecondaryTranslationsMap] = useState<Record<number, string>>({});
  const [loadingSecondary, setLoadingSecondary] = useState<boolean>(false);

  // Auto-scroll toggle state
  const [autoScrollEnabled, setAutoScrollEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('ai_quran_autoscroll');
    return saved !== 'false'; // default to true
  });

  // Share Ayah card state
  const [shareAyahData, setShareAyahData] = useState<AyahData | null>(null);

  const [revealedAyahs, setRevealedAyahs] = useState<Set<number>>(new Set());
  const [activeWordPopover, setActiveWordPopover] = useState<{
    ayah: AyahData;
    word: AyahWord;
  } | null>(null);
  const [playingWordId, setPlayingWordId] = useState<number | null>(null);
  const activeAyahRef = useRef<HTMLDivElement | null>(null);

  const handleToggleViewMode = (mode: 'list' | 'mushaf') => {
    setViewMode(mode);
    localStorage.setItem('ai_quran_view_mode', mode);
  };

  const handleToggleSplitMode = () => {
    const next = !isSplitMode;
    if (setIsComparisonModeProp) {
      setIsComparisonModeProp(next);
    } else {
      setInternalIsSplitMode(next);
    }
    localStorage.setItem('ai_quran_split_mode', String(next));
  };

  const handleSetSecondaryTranslation = (trans: TranslationEdition) => {
    if (setSecondaryTranslationProp) {
      setSecondaryTranslationProp(trans);
    } else {
      setInternalSecondaryTranslation(trans);
    }
    localStorage.setItem('ai_quran_secondary_translation', trans.id);
  };

  const handleToggleAutoScroll = () => {
    const next = !autoScrollEnabled;
    setAutoScrollEnabled(next);
    localStorage.setItem('ai_quran_autoscroll', String(next));
    if (next && isPlayingAudio && currentPlayingAyah) {
      if (activeAyahRef.current) {
        activeAyahRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      } else {
        const el = document.getElementById(`ayah-${currentPlayingAyah}`) || document.getElementById(`mushaf-ayah-${currentPlayingAyah}`);
        if (el) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }
      }
    }
  };

  // Reset revealed verses when switching surah
  useEffect(() => {
    setRevealedAyahs(new Set());
  }, [currentSurah.number]);

  // Fetch secondary translation text when split mode is active
  useEffect(() => {
    if (!isSplitMode || splitCompareType !== 'secondary-translation') return;

    let isMounted = true;
    const fetchSecondary = async () => {
      setLoadingSecondary(true);
      try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${currentSurah.number}/${secondaryTranslation.id}`);
        if (!res.ok) throw new Error('Failed to load secondary translation');
        const data = await res.json();
        if (isMounted && data.data && data.data.ayahs) {
          const map: Record<number, string> = {};
          data.data.ayahs.forEach((a: any) => {
            map[a.numberInSurah] = a.text;
          });
          setSecondaryTranslationsMap(map);
        }
      } catch (err) {
        console.error('Secondary translation load error:', err);
      } finally {
        if (isMounted) setLoadingSecondary(false);
      }
    };

    fetchSecondary();
    return () => { isMounted = false; };
  }, [isSplitMode, splitCompareType, currentSurah.number, secondaryTranslation.id]);

  const handleToggleRevealAyah = (ayahNum: number) => {
    setRevealedAyahs(prev => {
      const next = new Set(prev);
      if (next.has(ayahNum)) {
        next.delete(ayahNum);
      } else {
        next.add(ayahNum);
      }
      return next;
    });
  };

  const handleRevealAll = () => {
    const allNums = new Set<number>(ayahs.map(a => a.numberInSurah));
    setRevealedAyahs(allNums);
  };

  const handleHideAll = () => {
    setRevealedAyahs(new Set());
  };

  // Toggle Word Breakdown mode
  const toggleWordBreakdown = () => {
    const next = !showWordBreakdown;
    setShowWordBreakdown(next);
    localStorage.setItem('ai_quran_wbw_mode', String(next));
  };

  // Play isolated pronunciation audio for a single word
  const handlePlayWordAudio = (word: AyahWord, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!word.audioUrl) return;
    try {
      setPlayingWordId(word.id);
      const audio = new Audio(`https://audio.qurancdn.com/${word.audioUrl}`);
      audio.onended = () => setPlayingWordId(null);
      audio.onerror = () => setPlayingWordId(null);
      audio.play().catch(() => setPlayingWordId(null));
    } catch (err) {
      console.warn('Word audio playback failed:', err);
      setPlayingWordId(null);
    }
  };

  // Jump to specific word timestamp in the verse recitation
  const handleSeekToWord = (word: AyahWord, ayahNumber: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (currentPlayingAyah !== ayahNumber) {
      onPlayAyah(ayahNumber);
    }
    if (word.startTimeMs != null && onSeekToTime) {
      onSeekToTime(word.startTimeMs / 1000);
    }
  };

  // Fetch Surah verses from API with fallback to pre-loaded data
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setActiveWordPopover(null);

    async function loadSurah() {
      const reciterId = selectedReciter?.quranComId || 7;
      try {
        const res = await fetch(`/api/quran/surah/${currentSurah.number}?edition=${selectedTranslation.id}&reciterId=${reciterId}`);
        if (!res.ok) {
          throw new Error('API temporary unavailable');
        }
        const data = await res.json();
        if (isMounted && data?.data?.ayahs) {
          setAyahs(data.data.ayahs);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn(`Falling back for Surah ${currentSurah.number}:`, err);
        // Fallback to pre-loaded or generated verses
        if (PRELOADED_SURAHS[currentSurah.number]) {
          const preloaded = PRELOADED_SURAHS[currentSurah.number].ayahs.map((a, idx) => ({
            number: idx + 1,
            numberInSurah: a.numberInSurah,
            text: a.text,
            translation: a.translation,
            transliteration: a.transliteration,
            juz: a.juz
          }));
          if (isMounted) {
            setAyahs(preloaded);
            setLoading(false);
            return;
          }
        }
      }

      // If neither API nor hardcoded preload exists, fetch direct from public fallback
      try {
        const directRes = await fetch(`https://api.alquran.cloud/v1/surah/${currentSurah.number}/editions/quran-uthmani,${selectedTranslation.id}`);
        if (directRes.ok) {
          const dData = await directRes.json();
          const arabicData = dData.data[0];
          const transData = dData.data[1];
          const combinedAyahs = arabicData.ayahs.map((ay: any, index: number) => ({
            number: ay.number,
            numberInSurah: ay.numberInSurah,
            text: ay.text,
            translation: transData?.ayahs?.[index]?.text || '',
            juz: ay.juz
          }));
          if (isMounted) {
            setAyahs(combinedAyahs);
            setLoading(false);
            return;
          }
        }
      } catch (fErr: any) {
        if (isMounted) {
          setError('Could not load Surah. Please check your connection.');
          setLoading(false);
        }
      }
    }

    loadSurah();

    return () => {
      isMounted = false;
    };
  }, [currentSurah.number, selectedTranslation.id, selectedReciter?.id, selectedReciter?.quranComId]);

  // Auto-scroll to active playing ayah when audio is active and auto-scroll is enabled
  useEffect(() => {
    if (autoScrollEnabled && isPlayingAudio && currentPlayingAyah) {
      if (activeAyahRef.current) {
        activeAyahRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      } else {
        const el = document.getElementById(`ayah-${currentPlayingAyah}`) || document.getElementById(`mushaf-ayah-${currentPlayingAyah}`);
        if (el) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }
      }
    }
  }, [currentPlayingAyah, isPlayingAudio, autoScrollEnabled]);

  // Track daily reading streak, studied verses, and recent reading history
  useEffect(() => {
    if (currentPlayingAyah) {
      recordUniqueAyah(currentSurah.number, currentPlayingAyah);
      recordSurahVerseStudied(currentSurah.number, currentPlayingAyah);

      const targetAyah = ayahs.find((a) => a.numberInSurah === currentPlayingAyah);
      if (targetAyah) {
        recordRecentVerse({
          surahNumber: currentSurah.number,
          surahName: currentSurah.englishName,
          surahArabicName: currentSurah.name,
          surahTranslationName: currentSurah.englishNameTranslation,
          ayahNumber: targetAyah.numberInSurah,
          totalAyahsInSurah: currentSurah.numberOfAyahs,
          arabicText: targetAyah.text,
          translation: targetAyah.translation || '',
          juz: targetAyah.juz
        });
      }
    }
  }, [currentPlayingAyah, currentSurah, ayahs, recordUniqueAyah, recordRecentVerse, recordSurahVerseStudied]);

  // Track active reading time in seconds towards daily reading goal
  useEffect(() => {
    const interval = setInterval(() => {
      // If document is visible, increment reading time
      if (!document.hidden) {
        recordReadingTime(10);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [recordReadingTime]);


  // Formatted copy of verse Arabic and translation with attribution
  const handleCopy = (ayah: AyahData) => {
    const arabic = ayah.text;
    const trans = ayah.translation || '';
    const surahRef = `${currentSurah.englishName} (${currentSurah.name}) [${currentSurah.number}:${ayah.numberInSurah}]`;
    const fullText = `${arabic}\n\n"${trans}"\n\n— Surah ${surahRef} • ${selectedTranslation.name}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = fullText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedAyahNum(ayah.numberInSurah);
      setTimeout(() => setCopiedAyahNum(null), 2500);
    } catch (err) {
      console.warn('Copy failed:', err);
    }
  };

  // Native Web Share feature with graceful fallback
  const handleNativeShare = async (ayah: AyahData) => {
    const arabic = ayah.text;
    const trans = ayah.translation || '';
    const shareTitle = `Surah ${currentSurah.englishName} (${currentSurah.number}:${ayah.numberInSurah})`;
    const shareMessage = `📖 Surah ${currentSurah.englishName} (${currentSurah.name}) [${currentSurah.number}:${ayah.numberInSurah}]\n\n${arabic}\n\n"${trans}"\n\n— Translation: ${selectedTranslation.name}\n${window.location.origin}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareMessage,
          url: window.location.href
        });
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
      }
    }
    // Fallback: Open stylized image share card modal
    setShareAyahData(ayah);
  };

  // Instant AI Tafsir toggle and fetch handler
  const handleToggleInstantTafsir = async (ayah: AyahData) => {
    const current = instantTafsirState[ayah.numberInSurah];
    if (current?.isExpanded) {
      // Collapse
      setInstantTafsirState(prev => ({
        ...prev,
        [ayah.numberInSurah]: { ...prev[ayah.numberInSurah], isExpanded: false }
      }));
      return;
    }

    if (current?.data) {
      // Re-expand already fetched data
      setInstantTafsirState(prev => ({
        ...prev,
        [ayah.numberInSurah]: { ...prev[ayah.numberInSurah], isExpanded: true }
      }));
      return;
    }

    // Fetch instant Tafsir from API
    setInstantTafsirState(prev => ({
      ...prev,
      [ayah.numberInSurah]: { loading: true, isExpanded: true }
    }));

    try {
      const res = await fetch('/api/ai/instant-tafsir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          surahNumber: currentSurah.number,
          surahName: isArabic ? currentSurah.name : currentSurah.englishName,
          ayahNumber: ayah.numberInSurah,
          arabicText: ayah.text,
          translation: ayah.translation || '',
          language: isArabic ? 'ar' : 'en'
        })
      });

      if (!res.ok) {
        throw new Error('Could not generate instant Tafsir');
      }

      const data: InstantTafsirData = await res.json();
      setInstantTafsirState(prev => ({
        ...prev,
        [ayah.numberInSurah]: { loading: false, isExpanded: true, data }
      }));
    } catch (err: any) {
      console.error('Instant Tafsir load error:', err);
      setInstantTafsirState(prev => ({
        ...prev,
        [ayah.numberInSurah]: {
          loading: false,
          isExpanded: true,
          error: err.message || (isArabic ? 'تعذر تحميل التفسير الفوري' : 'Failed to load instant Tafsir')
        }
      }));
    }
  };

  // Quick Font Adjustments
  const handleAdjustArabicFontSize = (delta: number) => {
    if (!setArabicFontSize) return;
    const newSize = Math.max(1.2, Math.min(3.2, Math.round((arabicFontSize + delta) * 100) / 100));
    setArabicFontSize(newSize);
    localStorage.setItem('ai_quran_arabic_font_size', String(newSize));
  };

  const handleAdjustTranslationFontSize = (delta: number) => {
    if (!setTranslationFontSize) return;
    const newSize = Math.max(0.75, Math.min(1.6, Math.round((translationFontSize + delta) * 100) / 100));
    setTranslationFontSize(newSize);
    localStorage.setItem('ai_quran_translation_font_size', String(newSize));
  };

  const handleResetFontSizes = () => {
    if (setArabicFontSize) {
      setArabicFontSize(1.85);
      localStorage.setItem('ai_quran_arabic_font_size', '1.85');
    }
    if (setTranslationFontSize) {
      setTranslationFontSize(0.95);
      localStorage.setItem('ai_quran_translation_font_size', '0.95');
    }
  };

  const getFontFamilyClass = () => {
    return getScriptFontClass(arabicFontFamily);
  };

  const currentScriptPreset = QURAN_SCRIPT_PRESETS.find(p => p.id === arabicFontFamily) || 
    (arabicFontFamily === 'amiri' ? QURAN_SCRIPT_PRESETS[0] : (arabicFontFamily === 'scheherazade' ? QURAN_SCRIPT_PRESETS[3] : QURAN_SCRIPT_PRESETS[0]));

  const activeVerseNum = currentPlayingAyah || 1;
  const remainingAyahsCount = Math.max(0, currentSurah.numberOfAyahs - activeVerseNum);
  const currentJuz = ayahs[0]?.juz || 1;
  const currentHizb = Math.ceil(currentJuz * 2 - 1);

  const openDownload = () => {
    if (onOpenDownloadModal) {
      onOpenDownloadModal();
    } else {
      setIsDownloadSurahModalOpen(true);
    }
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] gap-6 xl:gap-8 items-start">
      
      {/* Primary Column: Ornate Digital Mushaf Sheet */}
      <section
        aria-label={isArabic ? 'صفحة المصحف الشريف' : 'Digital Mushaf Sheet'}
        className={`relative rounded-[28px] p-4 sm:p-8 xl:p-11 transition-colors ${
          isLight
            ? 'bg-white border-[3px] border-double border-emerald-200 text-slate-900 shadow-lg'
            : isSepia
            ? 'bg-[#fbf7ee] border-[3px] border-double border-[#cfb895] text-[#2b1f17] shadow-[0_12px_36px_rgba(99,79,67,0.08)]'
            : 'bg-stone-900 border-[3px] border-double border-emerald-800/60 text-stone-100 shadow-2xl'
        }`}
      >
        {/* Subtle inner decorative border line */}
        <div
          aria-hidden="true"
          className={`hidden sm:block absolute inset-2.5 rounded-[20px] border pointer-events-none opacity-60 ${
            isLight ? 'border-emerald-200/70' : isSepia ? 'border-[#cfb895]' : 'border-emerald-700/30'
          }`}
        />

        <div className="relative z-10 space-y-5">
          {/* Ornate Surah Banner Header */}
          <div
            className={`rounded-[18px] border-2 px-4 sm:px-7 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors ${
              isLight
                ? 'border-emerald-600/40 bg-gradient-to-b from-emerald-50/70 to-white'
                : isSepia
                ? 'border-[#9e6f21] bg-[radial-gradient(circle,_#fcf6eb_0%,_#f6ecd8_100%)]'
                : 'border-amber-500/40 bg-gradient-to-b from-emerald-950/60 to-stone-950/80'
            }`}
          >
            {/* Start: Prev Surah + Juz / Hizb */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => onSelectSurah(Math.max(1, currentSurah.number - 1))}
                disabled={currentSurah.number <= 1}
                title={isArabic ? 'السورة السابقة' : 'Previous Surah'}
                aria-label={isArabic ? 'السورة السابقة' : 'Previous Surah'}
                className={`flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    : isSepia
                    ? 'bg-[#fbf7ee] hover:bg-[#f1e5d2] border-[#cfb895] text-[#634f43]'
                    : 'bg-stone-800/80 hover:bg-stone-750 border-stone-700 text-stone-200'
                }`}
              >
                <ChevronLeft className={`w-3.5 h-3.5 ${isArabic ? 'rotate-180' : ''}`} />
                <span className="hidden xl:inline">{isArabic ? 'السابقة' : 'Prev'}</span>
              </button>

              <span className={`text-xs font-semibold tabular-nums ${
                isLight ? 'text-emerald-800' : isSepia ? 'text-[#9e6f21]' : 'text-amber-300'
              }`}>
                {isArabic ? `الجزء ${currentJuz} • الحزب ${currentHizb}` : `Juz ${currentJuz} • Hizb ${currentHizb}`}
              </span>
            </div>

            {/* Center: Grand Surah Calligraphy Title (Clickable to switch Surah) */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => onOpenSurahModal && onOpenSurahModal()}
                className={`group inline-flex flex-col items-center focus:outline-none ${onOpenSurahModal ? 'cursor-pointer' : 'cursor-default'}`}
                title={onOpenSurahModal ? t.selectSurah : undefined}
              >
                <h1 className={`font-arabic text-3xl sm:text-[2.4rem] font-bold leading-tight transition-opacity group-hover:opacity-85 ${
                  isLight ? 'text-emerald-900' : isSepia ? 'text-[#14532d]' : 'text-amber-300'
                }`}>
                  سُورَةُ {currentSurah.name}
                </h1>
                <span className={`text-xs mt-0.5 ${
                  isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
                }`}>
                  {isArabic ? currentSurah.englishName : `Surah ${currentSurah.englishName} — "${currentSurah.englishNameTranslation}"`}
                </span>
              </button>
            </div>

            {/* End: Revelation Type & Verse Count + Next Surah */}
            <div className="flex items-center gap-2.5 shrink-0">
              <span className={`text-xs font-semibold tabular-nums ${
                isLight ? 'text-emerald-800' : isSepia ? 'text-[#9e6f21]' : 'text-amber-300'
              }`}>
                {isArabic
                  ? `${currentSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • ${currentSurah.numberOfAyahs} آيات`
                  : `${currentSurah.revelationType} • ${currentSurah.numberOfAyahs} Ayahs`}
              </span>

              <button
                onClick={() => onSelectSurah(Math.min(114, currentSurah.number + 1))}
                disabled={currentSurah.number >= 114}
                title={isArabic ? 'السورة التالية' : 'Next Surah'}
                aria-label={isArabic ? 'السورة التالية' : 'Next Surah'}
                className={`flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    : isSepia
                    ? 'bg-[#fbf7ee] hover:bg-[#f1e5d2] border-[#cfb895] text-[#634f43]'
                    : 'bg-stone-800/80 hover:bg-stone-750 border-stone-700 text-stone-200'
                }`}
              >
                <span className="hidden xl:inline">{isArabic ? 'التالية' : 'Next'}</span>
                <ChevronRight className={`w-3.5 h-3.5 ${isArabic ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Quick Controls Bar (Visible below lg where sidebar stacks below) */}
          <div className="lg:hidden flex flex-wrap items-center justify-center gap-2">
            <div className={`p-1 rounded-xl border flex items-center gap-1 ${
              isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#f1e5d2] border-[#dfd0bc]' : 'bg-stone-950 border-stone-800'
            }`}>
              <button
                onClick={() => handleToggleViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? isDark ? 'bg-emerald-600 text-white' : 'bg-[#14532d] text-white'
                    : isSepia ? 'text-[#634f43]' : 'text-slate-600 dark:text-stone-300'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{isArabic ? 'آية بآية' : 'List'}</span>
              </button>
              <button
                onClick={() => handleToggleViewMode('mushaf')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === 'mushaf'
                    ? isDark ? 'bg-emerald-600 text-white' : 'bg-[#14532d] text-white'
                    : isSepia ? 'text-[#634f43]' : 'text-slate-600 dark:text-stone-300'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{isArabic ? 'مصحف متصل' : 'Mushaf'}</span>
              </button>
            </div>

            <button
              onClick={() => onPlayAyah(1)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer ${
                isDark ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-[#14532d] hover:bg-[#15803d]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isArabic ? 'تشغيل السورة' : 'Play'}</span>
            </button>

            <button
              onClick={() => setShowMobileReaderTools(prev => !prev)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                showMobileReaderTools
                  ? isDark ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-[#14532d] text-white border-[#14532d]'
                  : isSepia ? 'bg-white border-[#cfb895] text-[#2b1f17]' : 'bg-white dark:bg-stone-800 border-slate-300 dark:border-stone-700'
              }`}
              aria-expanded={showMobileReaderTools}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isArabic ? 'خيارات المصحف' : 'Options'}</span>
            </button>
          </div>

          {showMobileReaderTools && (
            <div className={`lg:hidden grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-2xl border ${
              isSepia ? 'bg-[#f4ebd9]/60 border-[#cfb895]' : 'bg-slate-50 dark:bg-stone-950/60 border-slate-200 dark:border-stone-800'
            }`}>
              <button
                onClick={toggleWordBreakdown}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  showWordBreakdown
                    ? isSepia ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold' : 'bg-emerald-600 text-white border-emerald-600'
                    : isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43]' : 'bg-white dark:bg-stone-900 border-slate-200 dark:border-stone-700'
                }`}
              >
                {isArabic ? 'كلمة بكلمة' : 'Word by Word'}
              </button>
              <button
                onClick={() => setShowTajweed && setShowTajweed(!showTajweed)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  showTajweed
                    ? isSepia ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold' : 'bg-emerald-600 text-white border-emerald-600'
                    : isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43]' : 'bg-white dark:bg-stone-900 border-slate-200 dark:border-stone-700'
                }`}
              >
                {isArabic ? 'تلوين التجويد' : 'Tajweed'}
              </button>
              {setHifzMode && (
                <button
                  onClick={() => setHifzMode(!hifzMode)}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                    hifzMode
                      ? isSepia ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold' : 'bg-amber-600 text-white border-amber-600'
                      : isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43]' : 'bg-white dark:bg-stone-900 border-slate-200 dark:border-stone-700'
                  }`}
                >
                  {isArabic ? 'وضع الحفظ' : 'Hifz Mode'}
                </button>
              )}
              <button
                onClick={() => setIsScriptSwitcherOpen(true)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43]' : 'bg-white dark:bg-stone-900 border-slate-200 dark:border-stone-700'
                }`}
              >
                {isArabic ? `الخط: ${currentScriptPreset.badge}` : `Script: ${currentScriptPreset.badge}`}
              </button>
              <button
                onClick={() => setIsFontToolbarOpen(prev => !prev)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43]' : 'bg-white dark:bg-stone-900 border-slate-200 dark:border-stone-700'
                }`}
              >
                {isArabic ? 'حجم الخط' : 'Font Size'}
              </button>
              <button
                onClick={openDownload}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  isSepia ? 'border-[#14532d] bg-[#14532d] text-white' : 'bg-emerald-600 text-white border-emerald-600'
                }`}
              >
                {isArabic ? 'تحميل السورة' : 'Offline Save'}
              </button>
            </div>
          )}

          {/* Split-Screen Settings Configuration Bar */}
          {isSplitMode && (
            <div className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 animate-fade-in ${
              isLight
                ? 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
                : isSepia
                ? 'bg-[#f4ebd9] border-[#cfb895] text-[#2b1f17]'
                : 'bg-indigo-950/30 border-indigo-800/60 text-indigo-200'
            }`}>
              <div className="flex items-center gap-2 text-xs font-bold">
                <Columns2 className={`w-4 h-4 ${isSepia ? 'text-[#14532d]' : 'text-indigo-600 dark:text-indigo-400'}`} />
                <span>{isArabic ? 'إعدادات المقارنة المزدوجة:' : 'Split Comparison Mode:'}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  onClick={() => {
                    setSplitCompareType('secondary-translation');
                    localStorage.setItem('ai_quran_split_compare_type', 'secondary-translation');
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    splitCompareType === 'secondary-translation'
                      ? isSepia ? 'bg-[#14532d] text-white font-bold' : 'bg-indigo-600 text-white font-bold'
                      : isLight ? 'bg-white text-slate-700' : isSepia ? 'bg-white text-[#634f43]' : 'bg-stone-800 text-stone-300'
                  }`}
                >
                  {isArabic ? 'ترجمتان جنباً إلى جنب' : 'Two Translations Side-by-Side'}
                </button>

                <button
                  onClick={() => {
                    setSplitCompareType('transliteration');
                    localStorage.setItem('ai_quran_split_compare_type', 'transliteration');
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                    splitCompareType === 'transliteration'
                      ? isSepia ? 'bg-[#14532d] text-white font-bold' : 'bg-indigo-600 text-white font-bold'
                      : isLight ? 'bg-white text-slate-700' : isSepia ? 'bg-white text-[#634f43]' : 'bg-stone-800 text-stone-300'
                  }`}
                >
                  {isArabic ? 'ترجمة مع النطق الصوتي' : 'Translation + Transliteration'}
                </button>

                {splitCompareType === 'secondary-translation' && (
                  <div className="flex items-center gap-1.5 ms-2">
                    <span className="text-[11px] opacity-75">{isArabic ? 'الترجمة المقارنة:' : 'Compare with:'}</span>
                    <select
                      value={secondaryTranslation.id}
                      onChange={(e) => {
                        const found = TRANSLATION_EDITIONS.find(ed => ed.id === e.target.value);
                        if (found) {
                          handleSetSecondaryTranslation(found);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer outline-none ${
                        isLight
                          ? 'bg-white border-indigo-200 text-indigo-900'
                          : isSepia
                          ? 'bg-white border-[#cfb895] text-[#2b1f17]'
                          : 'bg-stone-900 border-indigo-700 text-indigo-100'
                      }`}
                    >
                      {TRANSLATION_EDITIONS.map(ed => (
                        <option key={ed.id} value={ed.id}>
                          {ed.name} ({ed.language})
                        </option>
                      ))}
                    </select>
                    {loadingSecondary && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#14532d]" />}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Expandable Continue Reading Drawer (triggered from Sidebar Reflections box) */}
          {showContinuePanel && recentVerses.length > 0 && onJumpToAyah && (
            <div className="animate-fade-in">
              <ContinueReadingSection
                onJumpToAyah={(s, a) => {
                  setShowContinuePanel(false);
                  onJumpToAyah(s, a);
                }}
                onPlayAyah={(s, a) => {
                  setShowContinuePanel(false);
                  if (s !== currentSurah.number) {
                    onSelectSurah(s);
                  }
                  onPlayAyah(a);
                }}
                currentSurahNumber={currentSurah.number}
                currentAyahNumber={currentPlayingAyah || undefined}
              />
            </div>
          )}

          {/* Expandable Overview & Themes */}
          {showSurahOverview && (
            <div className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed space-y-2 animate-fade-in ${
              isLight
                ? 'bg-slate-50 border-slate-200 text-slate-700'
                : isSepia
                ? 'bg-[#fdfbf7] border-[#dfd0bc] text-[#634f43]'
                : 'bg-stone-950/90 border-stone-800 text-stone-300'
            }`} dir={isArabic ? 'rtl' : 'ltr'}>
              <h4 className={`font-bold uppercase tracking-wider text-xs flex items-center gap-1.5 ${
                isSepia ? 'text-[#14532d]' : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                <BookOpen className="w-3.5 h-3.5" /> {isArabic ? 'مقاصد وهدايات السورة' : 'Essence & Core Message'}
              </h4>
              <p>
                {isArabic
                  ? `سورة ${currentSurah.name} — سورة ${currentSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} عدد آياتها ${currentSurah.numberOfAyahs} آية، ترتيبها في المصحف الشريف رقم ${currentSurah.number}.`
                  : currentSurah.description || 'A sublime chapter of the Holy Quran addressing divine guidance, moral integrity, and the elevation of the human soul.'}
              </p>
              <div className={`pt-2 flex items-center gap-4 text-xs border-t ${
                isLight ? 'border-slate-200 text-slate-500' : isSepia ? 'border-[#dfd0bc] text-[#634f43]' : 'border-stone-800 text-stone-400'
              }`}>
                <span>{isArabic ? `ترتيب النزول: #${currentSurah.revelationOrder || 'N/A'}` : `Revelation Order: #${currentSurah.revelationOrder || 'N/A'}`}</span>
                <span>•</span>
                <span>{isArabic ? `التفسير / الترجمة: ${selectedTranslation.name.replace(/\s*\([^)]*\)\s*/g, '').trim()}` : `Translation: ${selectedTranslation.name}`}</span>
              </div>
            </div>
          )}

          {/* Bismillah Header (Except Surah 9 At-Tawbah) */}
          {currentSurah.number !== 9 && (
            <div className="text-center py-2 sm:py-3">
              <p className={`font-quran text-2xl sm:text-[2.1rem] leading-relaxed ${
                isLight ? 'text-emerald-800' : isSepia ? 'text-[#9e6f21]' : 'text-amber-300'
              }`} dir="rtl">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            </div>
          )}

      {/* Verses Container */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <p className={`text-sm font-semibold ${isLight ? 'text-slate-800' : isSepia ? 'text-[#2d2319]' : 'text-stone-300'}`}>
            {isArabic ? 'فتح الآيات الشريفة...' : 'Opening the Noble Verses...'}
          </p>
          <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-500'}`}>
            {isArabic ? 'تحميل النص العثماني والترجمة والتفسير' : 'Loading authentic Arabic Uthmani text and translation'}
          </p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-center text-red-600 dark:text-red-300">
          <p className="font-semibold mb-1">{isArabic ? 'تعذر تحميل الآيات' : 'Failed to load verses'}</p>
          <p className="text-xs">{error}</p>
        </div>
      ) : viewMode === 'mushaf' ? (
        /* Mushaf Page-like Grid Reading View */
        <MushafView
          currentSurah={currentSurah}
          ayahs={ayahs}
          selectedTranslation={selectedTranslation}
          selectedReciter={selectedReciter}
          arabicFontSize={arabicFontSize}
          setArabicFontSize={setArabicFontSize}
          arabicFontFamily={arabicFontFamily}
          showTransliteration={showTransliteration}
          showTajweed={showTajweed}
          setShowTajweed={setShowTajweed}
          currentPlayingAyah={currentPlayingAyah}
          isPlayingAudio={isPlayingAudio}
          onPlayAyah={onPlayAyah}
          onOpenTadabbur={onOpenTadabbur}
          onBookmarkAyah={onBookmarkAyah}
          savedBookmarkIds={savedBookmarkIds}
          onSwitchToListMode={() => handleToggleViewMode('list')}
          autoScrollEnabled={autoScrollEnabled}
          onOpenDownloadModal={() => setIsDownloadSurahModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {/* Hifz Mode Active Banner */}
          {hifzMode && (
            <div className="space-y-3 mb-4">
              <div className={`p-4 rounded-2xl border transition-all ${
                isLight
                  ? 'bg-amber-50/90 border-amber-300 text-amber-950 shadow-sm'
                  : isSepia
                  ? 'bg-[#eedfc9] border-[#cfc1b0] text-[#3d2b1f] shadow-sm'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-200 shadow-md'
              }`}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
                      <Brain className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-xs sm:text-sm flex items-center gap-2">
                        <span>{t.hifzTestingBadge}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-200">
                          {revealedAyahs.size} / {ayahs.length} {t.hifzTestedCount}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-80 mt-0.5">
                        {isArabic
                          ? 'الآيات مخفية لاختبار استذكارك. اضغط على أي آية لإظهارها والتحقق من حفظك.'
                          : 'Verses are hidden for active recall. Tap any verse to reveal and verify your memory.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleRevealAll}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                        isLight
                          ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                          : isSepia
                          ? 'bg-[#f4ece1] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                          : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-200'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.hifzRevealAll}</span>
                    </button>

                    <button
                      onClick={handleHideAll}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.hifzHideAll}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {ayahs.map((ayah) => {
            const isPlayingThis = currentPlayingAyah === ayah.numberInSurah && isPlayingAudio;
            const isSelectedFocus = selectedFocusAyah === ayah.numberInSurah;
            const isFocusedOrPlaying = isPlayingThis || isSelectedFocus;
            const hasFocusTarget = isPlayingAudio ? (currentPlayingAyah !== null) : (selectedFocusAyah !== null);
            const isDimmedByFocusFade = isFocusFadeEnabled && hasFocusTarget && !isFocusedOrPlaying;

            const bookmarkKey = `${currentSurah.number}:${ayah.numberInSurah}`;
            const isBookmarked = savedBookmarkIds.has(bookmarkKey);
            const currentMs = audioCurrentTime * 1000;
            const isRevealed = !hifzMode || revealedAyahs.has(ayah.numberInSurah) || isPlayingThis;

            return (
              <div
                key={ayah.numberInSurah}
                id={`ayah-${ayah.numberInSurah}`}
                ref={currentPlayingAyah === ayah.numberInSurah ? activeAyahRef : null}
                onClick={() => {
                  if (!hifzMode) {
                    setSelectedFocusAyah(selectedFocusAyah === ayah.numberInSurah ? null : ayah.numberInSurah);
                  }
                }}
                className={`p-4 sm:p-6 rounded-2xl border transition-all duration-300 relative group overflow-hidden ${
                  isFocusedOrPlaying
                    ? isLight
                      ? 'bg-emerald-50/95 border-emerald-600 shadow-lg z-10'
                      : isSepia
                      ? 'bg-white border-[#14532d] shadow-[0_4px_20px_rgba(20,83,45,0.1)] z-10'
                      : 'bg-emerald-950/60 border-emerald-500 ring-1 ring-emerald-500 shadow-2xl z-10'
                    : isDimmedByFocusFade
                    ? isLight
                      ? 'opacity-45 hover:opacity-100 bg-white border-slate-200'
                      : isSepia
                      ? 'opacity-45 hover:opacity-100 bg-[#fdfbf7] border-[#dfd0bc]'
                      : 'opacity-45 hover:opacity-100 bg-stone-900/80 border-stone-800'
                    : isLight
                    ? 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 shadow-xs'
                    : isSepia
                    ? 'bg-[#fdfbf7] hover:bg-white border-[#dfd0bc] hover:border-[#cfb895]'
                    : 'bg-stone-900/90 hover:bg-stone-850 border-stone-800 hover:border-stone-700/80'
                }`}
              >
                {/* Smooth Animated Background Highlight Fill as Audio Progresses */}
                {isPlayingThis && (
                  <div 
                    className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl z-0"
                    aria-hidden="true"
                  >
                    {/* Dynamic RTL Highlight Sweep matching Quranic recitation flow */}
                    <div 
                      className={`absolute inset-y-0 right-0 transition-[width] duration-150 ease-linear ${
                        isLight
                          ? 'bg-gradient-to-l from-emerald-200/55 via-emerald-100/40 to-transparent'
                          : isSepia
                          ? 'bg-gradient-to-l from-amber-300/40 via-[#e2cfb4]/45 to-transparent'
                          : 'bg-gradient-to-l from-emerald-500/25 via-emerald-600/15 to-transparent'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, audioProgressPercent))}%` }}
                    >
                      {/* Radiant Luminous Leading Edge Indicator */}
                      <div className={`absolute top-0 bottom-0 left-0 w-1 ${
                        isLight
                          ? 'bg-emerald-500/80 shadow-[0_0_12px_rgba(16,185,129,0.7)]'
                          : isSepia
                          ? 'bg-amber-600/80 shadow-[0_0_12px_rgba(217,119,6,0.7)]'
                          : 'bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.9)]'
                      }`} />
                    </div>

                    {/* Top Hairline Audio Progress Track */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-black/5 dark:bg-white/5">
                      <div 
                        className={`h-full transition-[width] duration-150 ease-linear ${
                          isLight 
                            ? 'bg-emerald-600' 
                            : isSepia 
                            ? 'bg-amber-700' 
                            : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, audioProgressPercent))}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Inner Content with relative z-10 */}
                <div className="relative z-10">

                  {/* Verse Header Row */}
                  <div className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-b pb-3 mb-4 text-xs ${
                    isLight ? 'border-slate-100 text-slate-500' : isSepia ? 'border-[#dfd0bc]/70 text-[#634f43]' : 'border-stone-800/60 text-stone-400'
                  }`}>
                    <div className="flex items-center gap-2">
                      {/* Golden / Emerald Verse Number Badge */}
                      <div className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-xs tabular-nums transition-colors ${
                        isFocusedOrPlaying
                          ? isLight
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isSepia
                            ? 'bg-[#14532d] text-white border-[#14532d]'
                            : 'bg-emerald-500 text-stone-950 border-emerald-400 font-extrabold'
                          : isLight
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : isSepia
                          ? 'bg-[#f1e5d2] text-[#9e6f21] border-[#cfb895]'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}>
                        {ayah.numberInSurah}
                      </div>

                      <span className={`font-semibold tabular-nums ${
                        isLight ? 'text-slate-800' : isSepia ? 'text-[#2b1f17]' : 'text-stone-300'
                      }`}>
                        {currentSurah.number}:{ayah.numberInSurah}
                      </span>

                      {/* Live Animated Recitation Badge */}
                      {isPlayingThis && (
                        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border animate-in fade-in duration-200 ${
                          isLight
                            ? 'bg-emerald-100/90 text-emerald-900 border-emerald-300'
                            : isSepia
                            ? 'bg-[#eae0d0] text-[#5c3e1e] border-[#cfc1b0]'
                            : 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40 shadow-xs'
                        }`}>
                          {/* 3 Animated Equalizer Wave Bars */}
                          <div className="flex items-center gap-0.5 h-2.5">
                            <span className="w-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-2.5" />
                            <span className="w-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.4s_ease-in-out_infinite_0.15s] h-1.5" />
                            <span className="w-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-[pulse_0.8s_ease-in-out_infinite_0.3s] h-3" />
                          </div>
                          <span className="hidden sm:inline">{isArabic ? 'تلاوة' : 'Reciting'}</span>
                          {audioDuration > 0 && (
                            <span className="font-mono text-[10px] opacity-80">
                              {Math.round(audioProgressPercent)}%
                            </span>
                          )}
                        </div>
                      )}

                      {ayah.juz && !isPlayingThis && (
                        <span className={`text-[11px] hidden sm:inline ${
                          isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-500'
                        }`}>
                          • {isArabic ? `الجزء ${ayah.juz}` : `Juz ${ayah.juz}`}
                        </span>
                      )}
                    </div>

                    {/* Actions Right */}
                    <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                      <button
                        onClick={() => onPlayAyah(ayah.numberInSurah)}
                        className={`p-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                          isPlayingThis
                            ? 'bg-emerald-600 text-white'
                            : isLight
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319]'
                            : 'bg-stone-800 hover:bg-stone-750 text-stone-300 hover:text-white'
                        }`}
                        title={isPlayingThis ? (isArabic ? 'جارٍ تشغيل الآية' : 'Playing Verse') : (isArabic ? 'استماع للآية' : 'Play Verse Audio')}
                      >
                        {isPlayingThis ? <Volume2 className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">{isPlayingThis ? (isArabic ? 'تلاوة' : 'Playing') : (isArabic ? 'استماع' : 'Play')}</span>
                      </button>

                      {/* Instant AI Tafsir Toggle */}
                      <button
                        onClick={() => handleToggleInstantTafsir(ayah)}
                        className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                          instantTafsirState[ayah.numberInSurah]?.isExpanded
                            ? 'bg-amber-500 text-stone-950 font-bold border-amber-400 shadow-xs'
                            : isLight
                            ? 'bg-amber-50/80 hover:bg-amber-100/90 border-amber-200 text-amber-900'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#6b4724]'
                            : 'bg-amber-950/40 hover:bg-amber-900/60 border-amber-500/30 text-amber-300'
                        }`}
                        title={isArabic ? 'تفسير فوري وتدبر موجز بالذكاء الاصطناعي' : 'Instant AI Tafsir & Reflection'}
                      >
                        {instantTafsirState[ayah.numberInSurah]?.loading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Lightbulb className={`w-3.5 h-3.5 ${instantTafsirState[ayah.numberInSurah]?.isExpanded ? 'fill-current' : ''}`} />
                        )}
                        <span className="hidden sm:inline">{isArabic ? 'تفسير فوري' : 'Instant Tafsir'}</span>
                      </button>

                      <button
                        onClick={() => onOpenTadabbur(ayah)}
                        className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                          isLight
                            ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-800'
                            : isSepia
                            ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#6b4724]'
                            : 'bg-emerald-950/50 hover:bg-emerald-900/70 border-emerald-500/30 text-emerald-300'
                        }`}
                        title={isArabic ? 'تدبر الآية واستنباط المعاني' : 'AI Tadabbur & Deep Reflection'}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
                        <span className="hidden sm:inline">{isArabic ? 'تدبر شامل' : 'AI Tadabbur'}</span>
                      </button>

                      <button
                        onClick={() => onBookmarkAyah(ayah)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'text-amber-500 bg-amber-500/10'
                            : isLight
                            ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
                            : isSepia
                            ? 'text-[#6e5e4e] hover:text-[#2d2319] hover:bg-[#eae0d0]'
                            : 'text-stone-400 hover:text-white hover:bg-stone-800'
                        }`}
                        title={isBookmarked ? (isArabic ? 'محفوظ في العلامات' : 'Saved to Bookmarks') : (isArabic ? 'حفظ علامة' : 'Bookmark Ayah')}
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                      </button>

                      {/* Copy Verse Button with Formatted Copy & Feedback */}
                      <button
                        onClick={() => handleCopy(ayah)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          copiedAyahNum === ayah.numberInSurah
                            ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                            : isLight
                            ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
                            : isSepia
                            ? 'text-[#6e5e4e] hover:text-[#2d2319] hover:bg-[#eae0d0]'
                            : 'text-stone-400 hover:text-white hover:bg-stone-800'
                        }`}
                        title={copiedAyahNum === ayah.numberInSurah ? (isArabic ? 'تم نسخ الآية والترجمة!' : 'Copied!') : (isArabic ? 'نسخ الآية وترجمتها' : 'Copy Verse & Translation')}
                      >
                        {copiedAyahNum === ayah.numberInSurah ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Native Share & Stylized Social Card Button */}
                      <button
                        onClick={() => handleNativeShare(ayah)}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isLight
                            ? 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                            : isSepia
                            ? 'text-[#6e5e4e] hover:text-[#5c4033] hover:bg-[#eae0d0]'
                            : 'text-stone-400 hover:text-indigo-400 hover:bg-stone-800'
                        }`}
                        title={isArabic ? 'مشاركة نص الآية عبر التطبيقات أو بطاقة مصممة' : 'Share Verse Text & Translation'}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* In Hifz Mode, show tap-to-reveal recall card when verse is concealed */}
                  {!isRevealed ? (
                    <div
                      onClick={() => handleToggleRevealAyah(ayah.numberInSurah)}
                      className={`my-4 p-6 sm:p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center group/hifz select-none ${
                        isLight
                          ? 'bg-amber-50/70 hover:bg-amber-100/90 border-amber-300/80 text-amber-950'
                          : isSepia
                          ? 'bg-[#eedfc9]/70 hover:bg-[#eae0d0] border-[#c4a98b] text-[#3d2b1f]'
                          : 'bg-amber-950/20 hover:bg-amber-950/40 border-amber-500/30 text-amber-200'
                      }`}
                      role="button"
                      tabIndex={0}
                      title={t.hifzTapToReveal}
                    >
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover/hifz:scale-110 transition-transform shadow-xs">
                          <EyeOff className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-bold text-sm sm:text-base">
                            {t.hifzTapToReveal}
                          </div>
                          <p className="text-xs opacity-75 mt-0.5 max-w-sm mx-auto">
                            {isArabic 
                              ? 'استحضر الآية الكريمة من حفظك، ثم اضغط هنا للمطابقة والتأكد'
                              : 'Recite from memory, then click to reveal and check your accuracy'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Arabic Verse Rendering: Word-by-Word interactive layout with timestamp highlighting */}
                      <div className="text-right my-4" dir="rtl">
                        {ayah.words && ayah.words.length > 0 ? (
                          <div className="flex flex-wrap items-baseline justify-start gap-x-2.5 sm:gap-x-3 gap-y-5 leading-loose">
                            {ayah.words.map((word) => {
                              if (word.charTypeName === 'end') {
                                return (
                                  <AyahEndMarker
                                    key={word.id || `end-${ayah.numberInSurah}`}
                                    number={ayah.numberInSurah}
                                    isActive={isFocusedOrPlaying}
                                    sizeRem={arabicFontSize}
                                    className={`self-center ${
                                      isFocusedOrPlaying
                                        ? isLight
                                          ? 'text-emerald-600'
                                          : isSepia
                                          ? 'text-[#14532d]'
                                          : 'text-emerald-300'
                                        : isLight
                                        ? 'text-emerald-700'
                                        : isSepia
                                        ? 'text-[#9e6f21]'
                                        : 'text-emerald-400'
                                    }`}
                                  />
                                );
                              }

                              // Calculate precise word highlighting based on timestamps
                              const hasTimestamp = typeof word.startTimeMs === 'number' && typeof word.endTimeMs === 'number';
                              const isWordActive = isPlayingThis && hasTimestamp && currentMs >= word.startTimeMs! && currentMs <= word.endTimeMs!;
                              const isWordPassed = isPlayingThis && hasTimestamp && currentMs > word.endTimeMs!;
                              const isWordPopoverOpen = activeWordPopover?.word.id === word.id && activeWordPopover?.ayah.numberInSurah === ayah.numberInSurah;
                              const isWordAudioPlaying = playingWordId === word.id;

                              return (
                                <div 
                                  key={word.id || `${ayah.numberInSurah}-${word.position}`}
                                  className="relative inline-flex flex-col items-center group/word"
                                >
                                  {/* Word Container Button */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveWordPopover(isWordPopoverOpen ? null : { ayah, word });
                                    }}
                                    className={`inline-flex flex-col items-center px-2 py-1 rounded-xl transition-all duration-200 select-text cursor-pointer ${
                                      isWordActive
                                        ? isLight
                                          ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 ring-3 ring-emerald-300/80 scale-105 z-20'
                                          : isSepia
                                          ? 'bg-amber-800 text-white shadow-lg shadow-amber-900/30 ring-3 ring-amber-400/80 scale-105 z-20'
                                          : 'bg-emerald-400 text-stone-950 font-bold shadow-xl shadow-emerald-400/50 ring-4 ring-emerald-300/60 scale-105 z-20'
                                        : isWordPassed
                                        ? isLight
                                          ? 'text-slate-800 hover:bg-emerald-50/80'
                                          : isSepia
                                          ? 'text-[#3d2b1f] hover:bg-[#eae0d0]/60'
                                          : 'text-stone-200 hover:bg-stone-800'
                                        : isLight
                                        ? 'text-slate-950 hover:bg-slate-100/80'
                                        : isSepia
                                        ? 'text-[#241a12] hover:bg-[#eae0d0]/60'
                                        : 'text-stone-100 hover:bg-stone-800'
                                    }`}
                                  >
                                    {/* Arabic Word Text */}
                                    <span 
                                      className={`${getFontFamilyClass()} leading-none transition-colors ${
                                        isWordActive
                                          ? isLight || isSepia ? 'text-white' : 'text-stone-950'
                                          : ''
                                      }`}
                                      style={{ fontSize: `${arabicFontSize}rem` }}
                                    >
                                      {showTajweed ? renderTajweedArabic(word.textUthmani, true) : word.textUthmani}
                                    </span>

                                    {/* Word-by-Word Translation Subtitle (when enabled) */}
                                    {showWordBreakdown && word.translation?.text && (
                                      <span 
                                        className={`text-[11px] font-sans font-normal tracking-normal text-center mt-1.5 max-w-[85px] truncate select-none transition-colors ${
                                          isWordActive
                                            ? isLight || isSepia 
                                              ? 'text-emerald-100 font-medium' 
                                              : 'text-stone-900 font-bold'
                                            : isLight
                                            ? 'text-slate-500'
                                            : isSepia
                                            ? 'text-[#7e6955]'
                                            : 'text-stone-400'
                                        }`}
                                        dir="ltr"
                                      >
                                        {word.translation.text}
                                      </span>
                                    )}
                                  </button>

                                  {/* Interactive Word Details Popover (Quick Tafsir & Morphology) */}
                                  {isWordPopoverOpen && (() => {
                                    const tafsirInfo = getQuickWordTafsir(word.textUthmani || word.text);
                                    return (
                                      <>
                                        <div
                                          className="fixed inset-0 bg-black/30 z-40 sm:hidden"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveWordPopover(null);
                                          }}
                                        />
                                        <div 
                                          className={`fixed inset-x-3 bottom-32 sm:inset-x-auto sm:bottom-full sm:mb-3 sm:left-1/2 sm:-translate-x-1/2 sm:absolute sm:w-72 max-h-[68dvh] overflow-y-auto p-3.5 rounded-2xl border shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 text-left ${
                                            isLight
                                              ? 'bg-white border-slate-200 text-slate-800 shadow-slate-300/60'
                                              : isSepia
                                              ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319] shadow-stone-400/50'
                                              : 'bg-stone-900 border-stone-700 text-white shadow-black/80'
                                          }`}
                                          dir="ltr"
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                        <div className="flex items-center justify-between border-b pb-2 mb-2">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                              <Sparkles className="w-3 h-3" /> {isArabic ? 'تفسير سريع' : 'Quick Tafsir'}
                                            </span>
                                            {tafsirInfo && (
                                              <span className="text-[9px] px-1.5 py-0.5 rounded-md font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold">
                                                {tafsirInfo.partOfSpeech}
                                              </span>
                                            )}
                                          </div>
                                          <button
                                            onClick={() => setActiveWordPopover(null)}
                                            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                                          >
                                            <X className="w-3.5 h-3.5" />
                                          </button>
                                        </div>

                                        {/* Word Arabic & Transliteration */}
                                        <div className="flex items-baseline justify-between mb-1.5">
                                          <span className="text-2xl font-quran text-emerald-700 dark:text-emerald-300" dir="rtl">
                                            {word.textUthmani}
                                          </span>
                                          {word.transliteration?.text && (
                                            <span className="text-xs font-mono italic text-stone-500 dark:text-stone-400">
                                              {word.transliteration.text}
                                            </span>
                                          )}
                                        </div>

                                        {/* English Meaning */}
                                        {word.translation?.text && (
                                          <p className="text-xs font-bold mb-2 text-stone-800 dark:text-stone-100">
                                            "{word.translation.text}"
                                          </p>
                                        )}

                                        {/* Root Analysis & Concise Lexicon Explanation */}
                                        {tafsirInfo && (
                                          <div className={`p-2 rounded-xl border text-[11px] mb-2.5 space-y-1 ${
                                            isLight
                                              ? 'bg-amber-50/70 border-amber-200/80 text-amber-950'
                                              : isSepia
                                              ? 'bg-[#eedfc9]/70 border-[#cfc1b0] text-[#3d2b1f]'
                                              : 'bg-amber-950/30 border-amber-700/30 text-amber-200'
                                          }`}>
                                            <div className="flex items-center justify-between font-mono font-semibold">
                                              <span className="text-[10px] uppercase text-amber-700 dark:text-amber-400">{isArabic ? 'الجذر اللغوي' : 'Arabic Root'}:</span>
                                              <span className="font-quran text-sm text-emerald-700 dark:text-emerald-300" dir="rtl">{tafsirInfo.rootArabic}</span>
                                            </div>
                                            <p className="text-[11px] leading-snug opacity-90">
                                              {isArabic ? tafsirInfo.explanationAr : tafsirInfo.explanationEn}
                                            </p>
                                          </div>
                                        )}

                                        {/* Micro Action Buttons */}
                                        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-black/5 dark:border-white/5">
                                          {word.audioUrl && (
                                            <button
                                              onClick={(e) => handlePlayWordAudio(word, e)}
                                              className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                                                isWordAudioPlaying
                                                  ? 'bg-emerald-600 text-white border-emerald-600 animate-pulse'
                                                  : isLight
                                                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                                                  : isSepia
                                                  ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319] border-[#cfc1b0]'
                                                  : 'bg-stone-800 hover:bg-stone-750 text-stone-200 border-stone-700'
                                              }`}
                                            >
                                              <Volume2 className="w-3 h-3" />
                                              <span>{isWordAudioPlaying ? (isArabic ? 'نطق...' : 'Playing') : (isArabic ? 'استمع للكلمة' : 'Pronounce')}</span>
                                            </button>
                                          )}

                                          {word.startTimeMs != null && (
                                            <button
                                              onClick={(e) => handleSeekToWord(word, ayah.numberInSurah, e)}
                                              className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                                                isLight
                                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                                                  : isSepia
                                                  ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#6b4724] border-[#cfc1b0]'
                                                  : 'bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border-emerald-500/30'
                                              }`}
                                            >
                                              <Radio className="w-3 h-3" />
                                              <span>{isArabic ? 'انتقال التلاوة' : 'Jump Recitation'}</span>
                                            </button>
                                          )}
                                        </div>

                                        {/* Full Verse Tadabbur Button */}
                                        <div className="pt-1">
                                          <button
                                            onClick={() => {
                                              setActiveWordPopover(null);
                                              onOpenTadabbur(ayah);
                                            }}
                                            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-xs"
                                          >
                                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                                            <span>{isArabic ? 'تدبر وتفسير الآية' : 'Verse Tafsir & Tadabbur'}</span>
                                          </button>
                                        </div>
                                      </div>
                                      </>
                                    );
                                  })()}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          /* Whole text fallback */
                          <p 
                            className={`${getFontFamilyClass()} font-normal leading-loose select-text transition-colors ${
                              isFocusedOrPlaying
                                ? isLight
                                  ? 'text-emerald-950 font-medium'
                                  : isSepia
                                  ? 'text-[#14532d]'
                                  : 'text-white font-medium drop-shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                                : isLight 
                                ? 'text-slate-950' 
                                : isSepia 
                                ? 'text-[#2b1f17]' 
                                : 'text-stone-100'
                            }`}
                            style={{ fontSize: `${arabicFontSize}rem` }}
                          >
                            {showTajweed ? renderTajweedArabic(ayah.text, true) : ayah.text}
                            <AyahEndMarker
                              number={ayah.numberInSurah}
                              isActive={isFocusedOrPlaying}
                              sizeRem={arabicFontSize}
                              className={
                                isFocusedOrPlaying
                                  ? isLight
                                    ? 'text-emerald-600'
                                    : isSepia
                                    ? 'text-[#14532d]'
                                    : 'text-emerald-300'
                                  : isLight
                                  ? 'text-emerald-700'
                                  : isSepia
                                  ? 'text-[#9e6f21]'
                                  : 'text-emerald-400'
                              }
                            />
                          </p>
                        )}
                      </div>

                      {/* Split-Screen Mode vs Standard Translation Mode */}
                      {isSplitMode ? (
                        <div className="border-t pt-3 mt-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Column 1: Primary Translation */}
                            <div className={`p-3.5 rounded-2xl border ${
                              isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
                            }`}>
                              <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-stone-200/60 dark:border-stone-800">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                  {selectedTranslation.name}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">
                                  {selectedTranslation.language}
                                </span>
                              </div>
                              <p 
                                className={`font-normal leading-relaxed select-text ${
                                  isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                                }`}
                                style={{ fontSize: `${translationFontSize}rem` }}
                              >
                                {ayah.translation}
                              </p>
                            </div>

                            {/* Column 2: Secondary Comparison (Secondary Translation OR Transliteration) */}
                            <div className={`p-3.5 rounded-2xl border ${
                              isLight ? 'bg-indigo-50/50 border-indigo-100' : isSepia ? 'bg-[#efe6d8] border-[#dfd3c3]' : 'bg-indigo-950/20 border-indigo-900/50'
                            }`}>
                              <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-stone-200/60 dark:border-stone-800">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                  {splitCompareType === 'secondary-translation' ? secondaryTranslation.name : (isArabic ? 'النطق الصوتي بالحروف اللاتينية' : 'Phonetic Transliteration')}
                                </span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono">
                                  {splitCompareType === 'secondary-translation' ? secondaryTranslation.language : 'Latin'}
                                </span>
                              </div>
                              {splitCompareType === 'secondary-translation' ? (
                                <p 
                                  className={`font-normal leading-relaxed select-text ${
                                    isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                                  }`}
                                  style={{ fontSize: `${translationFontSize}rem` }}
                                >
                                  {secondaryTranslationsMap[ayah.numberInSurah] || (loadingSecondary ? (isArabic ? 'جارٍ تحميل الترجمة...' : 'Loading translation...') : ayah.translation)}
                                </p>
                              ) : (
                                <p 
                                  className={`font-mono text-sm leading-relaxed italic select-text ${
                                    isLight ? 'text-slate-600' : isSepia ? 'text-[#5a4635]' : 'text-stone-300'
                                  }`}
                                >
                                  {ayah.transliteration || (isArabic ? 'النطق الصوتي غير متوفر' : 'Transliteration not available')}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Transliteration (if enabled) */}
                          {showTransliteration && ayah.transliteration && (
                            <div className={`my-2 text-xs sm:text-sm font-mono italic ${
                              isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                            }`}>
                              {ayah.transliteration}
                            </div>
                          )}

                          {/* Translation Text */}
                          {ayah.translation && (
                            <div className={`border-t pt-3 mt-3 ${
                              isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800/60'
                            }`}>
                              <p 
                                className={`font-normal leading-relaxed select-text ${
                                  isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                                }`}
                                style={{ fontSize: `${translationFontSize}rem` }}
                              >
                                {ayah.translation}
                              </p>
                            </div>
                          )}
                        </>
                      )}

                      {/* Inline Instant AI Tafsir & Reflection Expansion Card */}
                      {instantTafsirState[ayah.numberInSurah]?.isExpanded && (
                        <div className={`mt-3.5 p-4 rounded-2xl border transition-all animate-fade-in ${
                          isLight
                            ? 'bg-amber-50/70 border-amber-200/90 text-amber-950 shadow-xs'
                            : isSepia
                            ? 'bg-[#f5ecdd] border-[#dfd3c3] text-[#422e1b]'
                            : 'bg-amber-950/20 border-amber-500/30 text-amber-100 shadow-lg shadow-amber-950/20'
                        }`}>
                          {/* Card Header */}
                          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-amber-200/60 dark:border-amber-500/20">
                            <div className="flex items-center gap-2">
                              <span className="p-1 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-300">
                                <Lightbulb className="w-3.5 h-3.5" />
                              </span>
                              <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                                {isArabic ? 'التفسير الفوري والتدبر الموجز' : 'Instant AI Tafsir & Summary'}
                              </span>
                              {instantTafsirState[ayah.numberInSurah]?.data?.classicalSource && (
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border hidden sm:inline-block ${
                                  isLight
                                    ? 'bg-amber-100 text-amber-800 border-amber-300/80'
                                    : isSepia
                                    ? 'bg-[#dfd3c3] text-[#4d3d2e] border-[#cfc1b0]'
                                    : 'bg-amber-900/40 text-amber-300 border-amber-700/50'
                                }`}>
                                  {instantTafsirState[ayah.numberInSurah].data?.classicalSource}
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() => handleToggleInstantTafsir(ayah)}
                              className={`p-1 rounded-lg transition-colors cursor-pointer ${
                                isLight ? 'hover:bg-amber-200/60 text-amber-800' : 'hover:bg-amber-900/60 text-amber-300'
                              }`}
                              title={isArabic ? 'إغلاق التفسير' : 'Close instant tafsir'}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Content or Loader */}
                          {instantTafsirState[ayah.numberInSurah]?.loading ? (
                            <div className="py-4 flex flex-col items-center justify-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                              <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                              <span>{isArabic ? 'جارٍ تلخيص التفسير المعتمد واستخراج الفوائد...' : 'Synthesizing concise classical commentary & takeaways...'}</span>
                            </div>
                          ) : instantTafsirState[ayah.numberInSurah]?.error ? (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center justify-between gap-2">
                              <span>{instantTafsirState[ayah.numberInSurah].error}</span>
                              <button
                                onClick={() => handleToggleInstantTafsir(ayah)}
                                className="px-2.5 py-1 rounded-lg bg-red-500 text-white font-semibold text-[11px] cursor-pointer"
                              >
                                {isArabic ? 'إعادة المحاولة' : 'Retry'}
                              </button>
                            </div>
                          ) : instantTafsirState[ayah.numberInSurah]?.data ? (
                            <div className="space-y-3 text-xs sm:text-sm">
                              {/* Summary Text */}
                              <p className={`leading-relaxed ${
                                isLight ? 'text-amber-950' : isSepia ? 'text-[#362413]' : 'text-stone-200'
                              }`}>
                                {instantTafsirState[ayah.numberInSurah].data?.summary}
                              </p>

                              {/* Key Practical Takeaway Highlight Box */}
                              {instantTafsirState[ayah.numberInSurah].data?.keyTakeaway && (
                                <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                                  isLight
                                    ? 'bg-white/90 border-amber-200 text-amber-900 shadow-xs'
                                    : isSepia
                                    ? 'bg-[#eae0d0] border-[#cfc1b0] text-[#2d2319]'
                                    : 'bg-stone-900/90 border-amber-500/20 text-amber-200'
                                }`}>
                                  <span className="text-base select-none">💡</span>
                                  <div>
                                    <div className="font-bold text-[11px] uppercase tracking-wider mb-0.5 text-amber-700 dark:text-amber-400">
                                      {isArabic ? 'الفائدة العملية والتوجيه الإيماني' : 'Actionable Spiritual Takeaway'}
                                    </div>
                                    <p className="font-medium leading-normal">
                                      {instantTafsirState[ayah.numberInSurah].data?.keyTakeaway}
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Theme Pill and Quick Actions */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200/50 dark:border-amber-500/10">
                                {instantTafsirState[ayah.numberInSurah].data?.theme && (
                                  <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                                    <span>🏷️</span>
                                    <span>{instantTafsirState[ayah.numberInSurah].data?.theme}</span>
                                  </div>
                                )}

                                <div className="flex items-center gap-1.5 ml-auto">
                                  <button
                                    onClick={() => onOpenTadabbur(ayah)}
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-all cursor-pointer shadow-xs"
                                  >
                                    <Sparkles className="w-3 h-3 text-amber-300" />
                                    <span>{isArabic ? 'فتح التدبر الموسع' : 'Deep Tadabbur'}</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      )}

                      {/* Hifz Mode Re-Hide Control when revealed */}
                      {hifzMode && !isPlayingThis && (
                        <div className="flex items-center justify-between pt-2.5 mt-3 border-t border-amber-500/20 text-xs">
                          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                            <Check className="w-3.5 h-3.5" />
                            {t.hifzRevealed}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleRevealAyah(ayah.numberInSurah);
                            }}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                              isLight
                                ? 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'
                                : isSepia
                                ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                                : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                            }`}
                            title={t.hifzHideAgain}
                          >
                            <EyeOff className="w-3 h-3" />
                            <span>{t.hifzHideAgain}</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}

                </div>
              </div>
            );

          })}
        </div>
      )}

      {/* Bottom Surah Navigation Footer inside Mushaf Sheet */}
      <div className={`flex items-center justify-between gap-2 p-3 sm:p-4 rounded-2xl border text-xs transition-colors ${
        isLight
          ? 'bg-slate-50 border-slate-200 text-slate-800'
          : isSepia
          ? 'bg-[#f4ebd9]/60 border-[#dfd0bc] text-[#2b1f17]'
          : 'bg-stone-950/60 border-stone-800 text-stone-300'
      }`}>
        <button
          onClick={() => onSelectSurah(Math.max(1, currentSurah.number - 1))}
          disabled={currentSurah.number <= 1}
          className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 min-h-[38px] rounded-xl disabled:opacity-30 font-semibold transition-colors border cursor-pointer shrink-0 ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              : isSepia
              ? 'bg-[#fbf7ee] hover:bg-[#f1e5d2] border-[#cfb895] text-[#2b1f17]'
              : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-white'
          }`}
        >
          <ChevronLeft className={`w-4 h-4 ${isArabic ? 'rotate-180' : ''}`} />
          <span className="hidden sm:inline">{isArabic ? t.prevSurah : 'Previous Surah'}</span>
          <span className="sm:hidden">{isArabic ? 'السابقة' : 'Prev'}</span>
        </button>

        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className={`font-semibold transition-colors cursor-pointer text-center px-2 py-1.5 rounded-lg ${
            isLight ? 'text-slate-600 hover:text-emerald-700' : isSepia ? 'text-[#9e6f21] hover:text-[#14532d]' : 'text-stone-400 hover:text-emerald-400'
          }`}
        >
          {isArabic ? 'للأعلى ↑' : 'Top ↑'}
        </button>

        <button
          onClick={() => onSelectSurah(Math.min(114, currentSurah.number + 1))}
          disabled={currentSurah.number >= 114}
          className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 min-h-[38px] rounded-xl disabled:opacity-30 font-semibold transition-colors border cursor-pointer shrink-0 ${
            isLight
              ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              : isSepia
              ? 'bg-[#fbf7ee] hover:bg-[#f1e5d2] border-[#cfb895] text-[#2b1f17]'
              : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-white'
          }`}
        >
          <span className="hidden sm:inline">{isArabic ? t.nextSurah : 'Next Surah'}</span>
          <span className="sm:hidden">{isArabic ? 'التالية' : 'Next'}</span>
          <ChevronRight className={`w-4 h-4 ${isArabic ? 'rotate-180' : ''}`} />
        </button>
      </div>
        </div>
      </section>

      {/* Sidebar Column: 3 Ornate Context & Tool Boxes */}
      <aside className="space-y-4 lg:sticky lg:top-[84px] lg:max-h-[calc(100dvh-205px)] lg:overflow-y-auto lg:pe-1">
        
        {/* Box 1: خيارات المصحف (Mushaf Options) */}
        <div className={`rounded-[18px] border p-4 xl:p-5 transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-[0_4px_14px_rgba(99,79,67,0.04)]'
            : 'bg-stone-900 border-stone-800 text-stone-100 shadow-lg'
        }`}>
          <div className={`flex items-center justify-between gap-2 pb-3 mb-3.5 border-b ${
            isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
          }`}>
            <h2 className={`font-arabic text-lg font-bold ${
              isLight ? 'text-emerald-900' : isSepia ? 'text-[#14532d]' : 'text-emerald-300'
            }`}>
              {isArabic ? 'خيارات المصحف' : 'Mushaf Options'}
            </h2>
            <button
              type="button"
              onClick={() => setIsScriptSwitcherOpen(true)}
              className={`text-xs font-semibold px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                isLight
                  ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                  : isSepia
                  ? 'bg-[#f4ebd9] hover:bg-[#ecdcc0] border-[#cfb895] text-[#634f43]'
                  : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
              }`}
              title={isArabic ? 'تبديل رسم المصحف والخط' : 'Switch Quran Script Style'}
            >
              {currentScriptPreset.badge}
            </button>
          </div>

          {/* 2-Column Core Toggle Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleToggleViewMode('list')}
              className={`px-3 py-2.5 rounded-[10px] border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                viewMode === 'list'
                  ? isSepia
                    ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold'
                    : 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                  : isSepia
                  ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]'
                  : 'border-slate-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <List className="w-3.5 h-3.5 shrink-0" />
              <span>{isArabic ? 'آية بآية' : 'Verse List'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleViewMode('mushaf')}
              className={`px-3 py-2.5 rounded-[10px] border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                viewMode === 'mushaf'
                  ? isSepia
                    ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold'
                    : 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                  : isSepia
                  ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]'
                  : 'border-slate-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>{isArabic ? 'مصحف متصل' : 'Mushaf View'}</span>
            </button>

            <button
              type="button"
              onClick={toggleWordBreakdown}
              className={`px-3 py-2.5 rounded-[10px] border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                showWordBreakdown
                  ? isSepia
                    ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold'
                    : 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                  : isSepia
                  ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]'
                  : 'border-slate-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{isArabic ? 'كلمة بكلمة' : 'Word Breakdown'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTajweed && setShowTajweed(!showTajweed)}
              className={`px-3 py-2.5 rounded-[10px] border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                showTajweed
                  ? isSepia
                    ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold'
                    : 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                  : isSepia
                  ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]'
                  : 'border-slate-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              <span>{isArabic ? 'تلوين التجويد' : 'Tajweed Colors'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsFocusFadeEnabled(prev => {
                  const next = !prev;
                  localStorage.setItem('ai_quran_focus_fade', String(next));
                  return next;
                });
              }}
              className={`px-3 py-2.5 rounded-[10px] border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                isFocusFadeEnabled
                  ? isSepia
                    ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold'
                    : 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                  : isSepia
                  ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]'
                  : 'border-slate-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>{isArabic ? 'التركيز البصري' : 'Focus Fade'}</span>
            </button>

            {setHifzMode && (
              <button
                type="button"
                onClick={() => setHifzMode(!hifzMode)}
                className={`px-3 py-2.5 rounded-[10px] border text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  hifzMode
                    ? isSepia
                      ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21] font-bold'
                      : 'border-amber-600 bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 font-bold'
                    : isSepia
                    ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]'
                    : 'border-slate-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300'
                }`}
              >
                <Brain className="w-3.5 h-3.5 shrink-0" />
                <span>{isArabic ? 'وضع الحفظ' : 'Hifz Mode'}</span>
              </button>
            )}
          </div>

          {/* Secondary Utility Controls */}
          <div className={`mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-1.5 text-[11px] ${
            isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
          }`}>
            <button
              type="button"
              onClick={() => setIsFontToolbarOpen(prev => !prev)}
              className={`px-2.5 py-1.5 rounded-lg border font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                isFontToolbarOpen
                  ? isSepia ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21]' : 'bg-emerald-600 text-white border-emerald-600'
                  : isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]' : 'bg-slate-50 dark:bg-stone-800 border-slate-200 dark:border-stone-700'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>{isArabic ? 'الخط' : 'Font'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSplitMode}
              className={`px-2.5 py-1.5 rounded-lg border font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                isSplitMode
                  ? isSepia ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21]' : 'bg-indigo-600 text-white border-indigo-600'
                  : isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]' : 'bg-slate-50 dark:bg-stone-800 border-slate-200 dark:border-stone-700'
              }`}
            >
              <Columns2 className="w-3 h-3" />
              <span>{isArabic ? 'مقارنة' : 'Split'}</span>
            </button>

            <button
              id="quran-autoscroll-btn"
              type="button"
              onClick={handleToggleAutoScroll}
              className={`px-2.5 py-1.5 rounded-lg border font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                autoScrollEnabled
                  ? isSepia ? 'border-[#9e6f21] bg-[#fbf1e0] text-[#9e6f21]' : 'bg-emerald-600 text-white border-emerald-600'
                  : isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]' : 'bg-slate-50 dark:bg-stone-800 border-slate-200 dark:border-stone-700'
              }`}
            >
              <ArrowUpDown className="w-3 h-3" />
              <span>{isArabic ? 'تمرير' : 'Scroll'}</span>
            </button>

            {onToggleFocusMode && (
              <button
                type="button"
                onClick={onToggleFocusMode}
                className={`px-2.5 py-1.5 rounded-lg border font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                  isSepia ? 'border-[#dfd0bc] bg-white text-[#634f43] hover:border-[#cfb895]' : 'bg-slate-50 dark:bg-stone-800 border-slate-200 dark:border-stone-700'
                }`}
                title={isArabic ? 'وضع القراءة المركزة بدون تشتيت' : 'Distraction-Free Focus Mode'}
              >
                <Maximize2 className="w-3 h-3" />
                <span>{isArabic ? 'تركيز' : 'Focus'}</span>
              </button>
            )}

            {onOpenTajweedGuide && (
              <button
                type="button"
                onClick={onOpenTajweedGuide}
                className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                  isSepia ? 'border-[#dfd0bc] bg-white text-[#9e6f21] hover:border-[#cfb895]' : 'bg-slate-50 dark:bg-stone-800 border-slate-200 dark:border-stone-700'
                }`}
                title={isArabic ? 'دليل ألوان التجويد' : 'Tajweed Color Guide'}
                aria-label={isArabic ? 'دليل ألوان التجويد' : 'Tajweed Guide'}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Box 2: تأملات وتدبر (Reflections & Context) */}
        <div className={`rounded-[18px] border p-5 transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-[0_4px_14px_rgba(99,79,67,0.04)]'
            : 'bg-stone-900 border-stone-800 text-stone-100 shadow-lg'
        }`}>
          <div className={`flex items-center justify-between gap-2 pb-3 mb-3 border-b ${
            isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
          }`}>
            <h2 className={`font-arabic text-lg font-bold ${
              isLight ? 'text-emerald-900' : isSepia ? 'text-[#14532d]' : 'text-emerald-300'
            }`}>
              {isArabic ? 'تأملات وتدبر' : 'Reflections & Context'}
            </h2>
            <button
              type="button"
              onClick={() => setShowSurahOverview(!showSurahOverview)}
              className={`text-xs font-semibold hover:underline cursor-pointer ${
                isSepia ? 'text-[#9e6f21]' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isArabic ? `سورة ${currentSurah.name}` : currentSurah.englishName}
            </button>
          </div>

          <p className={`text-xs sm:text-[13px] leading-relaxed mb-3.5 ${
            isLight ? 'text-slate-600' : isSepia ? 'text-[#634f43]' : 'text-stone-300'
          }`}>
            {isArabic
              ? `سورة ${currentSurah.name} — سورة ${currentSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} من ${currentSurah.numberOfAyahs} آيات (الجزء ${currentJuz} • ترتيب النزول #${currentSurah.revelationOrder || currentSurah.number}).`
              : currentSurah.description || 'A sublime chapter of the Holy Quran addressing divine guidance, moral integrity, and inner serenity.'}
          </p>

          {/* Translation Selector */}
          {onSelectTranslation && (
            <div className="mb-3.5">
              <label className={`block text-[11px] font-semibold mb-1.5 ${
                isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
              }`}>
                {isArabic ? 'الترجمة / التفسير المصاحب:' : 'Accompanying Translation:'}
              </label>
              <select
                value={selectedTranslation.id}
                onChange={(e) => {
                  const found = TRANSLATION_EDITIONS.find(ed => ed.id === e.target.value);
                  if (found) onSelectTranslation(found);
                }}
                className={`w-full px-3 py-2.5 leading-normal rounded-xl border text-xs font-medium cursor-pointer outline-none ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-800'
                    : isSepia
                    ? 'bg-white border-[#dfd0bc] text-[#2b1f17]'
                    : 'bg-stone-800 border-stone-700 text-stone-200'
                }`}
              >
                {TRANSLATION_EDITIONS.map(ed => {
                  const cleanName = isArabic ? ed.name.replace(/\s*\([^)]*\)\s*/g, '').trim() : ed.name;
                  const cleanLang = isArabic && ed.language.includes('العربية') ? 'عربي' : ed.language;
                  return (
                    <option key={ed.id} value={ed.id}>
                      {cleanName} ({cleanLang})
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Warm Gold Callout */}
          <div className={`rounded-xl p-3 text-xs font-medium space-y-2 border ${
            isLight
              ? 'bg-amber-50/80 border-amber-200 text-amber-900'
              : isSepia
              ? 'bg-[#f4ebd9] border-[#dfc187]/70 text-[#9e6f21]'
              : 'bg-amber-950/30 border-amber-500/30 text-amber-200'
          }`}>
            <div className="flex items-center justify-between gap-2">
              <span className="tabular-nums">
                {isArabic
                  ? `الآية ${activeVerseNum} من ${currentSurah.numberOfAyahs} • متبقٍ ${remainingAyahsCount} آيات`
                  : `Verse ${activeVerseNum} of ${currentSurah.numberOfAyahs} • ${remainingAyahsCount} remaining`}
              </span>
              {onOpenQuickJump && (
                <button
                  type="button"
                  onClick={onOpenQuickJump}
                  className="font-bold underline cursor-pointer shrink-0"
                >
                  {isArabic ? 'انتقال' : 'Jump'}
                </button>
              )}
            </div>

            {recentVerses.length > 0 && onJumpToAyah && (
              <button
                type="button"
                onClick={() => setShowContinuePanel(prev => !prev)}
                className={`w-full pt-2 border-t flex items-center justify-between text-[11px] font-bold cursor-pointer ${
                  isSepia ? 'border-[#dfc187]/60 text-[#14532d]' : 'border-amber-500/20 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                <span>{isArabic ? `استكمال القراءة (${recentVerses.length} آيات أخيرة)` : `Continue Reading (${recentVerses.length} recent)`}</span>
                <span>{showContinuePanel ? (isArabic ? 'إخفاء' : 'Hide') : (isArabic ? 'عرض ←' : 'Show →')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Box 3: القارئ والراوي (Reciter & Audio) */}
        <div className={`rounded-[18px] border p-5 transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-[0_4px_14px_rgba(99,79,67,0.04)]'
            : 'bg-stone-900 border-stone-800 text-stone-100 shadow-lg'
        }`}>
          <div className={`flex items-center justify-between gap-2 pb-3 mb-3 border-b ${
            isLight ? 'border-slate-100' : isSepia ? 'border-[#dfd0bc]' : 'border-stone-800'
          }`}>
            <h2 className={`font-arabic text-lg font-bold ${
              isLight ? 'text-emerald-900' : isSepia ? 'text-[#14532d]' : 'text-emerald-300'
            }`}>
              {isArabic ? 'القارئ والراوي' : 'Reciter & Audio'}
            </h2>
            <span className={`text-xs font-semibold ${
              isSepia ? 'text-[#9e6f21]' : 'text-emerald-600 dark:text-emerald-400'
            }`}>
              {selectedReciter?.style || (isArabic ? 'مرتل • حفص' : 'Murattal')}
            </span>
          </div>

          <div className={`flex items-center justify-between gap-3 p-3 rounded-xl border mb-3.5 ${
            isLight
              ? 'bg-slate-50 border-slate-200'
              : isSepia
              ? 'bg-[#fdfbf7] border-[#dfd0bc]'
              : 'bg-stone-950/60 border-stone-800'
          }`}>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">
                {isArabic
                  ? (selectedReciter?.arabicName || 'مشاري راشد العفاسي')
                  : (selectedReciter?.name || 'Mishary Rashid Alafasy')}
              </div>
              <div className={`text-xs mt-0.5 ${
                isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'
              }`}>
                {isArabic ? 'تلاوة مجودة • جودة عالية 128kbps' : 'High Quality 128kbps Audio'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPlayAyah(currentPlayingAyah || 1)}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 transition-transform hover:scale-105 cursor-pointer ${
                isDark ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-[#14532d] hover:bg-[#15803d]'
              }`}
              title={isArabic ? 'تشغيل التلاوة' : 'Play Recitation'}
              aria-label={isArabic ? 'تشغيل التلاوة' : 'Play Recitation'}
            >
              <Play className="w-4 h-4 fill-current" />
            </button>
          </div>

          <button
            type="button"
            onClick={openDownload}
            className={`w-full py-2.5 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              isDark
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-[#14532d] hover:bg-[#15803d]'
            }`}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isArabic ? 'تحميل السورة للعمل دون إنترنت' : 'Download Surah for Offline Access'}</span>
          </button>
        </div>

      </aside>

      {/* Stylized Ayah Social Share Modal */}
      {shareAyahData && (
        <VerseShareModal
          isOpen={!!shareAyahData}
          onClose={() => setShareAyahData(null)}
          surah={currentSurah}
          ayah={shareAyahData}
        />
      )}

      {/* Quick Font & Typography Adjustment Popover */}
      {isFontToolbarOpen && (
        <div className="fixed bottom-32 lg:bottom-24 inset-x-3 sm:inset-x-auto sm:right-6 z-40 select-none">
          <div className={`w-full sm:w-80 p-4 rounded-3xl shadow-2xl border backdrop-blur-xl transition-all animate-fade-in ${
            isLight
              ? 'bg-white/98 text-slate-900 border-slate-200 shadow-slate-400/40'
              : isSepia
              ? 'bg-[#f8f1e6]/98 text-[#2d2319] border-[#cfc1b0] shadow-stone-500/40'
              : 'bg-stone-900/98 text-stone-100 border-stone-750 shadow-black/80 ring-1 ring-emerald-500/20'
          }`}>
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-200/80 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold tracking-tight">
                  {isArabic ? 'ضبط الخطوط والمظهر' : 'Quick Typography'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleResetFontSizes}
                  className={`p-1 rounded-lg text-xs transition-colors cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-stone-800 text-stone-400'
                  }`}
                  title={isArabic ? 'استعادة الحجم الافتراضي' : 'Reset font sizes'}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsFontToolbarOpen(false)}
                  className={`p-1 rounded-lg text-xs transition-colors cursor-pointer ${
                    isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-stone-800 text-stone-400'
                  }`}
                  title={isArabic ? 'إغلاق' : 'Close toolbar'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Arabic Font Size Control */}
            <div className="space-y-1.5 mb-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{isArabic ? 'حجم الخط العربي' : 'Arabic Font Size'}</span>
                <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  {arabicFontSize}rem
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAdjustArabicFontSize(-0.1)}
                  disabled={arabicFontSize <= 1.2}
                  className={`p-1.5 rounded-xl border transition-colors disabled:opacity-30 cursor-pointer ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min="1.2"
                  max="3.2"
                  step="0.05"
                  value={arabicFontSize}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (setArabicFontSize) {
                      setArabicFontSize(val);
                      localStorage.setItem('ai_quran_arabic_font_size', String(val));
                    }
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <button
                  onClick={() => handleAdjustArabicFontSize(0.1)}
                  disabled={arabicFontSize >= 3.2}
                  className={`p-1.5 rounded-xl border transition-colors disabled:opacity-30 cursor-pointer ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Translation Font Size Control */}
            <div className="space-y-1.5 mb-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{isArabic ? 'حجم خط الترجمة' : 'Translation Font Size'}</span>
                <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  {translationFontSize}rem
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAdjustTranslationFontSize(-0.05)}
                  disabled={translationFontSize <= 0.75}
                  className={`p-1.5 rounded-xl border transition-colors disabled:opacity-30 cursor-pointer ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min="0.75"
                  max="1.6"
                  step="0.05"
                  value={translationFontSize}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (setTranslationFontSize) {
                      setTranslationFontSize(val);
                      localStorage.setItem('ai_quran_translation_font_size', String(val));
                    }
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <button
                  onClick={() => handleAdjustTranslationFontSize(0.05)}
                  disabled={translationFontSize >= 1.6}
                  className={`p-1.5 rounded-xl border transition-colors disabled:opacity-30 cursor-pointer ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Action Shortcuts */}
            <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  setIsFontToolbarOpen(false);
                  setIsScriptSwitcherOpen(true);
                }}
                className={`flex-1 py-1.5 px-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-200' : 'bg-stone-800 hover:bg-stone-700 border-stone-700'
                }`}
              >
                <Type className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>{isArabic ? 'رسم المصحف' : 'Script Style'}</span>
              </button>

              {onToggleFocusMode && (
                <button
                  onClick={() => {
                    onToggleFocusMode();
                    setIsFontToolbarOpen(false);
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isFocusMode
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isLight
                      ? 'bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800'
                      : 'bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-200'
                  }`}
                >
                  {isFocusMode ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                  <span>{isArabic ? (isFocusMode ? 'إنهاء التركيز' : 'وضع التركيز') : (isFocusMode ? 'Exit Focus' : 'Focus Mode')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Quran Script & Recitation Tradition Switcher Modal */}
      <QuickScriptSwitcher
        isOpen={isScriptSwitcherOpen}
        onClose={() => setIsScriptSwitcherOpen(false)}
        currentScriptId={arabicFontFamily}
        onSelectScript={(newScriptId) => {
          if (setArabicFontFamily) {
            setArabicFontFamily(newScriptId);
          }
          localStorage.setItem('ai_quran_arabic_font', newScriptId);
        }}
        arabicFontSize={arabicFontSize}
        onUpdateArabicFontSize={setArabicFontSize}
      />

      {/* Download Surah for Offline Access Modal */}
      {selectedReciter && (
        <DownloadSurahModal
          isOpen={isDownloadSurahModalOpen}
          onClose={() => setIsDownloadSurahModalOpen(false)}
          currentSurah={currentSurah}
          selectedReciter={selectedReciter}
          selectedTranslation={selectedTranslation}
          onSelectReciter={onSelectReciter}
          onSelectTranslation={onSelectTranslation}
          onSelectSurah={(surah) => onSelectSurah(surah.number)}
        />
      )}

    </div>
  );
};
