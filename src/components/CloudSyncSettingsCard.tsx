import React, { useState } from 'react';
import { 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  Check, 
  AlertCircle, 
  UploadCloud, 
  DownloadCloud, 
  Bookmark, 
  BookOpen, 
  Calendar, 
  ShieldCheck, 
  Sparkles,
  Smartphone,
  Laptop
} from 'lucide-react';
import { useCloudSync } from '../context/CloudSyncContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { BookmarkItem } from '../types';

interface CloudSyncSettingsCardProps {
  bookmarksCount: number;
  notesCount: number;
  readingHistoryCount: number;
  khatamTitle?: string;
}

export const CloudSyncSettingsCard: React.FC<CloudSyncSettingsCardProps> = ({
  bookmarksCount,
  notesCount,
  readingHistoryCount,
  khatamTitle
}) => {
  const { 
    isCloudSyncEnabled, 
    toggleCloudSync, 
    syncStatus, 
    lastSyncedAt, 
    syncError, 
    syncUserId, 
    manualSyncNow, 
    restoreFromCloud 
  } = useCloudSync();

  const { isArabic } = useLanguage();
  const { isLight, isSepia } = useTheme();

  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleManualUpload = async () => {
    setIsManualSyncing(true);
    setActionMessage(null);
    const success = await manualSyncNow();
    setIsManualSyncing(false);
    if (success) {
      setActionMessage({
        text: isArabic ? 'تم رفع ومزامنة بياناتك مع السحابة بنجاح!' : 'Successfully uploaded and synced with Firestore Cloud!',
        type: 'success'
      });
      setTimeout(() => setActionMessage(null), 4000);
    } else {
      setActionMessage({
        text: isArabic ? 'تعذر إتمام المزامنة السحابية. يرجى التحقق من الاتصال.' : 'Failed to sync with cloud. Please check network connection.',
        type: 'error'
      });
    }
  };

  const handleRestoreDownload = async () => {
    setIsRestoring(true);
    setActionMessage(null);
    const data = await restoreFromCloud();
    setIsRestoring(false);
    if (data) {
      setActionMessage({
        text: isArabic ? 'تم استرجاع ومطابقة كافة البيانات من السحابة بنجاح!' : 'Successfully restored all Quran study data from Firestore Cloud!',
        type: 'success'
      });
      setTimeout(() => setActionMessage(null), 4000);
    } else {
      setActionMessage({
        text: isArabic ? 'لم يتم العثور على نسخة سحابية سابقة لهذا الحساب.' : 'No previous cloud backup found for this session.',
        type: 'error'
      });
      setTimeout(() => setActionMessage(null), 4000);
    }
  };

  return (
    <div className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-4 ${
      isCloudSyncEnabled
        ? isLight
          ? 'bg-emerald-50/60 border-emerald-300/80 shadow-xs'
          : isSepia
          ? 'bg-[#edf5e6]/60 border-[#bcd8a5]'
          : 'bg-emerald-950/20 border-emerald-900/60'
        : isLight
        ? 'bg-slate-50 border-slate-200'
        : isSepia
        ? 'bg-[#f4ece1] border-[#dfd3c3]'
        : 'bg-stone-950 border-stone-800'
    }`}>
      {/* Top Header & Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-xl shrink-0 ${
            isCloudSyncEnabled
              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
              : 'bg-stone-500/10 text-stone-400'
          }`}>
            {isCloudSyncEnabled ? (
              <Cloud className="w-5 h-5" />
            ) : (
              <CloudOff className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <span>{isArabic ? 'المزامنة السحابية (Firebase Cloud Sync)' : 'Firebase Firestore Cloud Sync'}</span>
              </h4>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                isCloudSyncEnabled
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : 'bg-stone-500/15 text-stone-500'
              }`}>
                {isCloudSyncEnabled ? (isArabic ? 'مفعل • نشط' : 'ENABLED') : (isArabic ? 'معطل' : 'DISABLED')}
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
              {isArabic 
                ? 'حفظ ومزامنة تلقائية فورية للإشارات المرجعية، الخواطر التفسيرية، سجل القراءة، وإنجاز خطة الختمة عبر سحابة Google Firebase Firestore.'
                : 'Automatically persist & synchronize bookmarks, personal reflection notes, reading history, and Khatam milestones across all your devices using Firebase Firestore.'}
            </p>
          </div>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <button
            onClick={toggleCloudSync}
            role="switch"
            aria-checked={isCloudSyncEnabled}
            aria-label={isArabic ? 'تبديل المزامنة السحابية' : 'Toggle Cloud Sync'}
            className={`w-14 h-7 rounded-full transition-colors relative p-0.5 cursor-pointer flex items-center ${
              isCloudSyncEnabled 
                ? 'bg-emerald-600 justify-end' 
                : isLight ? 'bg-slate-300 justify-start' : isSepia ? 'bg-[#cfc1b0] justify-start' : 'bg-stone-800 justify-start'
            }`}
          >
            <div className="w-6 h-6 rounded-full bg-white transition-transform shadow-md flex items-center justify-center">
              {isCloudSyncEnabled ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
              ) : (
                <CloudOff className="w-3.5 h-3.5 text-stone-400" />
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Sync Status Banner */}
      {isCloudSyncEnabled && (
        <div className="space-y-3 pt-1">
          {/* Active Synced Items Pill Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
              isLight ? 'bg-white/80 border-emerald-200/80' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
            }`}>
              <Bookmark className="w-4 h-4 text-emerald-500 shrink-0" />
              <div className="truncate">
                <div className="font-bold text-[11px]">{bookmarksCount} {isArabic ? 'إشارة' : 'Bookmarks'}</div>
                <div className="text-[10px] opacity-75">{notesCount} {isArabic ? 'خواطر' : 'notes'}</div>
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
              isLight ? 'bg-white/80 border-emerald-200/80' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
            }`}>
              <BookOpen className="w-4 h-4 text-teal-500 shrink-0" />
              <div className="truncate">
                <div className="font-bold text-[11px]">{readingHistoryCount} {isArabic ? 'سجل تلاوة' : 'Reading Logs'}</div>
                <div className="text-[10px] opacity-75">{isArabic ? 'تقدم السور' : 'Surah Progress'}</div>
              </div>
            </div>

            <div className={`p-2.5 rounded-xl border flex items-center gap-2 col-span-2 sm:col-span-1 ${
              isLight ? 'bg-white/80 border-emerald-200/80' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-900 border-stone-800'
            }`}>
              <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
              <div className="truncate">
                <div className="font-bold text-[11px] truncate">{khatamTitle || (isArabic ? 'خطة الختمة' : 'Khatam Plan')}</div>
                <div className="text-[10px] opacity-75">{isArabic ? 'الأهداف والأرشيف' : 'Pace & Archives'}</div>
              </div>
            </div>
          </div>

          {/* Device Sync Indicator & Last Sync Info */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-inherit/60">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className={`text-[11px] ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-300'}`}>
                {lastSyncedAt ? (
                  <span>
                    {isArabic ? 'آخر مزامنة ناجحة:' : 'Last Synced:'} <strong className="font-mono text-emerald-600 dark:text-emerald-400">{lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</strong>
                  </span>
                ) : (
                  <span>{isArabic ? 'جاهز للمزامنة الفورية' : 'Ready for auto-sync'}</span>
                )}
              </span>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleManualUpload}
                disabled={isManualSyncing}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                title={isArabic ? 'رفع البيانات وتحديث السحابة الآن' : 'Push local data to Cloud Firestore now'}
              >
                <UploadCloud className={`w-3.5 h-3.5 ${isManualSyncing ? 'animate-bounce' : ''}`} />
                <span>{isManualSyncing ? (isArabic ? 'جاري الرفع...' : 'Syncing...') : (isArabic ? 'مزامنة الآن' : 'Sync Now')}</span>
              </button>

              <button
                type="button"
                onClick={handleRestoreDownload}
                disabled={isRestoring}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50 ${
                  isLight ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700' : isSepia ? 'bg-[#faf6ee] hover:bg-[#eae0d0] border-[#dfd3c3] text-[#2d2319]' : 'bg-stone-900 hover:bg-stone-800 border-stone-700 text-stone-300'
                }`}
                title={isArabic ? 'استعادة وتنزيل البيانات من السحابة' : 'Download and restore from Cloud Firestore'}
              >
                <DownloadCloud className={`w-3.5 h-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
                <span>{isRestoring ? (isArabic ? 'جاري الاستعادة...' : 'Restoring...') : (isArabic ? 'استعادة من السحابة' : 'Restore Cloud')}</span>
              </button>
            </div>
          </div>

          {/* Action/Error Alert feedback */}
          {actionMessage && (
            <div className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 animate-fadeIn ${
              actionMessage.type === 'success'
                ? isLight ? 'bg-emerald-100/70 border-emerald-300 text-emerald-900' : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                : isLight ? 'bg-rose-50 border-rose-300 text-rose-900' : 'bg-rose-950/40 border-rose-800 text-rose-300'
            }`}>
              {actionMessage.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              )}
              <span className="font-medium">{actionMessage.text}</span>
            </div>
          )}

          {syncError && (
            <div className="p-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-medium">{syncError}</span>
            </div>
          )}

          {/* Privacy & Cross-Device note */}
          <div className="flex items-center gap-2 text-[10px] text-stone-500 dark:text-stone-400 pt-1 border-t border-inherit/40">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {isArabic 
                ? 'بياناتك مشفرة ومحمية بقواعد أمان Firestore الحصرية لجلسة المستخدم الخاصة بك.'
                : 'Your study logs are end-to-end isolated with secure Firestore security rules scoped to your account.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
