import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  CheckCircle2,
  HardDriveDownload,
  WifiOff,
  Wifi,
  Trash2,
  RefreshCw,
  Loader2,
  Check,
  ShieldCheck,
  Headphones,
  FileText,
  X,
  AlertCircle,
  Sparkles,
  Layers,
  Database,
  Radio,
  BookOpen,
  Volume2,
  Info,
  Search,
  ChevronLeft,
  ChevronRight,
  Package,
  Sliders,
  Play,
  ArrowRight
} from 'lucide-react';
import { SurahMeta, Reciter, TranslationEdition } from '../types';
import { RECITERS, TRANSLATION_EDITIONS, SURAH_LIST } from '../data/quranMetadata';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  checkSurahOfflineStatus,
  downloadSurahForOffline,
  removeSurahFromOfflineCache,
  downloadBatchSurahs,
  getExtendedStorageOverview,
  clearAllOfflineCaches,
  SurahOfflineStatus,
  ExtendedStorageOverview
} from '../utils/offlineManager';

interface DownloadSurahModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSurah: SurahMeta;
  selectedReciter: Reciter;
  selectedTranslation: TranslationEdition;
  onSelectReciter?: (reciter: Reciter) => void;
  onSelectTranslation?: (translation: TranslationEdition) => void;
  onSelectSurah?: (surah: SurahMeta) => void;
}

interface BatchPreset {
  id: string;
  title: string;
  arabicTitle: string;
  description: string;
  arabicDescription: string;
  surahNumbers: number[];
  icon: string;
}

const BATCH_PRESETS: BatchPreset[] = [
  {
    id: 'juz-amma',
    title: "Juz 'Amma (Surahs 78–114)",
    arabicTitle: 'جزء عمّ (السور 78 إلى 114)',
    description: '37 short surahs, ideal for daily prayers and memorization.',
    arabicDescription: '37 سورة قصيرة مباركة، مثالية للصلوات اليومية والمراجعة.',
    surahNumbers: Array.from({ length: 37 }, (_, i) => 78 + i),
    icon: '✨'
  },
  {
    id: 'four-quls',
    title: 'The 4 Quls & Daily Protections',
    arabicTitle: 'المعوذات وسور القلاقل الأربعة',
    description: 'Surah Al-Kafirun, Al-Ikhlas, Al-Falaq, and An-Nas (109, 112, 113, 114).',
    arabicDescription: 'الكافرون، الإخلاص، الفلق، والناس للحفظ اليومي والرقية الشرعية.',
    surahNumbers: [109, 112, 113, 114],
    icon: '🛡️'
  },
  {
    id: 'virtues-pack',
    title: 'Daily Heart & Virtues Pack',
    arabicTitle: 'باقة السور الفاضلة والجمعة',
    description: 'Al-Fatihah, Al-Kahf (Friday), Yasin, Ar-Rahman, Al-Waqi\'ah, Al-Mulk.',
    arabicDescription: 'الفاتحة، الكهف ليوم الجمعة، يس، الرحمن، الواقعة، والملك.',
    surahNumbers: [1, 18, 36, 55, 56, 67],
    icon: '💚'
  },
  {
    id: 'first-five',
    title: 'First 5 Surahs (Al-Fatihah to Al-Ma\'idah)',
    arabicTitle: 'السور الخمس الأولى',
    description: 'Surahs 1 to 5 containing comprehensive Islamic law and foundational guidance.',
    arabicDescription: 'الفاتحة، البقرة، آل عمران، النساء، والمائدة.',
    surahNumbers: [1, 2, 3, 4, 5],
    icon: '📖'
  }
];

export const DownloadSurahModal: React.FC<DownloadSurahModalProps> = ({
  isOpen,
  onClose,
  currentSurah,
  selectedReciter,
  selectedTranslation,
  onSelectReciter,
  onSelectTranslation,
  onSelectSurah
}) => {
  const { isLight, isSepia } = useTheme();
  const { isArabic } = useLanguage();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'single' | 'batch'>('single');

  // Selected Surah for Single Download
  const [activeSurah, setActiveSurah] = useState<SurahMeta>(currentSurah);
  const [surahDropdownOpen, setSurahDropdownOpen] = useState(false);
  const [surahSearchQuery, setSurahSearchQuery] = useState('');

  // Status of the currently inspected Surah
  const [status, setStatus] = useState<SurahOfflineStatus>({
    surahNumber: currentSurah.number,
    isCached: false,
    audioCachedCount: 0,
    totalAyahs: currentSurah.numberOfAyahs,
    isDataCached: false
  });

  // Single Download configuration
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [currentDownloadingAyah, setCurrentDownloadingAyah] = useState(0);
  const [downloadReciter, setDownloadReciter] = useState<Reciter>(selectedReciter);
  const [reciterSearch, setReciterSearch] = useState('');
  const [reciterFilterCategory, setReciterFilterCategory] = useState<'all' | 'arabic' | 'translation' | 'qiraat'>('all');
  const [downloadTranslation, setDownloadTranslation] = useState<TranslationEdition>(selectedTranslation);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [includeTextAndTafsir, setIncludeTextAndTafsir] = useState(true);
  const [includeWordByWord, setIncludeWordByWord] = useState(true);

  // Batch Download configuration
  const [selectedBatchPreset, setSelectedBatchPreset] = useState<string>('juz-amma');
  const [isCustomRange, setIsCustomRange] = useState(false);
  const [customRangeStart, setCustomRangeStart] = useState(1);
  const [customRangeEnd, setCustomRangeEnd] = useState(10);
  const [isBatchDownloading, setIsBatchDownloading] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    overallPercent: number;
    currentSurahIndex: number;
    totalSurahs: number;
    currentSurahNumber: number;
    currentSurahName: string;
    currentAyah: number;
    totalAyahsInCurrentSurah: number;
    statusText: string;
  } | null>(null);

  const abortSignalRef = useRef<{ aborted: boolean }>({ aborted: false });

  // System & Environment
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isServiceWorkerReady, setIsServiceWorkerReady] = useState(false);
  const [storageOverview, setStorageOverview] = useState<ExtendedStorageOverview | null>(null);

  const isMounted = useRef(true);

  // Sync active Surah when opened or currentSurah changes
  useEffect(() => {
    if (isOpen) {
      setActiveSurah(currentSurah);
      setDownloadReciter(selectedReciter);
      setDownloadTranslation(selectedTranslation);
      setActionSuccessMessage(null);
      setErrorMessage(null);
    }
  }, [currentSurah, selectedReciter, selectedTranslation, isOpen]);

  // Monitor network state
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      setIsServiceWorkerReady(Boolean(navigator.serviceWorker.controller));
      navigator.serviceWorker.ready.then(() => {
        setIsServiceWorkerReady(true);
      }).catch(() => {
        setIsServiceWorkerReady(false);
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check offline status and storage overview
  const refreshStorageData = async () => {
    try {
      const [res, overview] = await Promise.all([
        checkSurahOfflineStatus(
          activeSurah.number,
          activeSurah.numberOfAyahs,
          downloadReciter.subfolder,
          downloadTranslation.id,
          downloadReciter.quranComId || 7
        ),
        getExtendedStorageOverview(SURAH_LIST)
      ]);
      if (isMounted.current) {
        setStatus(res);
        setStorageOverview(overview);
      }
    } catch (err) {
      console.warn('Error fetching storage data:', err);
    }
  };

  useEffect(() => {
    isMounted.current = true;
    if (isOpen) {
      refreshStorageData();
    }
    return () => {
      isMounted.current = false;
    };
  }, [isOpen, activeSurah.number, activeSurah.numberOfAyahs, downloadReciter.subfolder, downloadTranslation.id]);

  if (!isOpen) return null;

  // Approximate storage calculation for Single Surah
  const textEstimatedSizeKB = Math.round(activeSurah.numberOfAyahs * 1.8 + 20);
  const audioEstimatedSizeMB = (activeSurah.numberOfAyahs * 0.08).toFixed(1);
  const totalEstimatedMB = includeAudio
    ? (parseFloat(audioEstimatedSizeMB) + textEstimatedSizeKB / 1024).toFixed(1)
    : (textEstimatedSizeKB / 1024).toFixed(2);

  const percentAudioCached =
    activeSurah.numberOfAyahs > 0
      ? Math.round((status.audioCachedCount / activeSurah.numberOfAyahs) * 100)
      : 0;

  // Single Surah Download Trigger
  const handleStartDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadProgress(0);
    setCurrentDownloadingAyah(0);
    setErrorMessage(null);
    setActionSuccessMessage(null);

    try {
      if (onSelectReciter && downloadReciter.id !== selectedReciter.id) {
        onSelectReciter(downloadReciter);
      }
      if (onSelectTranslation && downloadTranslation.id !== selectedTranslation.id) {
        onSelectTranslation(downloadTranslation);
      }

      await downloadSurahForOffline(
        activeSurah.number,
        activeSurah.numberOfAyahs,
        downloadReciter.subfolder,
        downloadTranslation.id,
        downloadReciter.quranComId || 7,
        (progress, currentAyah) => {
          if (isMounted.current) {
            setDownloadProgress(progress);
            setCurrentDownloadingAyah(currentAyah);
          }
        }
      );

      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'CACHE_SURAH',
          surahNumber: activeSurah.number,
          numberOfAyahs: activeSurah.numberOfAyahs,
          edition: downloadTranslation.id,
          reciterSubfolder: downloadReciter.subfolder,
          reciterId: downloadReciter.quranComId || 7
        });
      }

      await refreshStorageData();
      setActionSuccessMessage(
        isArabic
          ? `تم حفظ سورة ${activeSurah.name} بنجاح للعمل بدون إنترنت!`
          : `Surah ${activeSurah.englishName} is fully cached and ready for offline recitation!`
      );
    } catch (err: any) {
      console.error('Download failed:', err);
      setErrorMessage(
        err.message ||
          (isArabic
            ? 'تعذر إكمال التحميل. يرجى التحقق من الاتصال بالإنترنت والمحاولة مجدداً.'
            : 'Download could not be completed. Check your connection and try again.')
      );
    } finally {
      if (isMounted.current) {
        setIsDownloading(false);
      }
    }
  };

  // Remove Single Surah Cache
  const handleRemoveSurahCache = async () => {
    try {
      await removeSurahFromOfflineCache(
        activeSurah.number,
        activeSurah.numberOfAyahs,
        downloadReciter.subfolder,
        downloadTranslation.id
      );
      await refreshStorageData();
      setActionSuccessMessage(
        isArabic
          ? `تم حذف التخزين المؤقت لسورة ${activeSurah.name}.`
          : `Offline cache for Surah ${activeSurah.englishName} has been cleared.`
      );
    } catch (err: any) {
      console.error('Error clearing cache:', err);
      setErrorMessage(err.message || 'Error clearing cache');
    }
  };

  // Batch Download Trigger
  const handleStartBatchDownload = async () => {
    if (isBatchDownloading) return;

    let targetSurahNumbers: number[] = [];
    if (isCustomRange) {
      const start = Math.min(Math.max(1, customRangeStart), 114);
      const end = Math.min(Math.max(start, customRangeEnd), 114);
      for (let i = start; i <= end; i++) {
        targetSurahNumbers.push(i);
      }
    } else {
      const preset = BATCH_PRESETS.find((p) => p.id === selectedBatchPreset);
      if (preset) {
        targetSurahNumbers = preset.surahNumbers;
      }
    }

    const surahsToDownload = SURAH_LIST.filter((s) => targetSurahNumbers.includes(s.number));
    if (surahsToDownload.length === 0) return;

    setIsBatchDownloading(true);
    abortSignalRef.current = { aborted: false };
    setErrorMessage(null);
    setActionSuccessMessage(null);

    try {
      const result = await downloadBatchSurahs(
        {
          surahs: surahsToDownload,
          reciterSubfolder: downloadReciter.subfolder,
          edition: downloadTranslation.id,
          reciterId: downloadReciter.quranComId || 7,
          includeAudio,
          includeText: includeTextAndTafsir
        },
        (progress) => {
          if (isMounted.current) {
            setBatchProgress(progress);
          }
        },
        abortSignalRef.current
      );

      await refreshStorageData();

      if (abortSignalRef.current.aborted) {
        setActionSuccessMessage(
          isArabic
            ? `تم إيقاف التحميل الجماعي. تم حفظ ${result.completedCount} سورة بنجاح.`
            : `Batch download paused. ${result.completedCount} Surahs were successfully saved.`
        );
      } else {
        setActionSuccessMessage(
          isArabic
            ? `تم بنجاح تحميل باقة السور بالكامل (${result.completedCount} سورة) للتلاوة والاستماع بدون إنترنت!`
            : `Successfully downloaded entire batch collection (${result.completedCount} Surahs) for offline use!`
        );
      }
    } catch (err: any) {
      console.error('Batch download failed:', err);
      setErrorMessage(
        err.message ||
          (isArabic ? 'حدث خطأ أثناء التحميل الجماعي.' : 'An error occurred during batch download.')
      );
    } finally {
      if (isMounted.current) {
        setIsBatchDownloading(false);
      }
    }
  };

  const handleCancelBatchDownload = () => {
    abortSignalRef.current.aborted = true;
    setIsBatchDownloading(false);
  };

  // Clear All Caches
  const handleClearAllCaches = async () => {
    if (window.confirm(isArabic ? 'هل أنت متأكد من مسح جميع السور والملفات الصوتية المحفوظة بدون إنترنت؟' : 'Are you sure you want to delete all cached Surahs and audio from offline storage?')) {
      try {
        await clearAllOfflineCaches();
        await refreshStorageData();
        setActionSuccessMessage(
          isArabic ? 'تم تفريغ كافة التخزينات المؤقتة بنجاح.' : 'All offline storage caches cleared.'
        );
      } catch (err: any) {
        setErrorMessage(err.message || 'Error clearing caches');
      }
    }
  };

  // Surah Navigation
  const handlePrevSurah = () => {
    const prevNum = activeSurah.number > 1 ? activeSurah.number - 1 : 114;
    const prev = SURAH_LIST.find((s) => s.number === prevNum);
    if (prev) setActiveSurah(prev);
  };

  const handleNextSurah = () => {
    const nextNum = activeSurah.number < 114 ? activeSurah.number + 1 : 1;
    const next = SURAH_LIST.find((s) => s.number === nextNum);
    if (next) setActiveSurah(next);
  };

  // Filter reciters
  const filteredReciters = RECITERS.filter((rec) => {
    const matchesSearch =
      rec.name.toLowerCase().includes(reciterSearch.toLowerCase()) ||
      (rec.arabicName && rec.arabicName.includes(reciterSearch)) ||
      (rec.style && rec.style.toLowerCase().includes(reciterSearch.toLowerCase()));

    if (!matchesSearch) return false;

    if (reciterFilterCategory === 'arabic') {
      return !rec.style?.toLowerCase().includes('english') && !rec.style?.toLowerCase().includes('urdu') && !rec.style?.toLowerCase().includes('translation');
    }
    if (reciterFilterCategory === 'translation') {
      return (
        rec.style?.toLowerCase().includes('english') ||
        rec.style?.toLowerCase().includes('urdu') ||
        rec.style?.toLowerCase().includes('translation')
      );
    }
    if (reciterFilterCategory === 'qiraat') {
      return (
        rec.style?.toLowerCase().includes('warsh') ||
        rec.style?.toLowerCase().includes('qiraat') ||
        rec.style?.toLowerCase().includes('mujawwad')
      );
    }

    return true;
  });

  const filteredSurahsList = SURAH_LIST.filter(
    (s) =>
      s.englishName.toLowerCase().includes(surahSearchQuery.toLowerCase()) ||
      s.name.includes(surahSearchQuery) ||
      s.number.toString().includes(surahSearchQuery)
  );

  return (
    <div
      id="download-surah-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      dir={isArabic ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDownloading && !isBatchDownloading) {
          onClose();
        }
      }}
    >
      <div
        id="download-surah-modal-container"
        className={`w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-3xl shadow-2xl border overflow-hidden transition-all ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-900/20'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17] shadow-amber-950/30'
            : 'bg-stone-900 border-stone-750 text-stone-100 shadow-black'
        }`}
      >
        {/* Header Banner */}
        <div
          className={`p-4 sm:p-5 border-b flex items-center justify-between gap-3 ${
            isLight
              ? 'bg-slate-50/90 border-slate-200'
              : isSepia
              ? 'bg-[#f4ebd9]/90 border-[#dfd0bc]'
              : 'bg-stone-950/90 border-stone-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
              isSepia ? 'bg-[#14532d]/10 text-[#14532d] border-[#14532d]/20' : 'bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 border-emerald-600/20'
            }`}>
              <HardDriveDownload className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base sm:text-lg">
                  {isArabic ? 'تحميل السور للتلاوة بدون إنترنت' : 'Download Surahs for Offline'}
                </h2>
                {isOnline ? (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <Wifi className="w-3 h-3" />
                    <span>{isArabic ? 'متصل' : 'Online'}</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    <WifiOff className="w-3 h-3" />
                    <span>{isArabic ? 'غير متصل' : 'Offline'}</span>
                  </span>
                )}
              </div>
              <p className={`text-xs ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                {isArabic
                  ? 'احفظ النصوص الصوتية والتفاسير في ذاكرة جهازك للعمل في أي وقت دون اتصال'
                  : 'Explicitly cache Surah audio, text, and translations for seamless offline access'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isDownloading || isBatchDownloading}
            className={`p-2 rounded-xl border transition-colors cursor-pointer disabled:opacity-40 ${
              isLight
                ? 'hover:bg-slate-200 border-slate-200 text-slate-500'
                : isSepia
                ? 'hover:bg-[#f1e5d2] border-[#cfb895] text-[#634f43]'
                : 'hover:bg-stone-800 border-stone-700 text-stone-400'
            }`}
            title={isArabic ? 'إغلاق' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation (Single Surah vs. Batch Collections) */}
        <div
          className={`px-4 sm:px-5 pt-3 border-b flex items-center justify-between ${
            isLight
              ? 'bg-slate-100/50 border-slate-200'
              : isSepia
              ? 'bg-[#f1e5d2]/60 border-[#dfd0bc]'
              : 'bg-stone-950/50 border-stone-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('single')}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-bold transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
                activeTab === 'single'
                  ? isSepia
                    ? 'border-[#14532d] text-[#14532d] bg-[#fbf7ee] shadow-xs'
                    : 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-white dark:bg-stone-900 shadow-xs'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{isArabic ? 'سورة مفردة محددة' : 'Single Surah'}</span>
            </button>

            <button
              onClick={() => setActiveTab('batch')}
              className={`px-3.5 py-2 rounded-t-xl text-xs font-bold transition-all flex items-center gap-2 border-b-2 cursor-pointer ${
                activeTab === 'batch'
                  ? isSepia
                    ? 'border-[#14532d] text-[#14532d] bg-[#fbf7ee] shadow-xs'
                    : 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-white dark:bg-stone-900 shadow-xs'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>{isArabic ? 'حزم وباقات جماعية (جزء عمّ، المعوذات)' : 'Batch Packs (Juz Amma, Quls)'}</span>
            </button>
          </div>

          {storageOverview && (
            <div className="text-[11px] font-mono opacity-70 hidden sm:flex items-center gap-1.5 pb-2">
              <Database className="w-3 h-3 text-emerald-500" />
              <span>{storageOverview.totalCachedSurahs}/114 Surahs</span>
              <span>•</span>
              <span>{storageOverview.estimatedSizeMB} MB</span>
            </div>
          )}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Notifications / Alerts */}
          {actionSuccessMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center justify-between gap-2 animate-in fade-in">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{actionSuccessMessage}</span>
              </div>
              {onSelectSurah && activeSurah.number !== currentSurah.number && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectSurah(activeSurah);
                    onClose();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] flex items-center gap-1 shrink-0 hover:bg-emerald-500 cursor-pointer"
                >
                  <span>{isArabic ? 'فتح في القارئ' : 'Open in Reader'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs font-medium flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: SINGLE SURAH DOWNLOAD */}
          {activeTab === 'single' && (
            <div className="space-y-4">
              {/* Surah Switcher Bar */}
              <div
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 relative ${
                  isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#ede3d5] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
                }`}
              >
                <button
                  onClick={handlePrevSurah}
                  className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  title="Previous Surah"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex-1 text-center relative">
                  <button
                    onClick={() => setSurahDropdownOpen(!surahDropdownOpen)}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-xl font-bold text-sm hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold">
                      {activeSurah.number}
                    </span>
                    <span>{isArabic ? `سورة ${activeSurah.name}` : `${activeSurah.number}. ${activeSurah.englishName}`}</span>
                    <span className="text-xs opacity-60">({activeSurah.numberOfAyahs} {isArabic ? 'آية' : 'ayahs'})</span>
                    <Sliders className="w-3 h-3 opacity-60" />
                  </button>

                  {/* Dropdown for quick Surah pick */}
                  {surahDropdownOpen && (
                    <div
                      className={`fixed inset-x-4 top-36 sm:absolute sm:inset-x-auto sm:top-full sm:left-1/2 sm:-translate-x-1/2 sm:mt-2 sm:w-80 rounded-2xl shadow-2xl border z-50 p-2 text-left animate-in fade-in zoom-in-95 ${
                        isLight ? 'bg-white border-slate-200 shadow-slate-300' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-750 shadow-black'
                      }`}
                      dir={isArabic ? 'rtl' : 'ltr'}
                    >
                      <div className="relative mb-2">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
                        <input
                          type="text"
                          placeholder={isArabic ? 'ابحث عن سورة بالاسم أو الرقم...' : 'Search Surah by name or number...'}
                          value={surahSearchQuery}
                          onChange={(e) => setSurahSearchQuery(e.target.value)}
                          className={`w-full pl-8 pr-3 py-1.5 rounded-xl text-xs border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                            isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
                          }`}
                          autoFocus
                        />
                      </div>

                      <div className="max-h-56 overflow-y-auto space-y-0.5">
                        {filteredSurahsList.slice(0, 40).map((s) => (
                          <button
                            key={s.number}
                            onClick={() => {
                              setActiveSurah(s);
                              setSurahDropdownOpen(false);
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              s.number === activeSurah.number
                                ? 'bg-emerald-600 text-white font-bold'
                                : isLight
                                ? 'hover:bg-slate-100 text-slate-700'
                                : isSepia
                                ? 'hover:bg-[#eae0d0] text-[#2d2319]'
                                : 'hover:bg-stone-800 text-stone-300'
                            }`}
                          >
                            <span className="font-semibold">{s.number}. {s.englishName}</span>
                            <span className="font-arabic">{s.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleNextSurah}
                  className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  title="Next Surah"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Status & Cache Diagnostic Banner */}
              <div
                className={`p-4 rounded-2xl border transition-all ${
                  status.isCached
                    ? isLight
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : isSepia
                      ? 'bg-[#e5edd8] border-[#bcd8a5] text-[#244214]'
                      : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
                    : isLight
                    ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                    : isSepia
                    ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#5d4d3e]'
                    : 'bg-stone-950/80 border-stone-800 text-stone-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {status.isCached ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Radio className="w-5 h-5 text-amber-500 shrink-0" />
                    )}
                    <div>
                      <h3 className="font-bold text-sm">
                        {status.isCached
                          ? isArabic
                            ? `سورة ${activeSurah.name} جاهزة بالكامل بدون إنترنت`
                            : `Surah ${activeSurah.englishName} is Fully Cached Offline`
                          : isArabic
                          ? `سورة ${activeSurah.name} غير محفوظة بالكامل`
                          : `Surah ${activeSurah.englishName} is Partially or Not Cached`}
                      </h3>
                      <p className="text-[11px] opacity-80">
                        {status.isCached
                          ? isArabic
                            ? 'يمكنك قراءة الآيات والاستماع للتلاوة حتى عند انقطاع الإنترنت التام.'
                            : 'Audio and text are stored on this device for instant offline playback.'
                          : isArabic
                          ? 'قم بتحميل الملفات لتتمكن من التلاوة والاستماع أثناء السفر أو ضعف الشبكة.'
                          : 'Download to ensure seamless reading and listening during unstable connectivity.'}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg border bg-black/5 dark:bg-white/5 border-inherit">
                    {percentAudioCached}% {isArabic ? 'صوت' : 'Audio'}
                  </span>
                </div>

                {/* Progress Mini Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-black/5 dark:bg-white/5">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-teal-600" />
                      <span>{isArabic ? 'نص السورة والترجمة:' : 'Text & Translation:'}</span>
                    </span>
                    <span className="font-bold">
                      {status.isDataCached ? (
                        <span className="text-emerald-600 dark:text-emerald-400">✓ {isArabic ? 'محفوظ' : 'Cached'}</span>
                      ) : (
                        <span className="text-rose-500">✗ {isArabic ? 'غير متوفر' : 'Not cached'}</span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-xl bg-black/5 dark:bg-white/5">
                    <span className="flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                      <span>{isArabic ? 'التلاوة الصوتية:' : 'Audio Recitation:'}</span>
                    </span>
                    <span className="font-bold font-mono">
                      {status.audioCachedCount} / {activeSurah.numberOfAyahs} {isArabic ? 'آية' : 'ayahs'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Reciter & Translation Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Reciter Picker */}
                <div
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isLight ? 'bg-slate-50/70 border-slate-200' : isSepia ? 'bg-[#ede3d5]/70 border-[#dfd3c3]' : 'bg-stone-950/70 border-stone-800'
                  }`}
                >
                  <label className="text-xs font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Headphones className="w-3.5 h-3.5 text-emerald-600" />
                      {isArabic ? 'قارئ التلاوة للتحميل:' : 'Reciter for Download:'}
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                      {downloadReciter.subfolder}
                    </span>
                  </label>

                  <select
                    value={downloadReciter.id}
                    onChange={(e) => {
                      const rec = RECITERS.find((r) => r.id === e.target.value);
                      if (rec) setDownloadReciter(rec);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs border font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer ${
                      isLight ? 'bg-white border-slate-300 text-slate-800' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]' : 'bg-stone-900 border-stone-700 text-stone-100'
                    }`}
                  >
                    {filteredReciters.map((rec) => (
                      <option key={rec.id} value={rec.id}>
                        {rec.name} {rec.arabicName ? `(${rec.arabicName})` : ''} {rec.style ? `— ${rec.style}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Translation Picker */}
                <div
                  className={`p-3.5 rounded-2xl border space-y-2 ${
                    isLight ? 'bg-slate-50/70 border-slate-200' : isSepia ? 'bg-[#ede3d5]/70 border-[#dfd3c3]' : 'bg-stone-950/70 border-stone-800'
                  }`}
                >
                  <label className="text-xs font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-teal-600" />
                      {isArabic ? 'الترجمة والتفسير:' : 'Translation Edition:'}
                    </span>
                    <span className="text-[10px] font-mono opacity-60">{downloadTranslation.id}</span>
                  </label>

                  <select
                    value={downloadTranslation.id}
                    onChange={(e) => {
                      const tr = TRANSLATION_EDITIONS.find((t) => t.id === e.target.value);
                      if (tr) setDownloadTranslation(tr);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs border font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer ${
                      isLight ? 'bg-white border-slate-300 text-slate-800' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]' : 'bg-stone-900 border-stone-700 text-stone-100'
                    }`}
                  >
                    {TRANSLATION_EDITIONS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name} ({tr.language})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Granular Download Options */}
              <div
                className={`p-3.5 rounded-2xl border space-y-2.5 ${
                  isLight ? 'bg-slate-50/70 border-slate-200' : isSepia ? 'bg-[#ede3d5]/70 border-[#dfd3c3]' : 'bg-stone-950/70 border-stone-800'
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider opacity-70">
                  {isArabic ? 'محتويات الحزمة للتحميل:' : 'Included In Download Package:'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className="flex items-center gap-2 p-2 rounded-xl border border-inherit cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeAudio}
                      onChange={(e) => setIncludeAudio(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="text-xs font-medium">
                      <div>{isArabic ? 'التلاوة الصوتية' : 'Verse Audio'}</div>
                      <div className="text-[10px] opacity-60 font-mono">~{audioEstimatedSizeMB} MB</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl border border-inherit cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeTextAndTafsir}
                      onChange={(e) => setIncludeTextAndTafsir(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="text-xs font-medium">
                      <div>{isArabic ? 'النصوص والتفاسير' : 'Text & Tafsir'}</div>
                      <div className="text-[10px] opacity-60 font-mono">~{textEstimatedSizeKB} KB</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-xl border border-inherit cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeWordByWord}
                      onChange={(e) => setIncludeWordByWord(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="text-xs font-medium">
                      <div>{isArabic ? 'كلمة بكلمة' : 'Word by Word'}</div>
                      <div className="text-[10px] opacity-60 font-mono">Included</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Progress Indicator (When active) */}
              {isDownloading && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {isArabic
                          ? `جاري حفظ الآية ${currentDownloadingAyah} من ${activeSurah.numberOfAyahs}...`
                          : `Caching verse audio & text (${currentDownloadingAyah}/${activeSurah.numberOfAyahs})...`}
                      </span>
                    </span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {downloadProgress}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full overflow-hidden bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                      style={{ width: `${downloadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BATCH COLLECTIONS & PRESETS */}
          {activeTab === 'batch' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BATCH_PRESETS.map((preset) => {
                  const isSelected = selectedBatchPreset === preset.id && !isCustomRange;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSelectedBatchPreset(preset.id);
                        setIsCustomRange(false);
                      }}
                      className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/40'
                          : isLight
                          ? 'bg-slate-50 hover:bg-white border-slate-200 text-slate-800'
                          : isSepia
                          ? 'bg-[#ede3d5] hover:bg-[#eae0d0] border-[#dfd3c3] text-[#2d2319]'
                          : 'bg-stone-950 hover:bg-stone-900 border-stone-800 text-stone-200'
                      }`}
                      dir={isArabic ? 'rtl' : 'ltr'}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-xl">{preset.icon}</span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/5'
                          }`}
                        >
                          {preset.surahNumbers.length} {isArabic ? 'سورة' : 'Surahs'}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm mb-1">
                        {isArabic ? preset.arabicTitle : preset.title}
                      </h4>
                      <p
                        className={`text-[11px] leading-tight ${
                          isSelected ? 'text-emerald-100' : isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'
                        }`}
                      >
                        {isArabic ? preset.arabicDescription : preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Custom Range Picker */}
              <div
                className={`p-3.5 rounded-2xl border space-y-3 ${
                  isCustomRange
                    ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                    : isLight
                    ? 'bg-slate-50/70 border-slate-200'
                    : isSepia
                    ? 'bg-[#ede3d5]/70 border-[#dfd3c3]'
                    : 'bg-stone-950/70 border-stone-800'
                }`}
              >
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="batch_mode"
                    checked={isCustomRange}
                    onChange={() => setIsCustomRange(true)}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-bold text-xs">
                    {isArabic ? 'تحديد نطاق مخصص من السور (من سورة إلى سورة)' : 'Custom Surah Range (e.g. Surah 1 to 10)'}
                  </span>
                </label>

                {isCustomRange && (
                  <div className="grid grid-cols-2 gap-3 pt-1 animate-in fade-in">
                    <div>
                      <label className="text-[11px] font-bold block mb-1">
                        {isArabic ? 'من سورة:' : 'Start Surah:'}
                      </label>
                      <select
                        value={customRangeStart}
                        onChange={(e) => setCustomRangeStart(parseInt(e.target.value, 10))}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-xs border font-semibold ${
                          isLight ? 'bg-white border-slate-300' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-700'
                        }`}
                      >
                        {SURAH_LIST.map((s) => (
                          <option key={s.number} value={s.number}>
                            {s.number}. {s.englishName} ({s.name})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold block mb-1">
                        {isArabic ? 'إلى سورة:' : 'End Surah:'}
                      </label>
                      <select
                        value={customRangeEnd}
                        onChange={(e) => setCustomRangeEnd(parseInt(e.target.value, 10))}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-xs border font-semibold ${
                          isLight ? 'bg-white border-slate-300' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-700'
                        }`}
                      >
                        {SURAH_LIST.map((s) => (
                          <option key={s.number} value={s.number}>
                            {s.number}. {s.englishName} ({s.name})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Batch Download Active Progress Bar */}
              {isBatchDownloading && batchProgress && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2.5 animate-in fade-in">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{batchProgress.statusText}</span>
                    </span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {batchProgress.overallPercent}%
                    </span>
                  </div>

                  <div className="w-full h-3 rounded-full overflow-hidden bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                      style={{ width: `${batchProgress.overallPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono opacity-80 pt-1">
                    <span>
                      {isArabic ? 'السورة الحالية:' : 'Current Surah:'} {batchProgress.currentSurahIndex}/{batchProgress.totalSurahs}
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelBatchDownload}
                      className="text-rose-500 hover:underline font-bold cursor-pointer"
                    >
                      {isArabic ? 'إيقاف التحميل' : 'Pause / Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Device Storage Footer Card */}
          <div
            className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
              isLight
                ? 'bg-slate-50 border-slate-200 text-slate-600'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#5d4d3e]'
                : 'bg-stone-950 border-stone-800 text-stone-400'
            }`}
          >
            <div className="flex items-center justify-between font-medium">
              <span className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {isArabic ? 'حجم الذاكرة المستهلكة في المتصفح:' : 'Total Storage Footprint:'}
              </span>
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {storageOverview?.estimatedSizeMB || '0.0'} MB ({storageOverview?.totalCachedSurahs || 0} / 114 Surahs)
              </span>
            </div>

            <div className="flex items-center justify-between font-medium">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {isArabic ? 'محرك Service Worker للعمل دون إنترنت:' : 'Service Worker Offline Cache Engine:'}
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {isServiceWorkerReady ? (isArabic ? 'نشط ويعمل' : 'Active & Ready') : (isArabic ? 'مدعوم عبر CacheStorage' : 'CacheStorage Active')}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div
          className={`p-4 sm:p-5 border-t flex flex-wrap items-center justify-between gap-3 ${
            isLight
              ? 'bg-slate-50/90 border-slate-200'
              : isSepia
              ? 'bg-[#f4ebd9]/90 border-[#dfd0bc]'
              : 'bg-stone-950/90 border-stone-800'
          }`}
        >
          {/* Clear Cache Button */}
          <div>
            {activeTab === 'single' && (status.isCached || status.isDataCached || status.audioCachedCount > 0) && (
              <button
                type="button"
                onClick={handleRemoveSurahCache}
                disabled={isDownloading || isBatchDownloading}
                className="px-3.5 py-2 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isArabic ? 'مسح هذه السورة' : 'Clear This Surah'}</span>
              </button>
            )}

            {activeTab === 'batch' && storageOverview && storageOverview.totalCachedSurahs > 0 && (
              <button
                type="button"
                onClick={handleClearAllCaches}
                disabled={isDownloading || isBatchDownloading}
                className="px-3.5 py-2 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isArabic ? 'مسح كافة التخزينات' : 'Clear All Offline Data'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isDownloading || isBatchDownloading}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700'
                  : isSepia
                  ? 'bg-[#f1e5d2] hover:bg-[#e5d5bc] border-[#cfb895] text-[#2b1f17]'
                  : 'bg-stone-800 hover:bg-stone-700 border-stone-700 text-stone-200'
              }`}
            >
              {isArabic ? 'إغلاق' : 'Close'}
            </button>

            {activeTab === 'single' ? (
              <button
                type="button"
                onClick={handleStartDownload}
                disabled={isDownloading || isBatchDownloading || (!includeAudio && !includeTextAndTafsir)}
                className={`px-5 py-2 rounded-xl text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
                  isSepia ? 'bg-[#14532d] hover:bg-[#15803d]' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                }`}
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isArabic ? `جاري التحميل (${downloadProgress}%)...` : `Downloading (${downloadProgress}%)...`}</span>
                  </>
                ) : status.isCached ? (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>{isArabic ? 'تحديث السورة' : 'Update & Re-Download'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{isArabic ? 'تحميل السورة الآن' : 'Download This Surah'}</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartBatchDownload}
                disabled={isDownloading || isBatchDownloading}
                className={`px-5 py-2 rounded-xl text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 ${
                  isSepia ? 'bg-[#14532d] hover:bg-[#15803d]' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                }`}
              >
                {isBatchDownloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isArabic ? 'جاري تحميل الباقة...' : 'Downloading Batch...'}</span>
                  </>
                ) : (
                  <>
                    <Package className="w-4 h-4" />
                    <span>{isArabic ? 'بدء تحميل الباقة المحددة' : 'Download Selected Pack'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
