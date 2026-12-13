import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Wifi, 
  WifiOff, 
  Database, 
  HardDrive, 
  Headphones, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  DownloadCloud, 
  Sliders, 
  Info,
  ChevronDown,
  FileText
} from 'lucide-react';
import { SurahMeta } from '../types';
import { SURAH_LIST } from '../data/quranMetadata';
import { 
  getExtendedStorageOverview, 
  checkSurahOfflineStatus, 
  ExtendedStorageOverview, 
  SurahOfflineStatus,
  downloadSurahForOffline
} from '../utils/offlineManager';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface OfflineStatusBadgeProps {
  currentSurah: SurahMeta;
  onOpenSettings?: () => void;
  onOpenDownloadModal?: () => void;
  selectedReciterSubfolder?: string;
  selectedEdition?: string;
}

export const OfflineStatusBadge: React.FC<OfflineStatusBadgeProps> = ({
  currentSurah,
  onOpenSettings,
  onOpenDownloadModal,
  selectedReciterSubfolder = 'Alafasy_128kbps',
  selectedEdition = 'en.sahih'
}) => {
  const { isArabic } = useLanguage();
  const { isLight, isSepia } = useTheme();

  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isOpen, setIsOpen] = useState(false);
  const [storageData, setStorageData] = useState<ExtendedStorageOverview | null>(null);
  const [surahStatus, setSurahStatus] = useState<SurahOfflineStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [isDownloadingCurrent, setIsDownloadingCurrent] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);

  const popoverRef = useRef<HTMLDivElement>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Function to refresh storage audit
  const refreshStorageAudit = useCallback(async () => {
    setIsLoadingStatus(true);
    try {
      const [overview, currentStatus] = await Promise.all([
        getExtendedStorageOverview(SURAH_LIST),
        checkSurahOfflineStatus(
          currentSurah.number, 
          currentSurah.numberOfAyahs, 
          selectedReciterSubfolder, 
          selectedEdition
        )
      ]);
      setStorageData(overview);
      setSurahStatus(currentStatus);
    } catch (err) {
      console.warn('Failed to audit offline storage:', err);
    } finally {
      setIsLoadingStatus(false);
    }
  }, [currentSurah.number, currentSurah.numberOfAyahs, selectedReciterSubfolder, selectedEdition]);

  // Network state listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setJustReconnected(true);
      refreshStorageAudit();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = setTimeout(() => setJustReconnected(false), 4000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      refreshStorageAudit();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial audit
    refreshStorageAudit();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, [refreshStorageAudit]);

  // Re-check current surah when surah or edition/reciter changes
  useEffect(() => {
    checkSurahOfflineStatus(
      currentSurah.number, 
      currentSurah.numberOfAyahs, 
      selectedReciterSubfolder, 
      selectedEdition
    ).then((status) => {
      setSurahStatus(status);
    });
  }, [currentSurah.number, currentSurah.numberOfAyahs, selectedReciterSubfolder, selectedEdition]);

  // Close popover on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleDownloadCurrentSurah = async () => {
    if (!isOnline) return;
    setIsDownloadingCurrent(true);
    try {
      await downloadSurahForOffline(
        currentSurah.number,
        currentSurah.numberOfAyahs,
        selectedReciterSubfolder,
        selectedEdition
      );
      await refreshStorageAudit();
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsDownloadingCurrent(false);
    }
  };

  const cachedSurahsCount = storageData?.totalCachedSurahs || 0;
  const cachedAudioCount = storageData?.totalCachedAudioFiles || 0;
  const isCurrentSurahReady = Boolean(surahStatus?.isDataCached);
  const isCurrentAudioReady = Boolean((surahStatus?.audioCachedCount || 0) >= (currentSurah.numberOfAyahs || 1));

  return (
    <div className="relative inline-block" ref={popoverRef}>
      {/* Network Status Trigger Badge */}
      <button
        id="offline-status-navbar-badge"
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) refreshStorageAudit();
        }}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold transition-all cursor-pointer border select-none whitespace-nowrap shrink-0 ${
          !isOnline
            ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-500/40'
            : justReconnected
            ? 'bg-emerald-500/15 text-[#14532d] dark:text-emerald-300 border-[#14532d]/30'
            : isLight
            ? 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200'
            : isSepia
            ? 'bg-[#f1e7d8] hover:bg-[#e8dcc8] text-[#634f43] border-[#cfb895]'
            : 'bg-stone-900 hover:bg-stone-800 text-stone-300 border-stone-800'
        }`}
        title={
          !isOnline
            ? isArabic
              ? `وضع عدم الاتصال: ${cachedSurahsCount} سور محفوظة في الذاكرة`
              : `Offline Mode: ${cachedSurahsCount} Surahs available from cache`
            : isArabic
            ? `متصل بالإنترنت: انقر لفحص توفر السور والترجمات بدون إنترنت`
            : `Online: Click to view offline availability of cached translations & audio`
        }
        aria-expanded={isOpen}
        aria-label={!isOnline ? (isArabic ? 'حالة عدم الاتصال' : 'Offline Status') : (isArabic ? 'حالة الشبكة' : 'Network Status')}
      >
        {!isOnline ? (
          <>
            <WifiOff className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span className="hidden 2xl:inline">
              {isArabic 
                ? (cachedSurahsCount > 0 ? `بدون إنترنت (${cachedSurahsCount})` : 'بدون إنترنت') 
                : (cachedSurahsCount > 0 ? `Offline (${cachedSurahsCount})` : 'Offline')}
            </span>
          </>
        ) : justReconnected ? (
          <>
            <Wifi className="w-3.5 h-3.5 text-[#14532d] dark:text-emerald-400" />
            <span className="hidden 2xl:inline font-semibold">
              {isArabic ? 'عاد الاتصال' : 'Back Online'}
            </span>
          </>
        ) : (
          <>
            <Wifi className={`w-3.5 h-3.5 ${
              cachedSurahsCount > 0
                ? 'text-[#14532d] dark:text-emerald-400'
                : isSepia
                ? 'text-[#9e6f21]'
                : 'text-slate-500 dark:text-stone-400'
            }`} />
            <span className="hidden 2xl:inline text-[11px] font-medium">
              {cachedSurahsCount > 0 
                ? (isArabic ? `${cachedSurahsCount} محفوظة` : `${cachedSurahsCount} Cached`) 
                : (isArabic ? 'متصل' : 'Online')}
            </span>
          </>
        )}
        <ChevronDown className={`w-3 h-3 transition-transform hidden 2xl:block ${isOpen ? 'rotate-180' : ''} opacity-60`} />
      </button>

      {/* Flyout Popover */}
      {isOpen && (
        <div 
          className={`fixed inset-x-3 top-16 sm:inset-x-auto sm:top-auto sm:absolute z-50 sm:mt-2 sm:w-96 rounded-2xl shadow-2xl border p-4 text-xs transition-all max-h-[78dvh] overflow-y-auto ${
            isArabic ? 'sm:left-0' : 'sm:right-0'
          } ${
            isLight
              ? 'bg-white border-slate-200 text-slate-800 shadow-slate-200/50'
              : isSepia
              ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319] shadow-[#dfd3c3]/50'
              : 'bg-stone-900 border-stone-750 text-stone-200 shadow-black/80'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-inherit/60">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg ${
                !isOnline 
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400' 
                  : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
              }`}>
                {!isOnline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
              </div>
              <div>
                <h4 className="font-bold text-sm">
                  {isArabic ? 'حالة الاتصال والذاكرة المؤقتة' : 'Offline & Network Status'}
                </h4>
                <p className="text-[11px] opacity-75">
                  {!isOnline 
                    ? (isArabic ? 'أنت غير متصل بالإنترنت حالياً' : 'Browser is currently disconnected') 
                    : (isArabic ? 'متصل بالإنترنت بشكل طبيعي' : 'Connected to the internet')}
                </p>
              </div>
            </div>

            <button
              onClick={refreshStorageAudit}
              disabled={isLoadingStatus}
              className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors opacity-70 hover:opacity-100 cursor-pointer"
              title={isArabic ? 'تحديث الفحص' : 'Refresh Cache Audit'}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStatus ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Active Disconnection Notice */}
          {!isOnline && (
            <div className="mt-3 p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{isArabic ? 'وضع القراءة بدون اتصال' : 'Operating in Offline Mode'}</span>
              </div>
              <p className="text-[11px] opacity-90 leading-relaxed">
                {isArabic
                  ? 'يمكنك تلاوة السور وقراءة الترجمات المحفوظة مسبقاً في ذاكرة جهازك دون الحاجة لشبكة الإنترنت.'
                  : 'You can continue reading and listening to Surahs that have been previously cached on this device.'}
              </p>
            </div>
          )}

          {/* Current Surah Offline Status Card */}
          <div className={`mt-3 p-3 rounded-xl border ${
            isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#ede3d5] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
                <span>{isArabic ? `السورة الحالية: ${currentSurah.name}` : `Active Surah: ${currentSurah.englishName}`}</span>
              </span>
              <span className="text-[10px] opacity-75 font-mono">
                {currentSurah.numberOfAyahs} {isArabic ? 'آية' : 'Ayahs'}
              </span>
            </div>

            {/* Sub-item: Text & Translation status */}
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between py-1 border-b border-inherit/40">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-500" />
                  <span>{isArabic ? 'النص القرآني والترجمة' : 'Text & Translation'}</span>
                </div>
                {isCurrentSurahReady ? (
                  <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'جاهز بالذاكرة' : 'Cached'}</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'يحتاج إنترنت' : 'Needs Internet'}</span>
                  </span>
                )}
              </div>

              {/* Sub-item: Audio recitation status */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-sky-500" />
                  <span>{isArabic ? 'التلاوة الصوتية' : 'Audio Recitation'}</span>
                </div>
                {isCurrentAudioReady ? (
                  <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isArabic ? `مكتمل (${surahStatus?.audioCachedCount}/${currentSurah.numberOfAyahs})` : `Full (${surahStatus?.audioCachedCount}/${currentSurah.numberOfAyahs})`}</span>
                  </span>
                ) : (surahStatus?.audioCachedCount || 0) > 0 ? (
                  <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <Info className="w-3.5 h-3.5" />
                    <span>{isArabic ? `جزئي (${surahStatus?.audioCachedCount}/${currentSurah.numberOfAyahs})` : `Partial (${surahStatus?.audioCachedCount}/${currentSurah.numberOfAyahs})`}</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 font-semibold text-rose-500">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'غير محمل' : 'Not Cached'}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Quick Download button if online and not fully cached */}
            {isOnline && (!isCurrentSurahReady || !isCurrentAudioReady) && (
              <button
                type="button"
                onClick={handleDownloadCurrentSurah}
                disabled={isDownloadingCurrent}
                className="w-full mt-2.5 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <DownloadCloud className={`w-3.5 h-3.5 ${isDownloadingCurrent ? 'animate-bounce' : ''}`} />
                <span>
                  {isDownloadingCurrent 
                    ? (isArabic ? 'جاري التحميل للذاكرة...' : 'Downloading to Cache...') 
                    : (isArabic ? 'حفظ هذه السورة للتلاوة بدون إنترنت' : 'Cache This Surah for Offline Use')}
                </span>
              </button>
            )}
          </div>

          {/* Overall Offline Storage Overview */}
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isArabic ? 'إجمالي المحتوى المحفوظ بالجهاز' : 'Device Offline Cache'}</span>
              </span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {storageData?.estimatedSizeMB || '0.0'} MB
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
              <div className={`p-2 rounded-lg border ${
                isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#ede3d5] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
              }`}>
                <div className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                  {cachedSurahsCount} / 114
                </div>
                <div className="opacity-75 text-[10px]">
                  {isArabic ? 'سور محفوظة' : 'Surahs Cached'}
                </div>
              </div>

              <div className={`p-2 rounded-lg border ${
                isLight ? 'bg-slate-50 border-slate-200' : isSepia ? 'bg-[#ede3d5] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
              }`}>
                <div className="font-bold text-sm text-sky-600 dark:text-sky-400">
                  {cachedAudioCount}
                </div>
                <div className="opacity-75 text-[10px]">
                  {isArabic ? 'ملفات صوتية' : 'Audio Ayahs'}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-3 pt-3 border-t border-inherit/60 flex items-center justify-between gap-2">
            {(onOpenDownloadModal || onOpenSettings) && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  if (onOpenDownloadModal) {
                    onOpenDownloadModal();
                  } else if (onOpenSettings) {
                    onOpenSettings();
                  }
                }}
                className={`w-full py-1.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isLight 
                    ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950' 
                    : isSepia
                    ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]'
                    : 'bg-emerald-950/40 hover:bg-emerald-900/60 border-emerald-500/40 text-emerald-300'
                }`}
              >
                <Sliders className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{isArabic ? 'إدارة التخزين وتنزيل السور' : 'Manage Offline Downloads'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
