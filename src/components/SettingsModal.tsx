import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Sliders, 
  Type, 
  Volume2, 
  Globe, 
  Sparkles, 
  RotateCcw, 
  Sun, 
  Moon, 
  BookOpen, 
  Check, 
  Target, 
  Flame, 
  Languages, 
  Eye, 
  EyeOff, 
  Brain,
  Download,
  Upload,
  FileText,
  FileSpreadsheet,
  Database,
  Wifi,
  WifiOff,
  HardDriveDownload,
  ShieldCheck,
  Bookmark,
  Calendar,
  AlertCircle,
  FileUp,
  RefreshCw,
  Layers,
  FileCheck,
  Trash2,
  CheckCircle2,
  FolderDown,
  Search,
  FileDown,
  Columns2,
  ArrowLeftRight,
  GitCompare,
  Split,
  Shuffle,
  Clock,
  Sunrise,
  Sunset,
  Laptop,
  CalendarClock,
  HelpCircle,
  Bell,
  CheckSquare,
  Square,
  Radio,
  HardDrive,
  Gauge,
  Server,
  Activity,
  StopCircle,
  FolderCheck,
  CheckCheck,
  Filter,
  Info
} from 'lucide-react';
import { TRANSLATION_EDITIONS, RECITERS, SURAH_LIST } from '../data/quranMetadata';
import { QURAN_SCRIPT_PRESETS } from '../data/scriptPresets';
import { TranslationEdition, Reciter, ThemeMode, ThemeSetting, ThemeScheduleConfig, BookmarkItem, RecentVerseItem, KhatamPlan } from '../types';
import { 
  getOfflineStorageOverview,
  getExtendedStorageOverview,
  clearAllOfflineCache, 
  downloadSurahForOffline, 
  removeSurahFromOfflineCache,
  downloadBatchSurahs,
  downloadAllSurahsText,
  deleteReciterAudioFromCache,
  clearCacheCategory,
  OfflineStorageOverview, 
  CachedSurahSummary,
  ExtendedStorageOverview,
  ReciterStorageInfo,
  SurahCacheDetailedItem,
  CacheCategoryBreakdown
} from '../utils/offlineManager';
import { useTheme } from '../context/ThemeContext';
import { useStreak, GOAL_PRESETS } from '../context/StreakContext';
import { useLanguage } from '../context/LanguageContext';
import { useReadingHistory } from '../context/ReadingHistoryContext';
import { useKhatam } from '../context/KhatamContext';
import { CloudSyncSettingsCard } from './CloudSyncSettingsCard';

// Sample verses for real-time comparison preview in Settings
const SAMPLE_COMPARISON_VERSES: Record<string, { surahEn: string; surahAr: string; ayahNum: number; arabic: string; editions: Record<string, string> }> = {
  'fatihah-1': {
    surahEn: 'Surah Al-Fatihah (1:1)',
    surahAr: 'سورة الفاتحة (١:١)',
    ayahNum: 1,
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    editions: {
      'en.sahih': 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
      'en.khattab': 'In the Name of Allah—the Most Compassionate, Most Merciful.',
      'en.yusufali': 'In the name of Allah, Most Gracious, Most Merciful.',
      'en.pickthall': 'In the name of Allah, the Beneficent, the Merciful.',
      'ar.muyassar': 'أبدأ قراءتي مستعينا باسم الله، الرحمن الذي وسعت رحمته كل شيء، الرحيم بالمؤمنين.',
      'ar.jalalayn': 'بسم الله الرحمن الرحيم: أبتدئ بتسمية الله، الرحمن المنعم بجلائل النعم، الرحيم بدقائقها.',
      'ar.saadi': 'أي: أبتدئ بكل اسم لله تعالى، لأن لفظ اسم مفرد مضاف، فيعم جميع الأسماء الحسنى.',
      'ar.qurtubi': 'بسم الله: تقديم اسم الله تعالى تبركاً واستعانة به في جميع الأمور وطاعة له.',
      'ur.maududi': 'اللہ کے نام سے جو رحمان و رحیم ہے',
      'fr.hamidullah': "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux.",
      'id.indonesian': 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.'
    }
  },
  'fatihah-2': {
    surahEn: 'Surah Al-Fatihah (1:2)',
    surahAr: 'سورة الفاتحة (١:٢)',
    ayahNum: 2,
    arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    editions: {
      'en.sahih': '[All] praise is [due] to Allah, Lord of the worlds -',
      'en.khattab': 'All praise is for Allah—Lord of all worlds,',
      'en.yusufali': 'Praise be to Allah, the Cherisher and Sustainer of the worlds;',
      'en.pickthall': 'Praise be to Allah, Lord of the Worlds,',
      'ar.muyassar': 'الثناء التام الكامل لله وحده، وهو المربي لجميع خلقه بنعمه وإحسانه.',
      'ar.jalalayn': 'الحمد لله: الثناء على الله بجميل صفاته، رب العالمين: مالك جميع الإنس والجن والملائكة.',
      'ar.saadi': 'حمد الله تعالى بأوصافه التي كلها أوصاف كمال وبنعمه الجزيلة الظاهرة والباطنة.',
      'ar.qurtubi': 'الحمد لله رب العالمين: شكر لله خالصاً دون سائر ما يعبد من دونه، وثناء عليه بنعمه.',
      'ur.maududi': 'تعریف اللہ ہی کے لیے ہے جو تمام جہانوں کا رب ہے',
      'fr.hamidullah': "Louange à Allah, Seigneur de l'univers.",
      'id.indonesian': 'Segala puji bagi Allah, Tuhan seluruh alam.'
    }
  },
  'baqarah-255': {
    surahEn: 'Surah Al-Baqarah (2:255)',
    surahAr: 'سورة البقرة (٢:٢٥٥ - آية الكرسي)',
    ayahNum: 255,
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ',
    editions: {
      'en.sahih': 'Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep.',
      'en.khattab': 'Allah! There is no god ˹worthy of worship˺ except Him, the Ever-Living, the All-Sustaining. Neither drowsiness nor sleep overtakes Him.',
      'en.yusufali': 'Allah! There is no god but He,-the Living, the Self-subsisting, Eternal. No slumber can seize Him nor sleep.',
      'en.pickthall': 'Allah! There is no deity save Him, the Alive, the Eternal. Neither slumber nor sleep overtaketh Him.',
      'ar.muyassar': 'الله الذي لا يستحق الألوهية والعبودية إلا هو، الحي القيوم القائم على تدبير شؤون خلقه، لا يلحقه نعاس ولا نوم.',
      'ar.jalalayn': 'الله لا إله إلا هو الحي القيوم: الدائم البقاء المدبر لخلقه، لا تأخذه سنة: نعاس، ولا نوم.',
      'ar.saadi': 'هذه الآية أعظم آيات القرآن، اشتملت على توحيد الألوهية والربوبية والأسماء والصفات وكمال الحياة والقيومية.',
      'ar.qurtubi': 'آية الكرسي: سيدة آي القرآن، متضمنة لتوحيد الله وتنزيهه عن صفات النقص كالسنة والنوم.',
      'ur.maududi': 'اللہ، وہ زندہ جاوید ہستی جو تمام کائنات کو سنبھالے ہوئے ہے، اس کے سوا کوئی معبود نہیں، نہ اسے اونگھ آتی ہے نہ نیند',
      'fr.hamidullah': "Allah! Point de divinité à part Lui, le Vivant, Celui qui subsiste par Lui-même. Ni somnolence ni sommeil ne Le saisissent.",
      'id.indonesian': 'Allah, tidak ada tuhan selain Dia. Yang Mahahidup, Yang terus-menerus mengurus makhluk-Nya, tidak mengantuk dan tidak tidur.'
    }
  }
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  arabicFontSize: number;
  setArabicFontSize: (size: number) => void;
  translationFontSize: number;
  setTranslationFontSize: (size: number) => void;
  arabicFontFamily: string;
  setArabicFontFamily: (font: string) => void;
  showTransliteration: boolean;
  setShowTransliteration: (show: boolean) => void;
  showTajweed: boolean;
  setShowTajweed: (show: boolean) => void;
  onOpenTajweedGuide?: () => void;
  hifzMode?: boolean;
  setHifzMode?: (enabled: boolean) => void;
  selectedTranslation: TranslationEdition;
  setSelectedTranslation: (t: TranslationEdition) => void;
  isComparisonMode?: boolean;
  setIsComparisonMode?: (enabled: boolean) => void;
  secondaryTranslation?: TranslationEdition;
  setSecondaryTranslation?: (t: TranslationEdition) => void;
  selectedReciter: Reciter;
  setSelectedReciter: (r: Reciter) => void;
  onResetDefaults: () => void;
  bookmarks?: BookmarkItem[];
  onImportBookmarks?: (bookmarks: BookmarkItem[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  arabicFontSize,
  setArabicFontSize,
  translationFontSize,
  setTranslationFontSize,
  arabicFontFamily,
  setArabicFontFamily,
  showTransliteration,
  setShowTransliteration,
  showTajweed,
  setShowTajweed,
  onOpenTajweedGuide,
  hifzMode = false,
  setHifzMode,
  selectedTranslation,
  setSelectedTranslation,
  isComparisonMode: isComparisonModeProp,
  setIsComparisonMode: setIsComparisonModeProp,
  secondaryTranslation: secondaryTranslationProp,
  setSecondaryTranslation: setSecondaryTranslationProp,
  selectedReciter,
  setSelectedReciter,
  onResetDefaults,
  bookmarks = [],
  onImportBookmarks
}) => {
  const { 
    theme, 
    setTheme, 
    themeSetting, 
    setThemeSetting, 
    isDark, 
    isLight, 
    isSepia, 
    isAuto, 
    autoScheduleInfo,
    scheduleConfig,
    setScheduleConfig
  } = useTheme();
  const { 
    streakData, 
    setGoalType, 
    setDailyGoalVerses, 
    setDailyGoalMinutes, 
    goalPresetsVerses, 
    goalPresetsMinutes 
  } = useStreak();
  const { language, setLanguage, isArabic, t } = useLanguage();
  const { recentVerses, surahProgressMap, importReadingHistory } = useReadingHistory();
  const { 
    activePlan, 
    completedArchives, 
    reminderSettings, 
    importKhatamData 
  } = useKhatam();
  const { importStreakData } = useStreak();

  // Internal Comparison Mode states if not passed via props or to fallback
  const [internalComparisonMode, setInternalComparisonMode] = useState<boolean>(() => {
    return localStorage.getItem('ai_quran_split_mode') === 'true';
  });
  const isComparisonActive = isComparisonModeProp !== undefined ? isComparisonModeProp : internalComparisonMode;

  const [internalSecondaryTranslation, setInternalSecondaryTranslation] = useState<TranslationEdition>(() => {
    const saved = localStorage.getItem('ai_quran_secondary_translation');
    if (saved) {
      const found = TRANSLATION_EDITIONS.find(t => t.id === saved);
      if (found) return found;
    }
    return TRANSLATION_EDITIONS.find(t => t.id === 'en.khattab') || TRANSLATION_EDITIONS[1] || TRANSLATION_EDITIONS[0];
  });
  const activeSecondary = secondaryTranslationProp !== undefined ? secondaryTranslationProp : internalSecondaryTranslation;

  const handleToggleComparison = (enabled?: boolean) => {
    const next = typeof enabled === 'boolean' ? enabled : !isComparisonActive;
    if (setIsComparisonModeProp) {
      setIsComparisonModeProp(next);
    } else {
      setInternalComparisonMode(next);
    }
    localStorage.setItem('ai_quran_split_mode', String(next));
  };

  const handleUpdateSecondary = (ed: TranslationEdition) => {
    if (setSecondaryTranslationProp) {
      setSecondaryTranslationProp(ed);
    } else {
      setInternalSecondaryTranslation(ed);
    }
    localStorage.setItem('ai_quran_secondary_translation', ed.id);
  };

  const handleSwapTranslations = () => {
    const prevPrimary = selectedTranslation;
    const prevSecondary = activeSecondary;
    setSelectedTranslation(prevSecondary);
    handleUpdateSecondary(prevPrimary);
  };

  // Target slot when choosing translation from list: 'primary' or 'secondary'
  const [activeSlotTarget, setActiveSlotTarget] = useState<'primary' | 'secondary'>('primary');
  // Language filter for translation list
  const [translationLangFilter, setTranslationLangFilter] = useState<'all' | 'en' | 'ar' | 'other'>('all');
  // Live comparison verse preview key
  const [selectedPreviewVerseKey, setSelectedPreviewVerseKey] = useState<keyof typeof SAMPLE_COMPARISON_VERSES>('fatihah-1');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isStudyReportOpen, setIsStudyReportOpen] = useState(false);

  // Import preview state
  const [importedRawData, setImportedRawData] = useState<any>(null);
  const [importPreviewStats, setImportPreviewStats] = useState<{
    bookmarksCount: number;
    notesCount: number;
    khatamTitle: string | null;
    khatamPercent: number;
    readingLogsCount: number;
    streakDays: number;
    hasPreferences: boolean;
  } | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importOptions, setImportOptions] = useState({
    bookmarks: true,
    khatam: true,
    history: true,
    streak: true,
    preferences: true
  });

  // Reciter Filter in Settings
  const [reciterSearch, setReciterSearch] = useState('');
  const [reciterFilterCategory, setReciterFilterCategory] = useState<'all' | 'arabic' | 'translation' | 'qiraat'>('all');

  // Offline Mode & Comprehensive Cache Management State
  const [offlineOverview, setOfflineOverview] = useState<OfflineStorageOverview | null>(null);
  const [extendedStorage, setExtendedStorage] = useState<ExtendedStorageOverview | null>(null);
  const [isLoadingOffline, setIsLoadingOffline] = useState(false);
  
  // Cache Management Navigation & Subtabs
  const [activeCacheSubTab, setActiveCacheSubTab] = useState<'manage' | 'predownload' | 'inventory' | 'reciters' | 'cleanup'>('predownload');
  
  // Batch & Pre-Download Controls
  const [batchPreset, setBatchPreset] = useState<'essential' | 'juz30' | 'juz29' | 'alltexts' | 'custom'>('essential');
  const [selectedSurahsForBatch, setSelectedSurahsForBatch] = useState<number[]>([1, 2, 18, 36, 55, 56, 67]);
  const [batchCustomSearch, setBatchCustomSearch] = useState('');
  const [batchReciterSubfolder, setBatchReciterSubfolder] = useState<string>(() => selectedReciter?.subfolder || 'Alafasy_128kbps');
  const [batchIncludeAudio, setBatchIncludeAudio] = useState(true);
  const [batchIncludeText, setBatchIncludeText] = useState(true);
  const [isBatchDownloading, setIsBatchDownloading] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  const [batchStatusText, setBatchStatusText] = useState('');
  const [batchCurrentSurahName, setBatchCurrentSurahName] = useState('');
  const [batchCurrentAyahProgress, setBatchCurrentAyahProgress] = useState<{ current: number; total: number } | null>(null);
  const batchAbortRef = useRef<{ aborted: boolean }>({ aborted: false });

  // Inventory Table filters
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'full' | 'text' | 'uncached'>('all');
  const [inventorySearch, setInventorySearch] = useState('');
  const [singleSurahDownloading, setSingleSurahDownloading] = useState<number | null>(null);

  // Storage Maintenance and Confirmation Modals
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showCategoryClearConfirm, setShowCategoryClearConfirm] = useState<'data' | 'audio' | 'all' | null>(null);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [reciterDeleting, setReciterDeleting] = useState<string | null>(null);

  const refreshOfflineStatus = async () => {
    setIsLoadingOffline(true);
    try {
      const ext = await getExtendedStorageOverview(SURAH_LIST);
      setExtendedStorage(ext);
      setOfflineOverview({
        isOnline: ext.isOnline,
        totalCachedSurahs: ext.totalCachedSurahs,
        totalCachedAudioFiles: ext.totalCachedAudioFiles,
        cachedSurahs: ext.cachedSurahs,
        cachedEditions: ext.cachedEditions,
        estimatedSizeMB: ext.estimatedSizeMB
      });
    } catch (err) {
      console.warn('Error loading offline status:', err);
    } finally {
      setIsLoadingOffline(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshOfflineStatus();
    }
  }, [isOpen]);

  // Sync batch reciter when selected reciter changes
  useEffect(() => {
    if (selectedReciter?.subfolder) {
      setBatchReciterSubfolder(selectedReciter.subfolder);
    }
  }, [selectedReciter]);

  // Preset Selection Helper
  const handleSelectPreset = (preset: 'essential' | 'juz30' | 'juz29' | 'alltexts' | 'custom') => {
    setBatchPreset(preset);
    if (preset === 'essential') {
      setSelectedSurahsForBatch([1, 2, 18, 36, 55, 56, 67]);
      setBatchIncludeAudio(true);
      setBatchIncludeText(true);
    } else if (preset === 'juz30') {
      const j30 = [];
      for (let s = 78; s <= 114; s++) j30.push(s);
      setSelectedSurahsForBatch(j30);
      setBatchIncludeAudio(true);
      setBatchIncludeText(true);
    } else if (preset === 'juz29') {
      const j29 = [];
      for (let s = 67; s <= 77; s++) j29.push(s);
      setSelectedSurahsForBatch(j29);
      setBatchIncludeAudio(true);
      setBatchIncludeText(true);
    } else if (preset === 'alltexts') {
      const all = [];
      for (let s = 1; s <= 114; s++) all.push(s);
      setSelectedSurahsForBatch(all);
      setBatchIncludeAudio(false);
      setBatchIncludeText(true);
    }
  };

  // Toggle individual surah selection in custom preset
  const handleToggleSurahSelection = (surahNumber: number) => {
    setSelectedSurahsForBatch(prev => 
      prev.includes(surahNumber) ? prev.filter(n => n !== surahNumber) : [...prev, surahNumber].sort((a, b) => a - b)
    );
  };

  const handleSelectAllSurahs = () => {
    const all = [];
    for (let s = 1; s <= 114; s++) all.push(s);
    setSelectedSurahsForBatch(all);
  };

  const handleDeselectAllSurahs = () => {
    setSelectedSurahsForBatch([]);
  };

  // Start Batch Download
  const handleStartBatchDownload = async () => {
    if (selectedSurahsForBatch.length === 0) return;

    setIsBatchDownloading(true);
    setBatchProgress(0);
    setBatchStatusText(isArabic ? 'جاري تهيئة التحميل المسبق...' : 'Initializing pre-download cache...');
    batchAbortRef.current = { aborted: false };

    const targetSurahs = SURAH_LIST.filter(s => selectedSurahsForBatch.includes(s.number));
    const targetReciterObj = RECITERS.find(r => r.subfolder === batchReciterSubfolder) || selectedReciter;
    const edition = selectedTranslation?.id || 'en.sahih';
    const reciterId = targetReciterObj?.quranComId || 7;

    try {
      const result = await downloadBatchSurahs(
        {
          surahs: targetSurahs,
          reciterSubfolder: batchReciterSubfolder,
          edition,
          reciterId,
          includeAudio: batchIncludeAudio,
          includeText: batchIncludeText
        },
        (prog) => {
          setBatchProgress(prog.overallPercent);
          setBatchStatusText(prog.statusText);
          setBatchCurrentSurahName(prog.currentSurahName);
          if (prog.totalAyahsInCurrentSurah > 0) {
            setBatchCurrentAyahProgress({ current: prog.currentAyah, total: prog.totalAyahsInCurrentSurah });
          }
        },
        batchAbortRef.current
      );

      if (batchAbortRef.current.aborted) {
        setBatchStatusText(isArabic ? 'تم إلغاء التحميل من قِبل المستخدم.' : 'Download cancelled by user.');
      } else {
        setBatchProgress(100);
        setBatchStatusText(
          isArabic 
            ? `اكتمل التحميل بنجاح! (${result.completedCount} سورة محفوظة في الذاكرة)` 
            : `Pre-download completed! (${result.completedCount} Surahs cached for offline use)`
        );
      }

      await refreshOfflineStatus();
      setTimeout(() => {
        setIsBatchDownloading(false);
        setBatchCurrentAyahProgress(null);
      }, 2800);
    } catch (err: any) {
      console.error('Batch download failed:', err);
      setBatchStatusText(err.message || (isArabic ? 'حدث خطأ أثناء التنزيل' : 'Failed to complete download'));
      setTimeout(() => setIsBatchDownloading(false), 3500);
    }
  };

  const handleCancelBatchDownload = () => {
    batchAbortRef.current.aborted = true;
    setBatchStatusText(isArabic ? 'جاري إيقاف التحميل...' : 'Stopping download...');
  };

  // Download Single Surah with live progress
  const handleDownloadSingleSurah = async (sNum: number, numAyahs: number) => {
    setSingleSurahDownloading(sNum);
    const targetReciterObj = RECITERS.find(r => r.subfolder === batchReciterSubfolder) || selectedReciter;
    const reciterFolder = targetReciterObj?.subfolder || 'Alafasy_128kbps';
    const reciterId = targetReciterObj?.quranComId || 7;
    const edition = selectedTranslation?.id || 'en.sahih';

    try {
      await downloadSurahForOffline(
        sNum,
        numAyahs,
        reciterFolder,
        edition,
        reciterId
      );
      await refreshOfflineStatus();
    } catch (err) {
      console.error('Single surah download failed:', err);
    } finally {
      setSingleSurahDownloading(null);
    }
  };

  const handleRemoveSingleSurah = async (sNum: number, numAyahs: number) => {
    const targetReciterObj = RECITERS.find(r => r.subfolder === batchReciterSubfolder) || selectedReciter;
    const reciterFolder = targetReciterObj?.subfolder || 'Alafasy_128kbps';
    const reciterId = targetReciterObj?.quranComId || 7;
    const edition = selectedTranslation?.id || 'en.sahih';
    await removeSurahFromOfflineCache(sNum, numAyahs, reciterFolder, edition, reciterId);
    await refreshOfflineStatus();
  };

  // Delete all audio for a specific reciter
  const handleDeleteReciterAudio = async (subfolder: string) => {
    setReciterDeleting(subfolder);
    try {
      await deleteReciterAudioFromCache(subfolder);
      await refreshOfflineStatus();
    } catch (err) {
      console.error('Failed to delete reciter audio:', err);
    } finally {
      setReciterDeleting(null);
    }
  };

  // Clear specific cache category ('data', 'audio', or 'all')
  const handleClearCategory = async (category: 'data' | 'audio' | 'all') => {
    setIsClearingCache(true);
    try {
      await clearCacheCategory(category);
      setShowCategoryClearConfirm(null);
      setShowClearConfirm(false);
      await refreshOfflineStatus();
    } catch (err) {
      console.error('Failed to clear cache category:', err);
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleClearAllOfflineData = () => handleClearCategory('all');

  // Export complete study data as JSON
  const handleExportJSON = () => {
    try {
      const storedBookmarks: BookmarkItem[] = bookmarks || JSON.parse(localStorage.getItem('ai_quran_bookmarks') || '[]');
      const notesCount = storedBookmarks.filter(b => b.note && b.note.trim().length > 0).length;

      const payload = {
        appName: 'AI Quran Kareem & Study Suite',
        exportedAt: new Date().toISOString(),
        version: '2.1',
        metadata: {
          totalBookmarks: storedBookmarks.length,
          totalNotes: notesCount,
          totalReadingLogs: recentVerses.length,
          activeKhatamPlan: activePlan ? activePlan.title : null,
          khatamProgressPercent: activePlan ? Math.round((activePlan.completedAyahsCount / 6236) * 100) : 0,
          currentStreak: streakData.currentStreak
        },
        data: {
          bookmarks: storedBookmarks,
          khatam: {
            activePlan: activePlan,
            completedArchives: completedArchives,
            reminderSettings: reminderSettings
          },
          readingHistory: {
            recentVerses: recentVerses,
            surahProgressMap: surahProgressMap
          },
          streak: streakData,
          preferences: {
            arabicFontSize,
            translationFontSize,
            arabicFontFamily,
            showTransliteration,
            showTajweed,
            hifzMode,
            theme,
            language,
            selectedTranslationId: selectedTranslation.id,
            secondaryTranslationId: activeSecondary.id,
            isComparisonMode: isComparisonActive,
            selectedReciterId: selectedReciter.id
          }
        }
      };

      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quran_study_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccess('JSON');
      setTimeout(() => setDownloadSuccess(null), 3500);
    } catch (e) {
      console.error('Failed to export JSON:', e);
    }
  };

  const handleExportCSV = () => {
    try {
      const storedBookmarks: BookmarkItem[] = bookmarks || JSON.parse(localStorage.getItem('ai_quran_bookmarks') || '[]');
      const headers = ['Record Type', 'Surah Number', 'Surah Name', 'Ayah Number', 'Juz', 'Date', 'Arabic Snippet', 'Translation', 'Personal Note', 'Tag'];
      const rows: string[][] = [];

      recentVerses.forEach((v) => {
        rows.push([
          'Reading Log',
          String(v.surahNumber),
          `"${(v.surahName || '').replace(/"/g, '""')}"`,
          String(v.ayahNumber),
          String(v.juz || ''),
          `"${new Date(v.readAt).toISOString()}"`,
          `"${(v.arabicText || '').slice(0, 50).replace(/"/g, '""')}"`,
          `"${(v.translation || '').replace(/"/g, '""')}"`,
          '""',
          '""'
        ]);
      });

      storedBookmarks.forEach((b: any) => {
        rows.push([
          'Bookmark',
          String(b.surahNumber || b.surah || ''),
          `"${(b.surahName || '').replace(/"/g, '""')}"`,
          String(b.ayahNumber || b.ayah || ''),
          '',
          `"${new Date(b.savedAt || Date.now()).toISOString()}"`,
          `"${(b.arabicText || b.text || '').slice(0, 50).replace(/"/g, '""')}"`,
          `"${(b.translation || '').replace(/"/g, '""')}"`,
          `"${(b.note || '').replace(/"/g, '""')}"`,
          `"${(b.tag || 'General').replace(/"/g, '""')}"`
        ]);
      });

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quran_reading_history_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccess('CSV');
      setTimeout(() => setDownloadSuccess(null), 3000);
    } catch (e) {
      console.error('Failed to export CSV:', e);
    }
  };

  // Trigger file picker for JSON import
  const handleTriggerFileInput = () => {
    setImportStatus(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  // Handle file selection and parse inspection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        // Normalize data across version 2.1 and version 2.0 / legacy formats
        const extractedBookmarks: BookmarkItem[] = parsed.data?.bookmarks || parsed.bookmarks || [];
        const extractedKhatamPlan: KhatamPlan | null = parsed.data?.khatam?.activePlan || parsed.khatamPlans || parsed.activePlan || null;
        const extractedRecent: RecentVerseItem[] = parsed.data?.readingHistory?.recentVerses || parsed.recentVerses || [];
        const extractedStreak = parsed.data?.streak || parsed.streak || null;
        const extractedPrefs = parsed.data?.preferences || parsed.preferences || parsed.settings || null;

        if (
          !Array.isArray(extractedBookmarks) &&
          !extractedKhatamPlan &&
          !Array.isArray(extractedRecent) &&
          !extractedStreak &&
          !extractedPrefs
        ) {
          throw new Error('Unrecognized JSON backup structure. Please ensure this file was exported from AI Quran Kareem.');
        }

        const notesCount = extractedBookmarks.filter(b => b.note && b.note.trim().length > 0).length;
        const khatamPercent = extractedKhatamPlan && extractedKhatamPlan.completedAyahsCount
          ? Math.min(100, Math.round((extractedKhatamPlan.completedAyahsCount / 6236) * 100))
          : 0;

        setImportedRawData(parsed);
        setImportPreviewStats({
          bookmarksCount: extractedBookmarks.length,
          notesCount,
          khatamTitle: extractedKhatamPlan ? extractedKhatamPlan.title : null,
          khatamPercent,
          readingLogsCount: extractedRecent.length,
          streakDays: extractedStreak?.currentStreak || 0,
          hasPreferences: Boolean(extractedPrefs)
        });
        setImportStatus(null);
      } catch (err: any) {
        console.error('Failed to parse import JSON:', err);
        setImportStatus({
          type: 'error',
          message: err.message || (isArabic ? 'ملف JSON غير صالح أو بتنسيق غير معتمد' : 'Invalid or corrupted JSON file format.')
        });
      }
    };
    reader.readAsText(file);
  };

  // Apply the imported data
  const handleConfirmImport = () => {
    if (!importedRawData) return;
    setIsImporting(true);

    try {
      const isMerge = importMode === 'merge';
      const parsed = importedRawData;

      // 1. Import Bookmarks & Notes
      if (importOptions.bookmarks) {
        const rawBookmarks: BookmarkItem[] = parsed.data?.bookmarks || parsed.bookmarks || [];
        if (Array.isArray(rawBookmarks)) {
          let finalBookmarks = rawBookmarks;
          if (isMerge) {
            const current: BookmarkItem[] = bookmarks || JSON.parse(localStorage.getItem('ai_quran_bookmarks') || '[]');
            const map = new Map<string, BookmarkItem>();
            current.forEach(b => map.set(b.id, b));
            rawBookmarks.forEach(b => {
              const existing = map.get(b.id);
              if (existing) {
                // If existing has no note but imported does, prioritize note
                map.set(b.id, {
                  ...existing,
                  ...b,
                  note: b.note || existing.note,
                  tag: b.tag || existing.tag
                });
              } else {
                map.set(b.id, b);
              }
            });
            finalBookmarks = Array.from(map.values()).sort((a, b) => Number(b.savedAt) - Number(a.savedAt));
          }

          localStorage.setItem('ai_quran_bookmarks', JSON.stringify(finalBookmarks));
          if (onImportBookmarks) {
            onImportBookmarks(finalBookmarks);
          }
        }
      }

      // 2. Import Khatam Plan & Progress
      if (importOptions.khatam) {
        const khatamPlan = parsed.data?.khatam?.activePlan || parsed.khatamPlans || parsed.activePlan || null;
        const khatamArchives = parsed.data?.khatam?.completedArchives || parsed.completedArchives || [];
        const khatamReminders = parsed.data?.khatam?.reminderSettings || parsed.reminderSettings;

        if (khatamPlan !== undefined || khatamArchives.length > 0) {
          importKhatamData(khatamPlan, khatamArchives, khatamReminders);
        }
      }

      // 3. Import Reading History & Surah Progress Map
      if (importOptions.history) {
        const recentVersesList = parsed.data?.readingHistory?.recentVerses || parsed.recentVerses;
        const progressMap = parsed.data?.readingHistory?.surahProgressMap || parsed.surahProgressMap;
        if (recentVersesList || progressMap) {
          importReadingHistory(recentVersesList, progressMap, isMerge);
        }
      }

      // 4. Import Habit Streak
      if (importOptions.streak) {
        const streak = parsed.data?.streak || parsed.streak;
        if (streak) {
          importStreakData(streak);
        }
      }

      // 5. Import Preferences & Appearance
      if (importOptions.preferences) {
        const prefs = parsed.data?.preferences || parsed.preferences || parsed.settings;
        if (prefs) {
          if (prefs.arabicFontSize) setArabicFontSize(prefs.arabicFontSize);
          if (prefs.translationFontSize) setTranslationFontSize(prefs.translationFontSize);
          if (prefs.arabicFontFamily) setArabicFontFamily(prefs.arabicFontFamily);
          if (typeof prefs.showTransliteration === 'boolean') setShowTransliteration(prefs.showTransliteration);
          if (typeof prefs.showTajweed === 'boolean') setShowTajweed(prefs.showTajweed);
          if (typeof prefs.hifzMode === 'boolean' && setHifzMode) setHifzMode(prefs.hifzMode);
          if (prefs.theme && (prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'sepia')) {
            setTheme(prefs.theme);
          }
          if (prefs.selectedTranslationId) {
            const foundTrans = TRANSLATION_EDITIONS.find(t => t.id === prefs.selectedTranslationId);
            if (foundTrans) setSelectedTranslation(foundTrans);
          }
          if (prefs.secondaryTranslationId) {
            const foundSec = TRANSLATION_EDITIONS.find(t => t.id === prefs.secondaryTranslationId);
            if (foundSec) handleUpdateSecondary(foundSec);
          }
          if (typeof prefs.isComparisonMode === 'boolean') {
            handleToggleComparison(prefs.isComparisonMode);
          }
          if (prefs.selectedReciterId) {
            const foundRec = RECITERS.find(r => r.id === prefs.selectedReciterId);
            if (foundRec) setSelectedReciter(foundRec);
          }
        }
      }

      setImportStatus({
        type: 'success',
        message: isArabic 
          ? `تم استيراد البيانات بنجاح! (${importPreviewStats?.bookmarksCount || 0} إشارات، ${importPreviewStats?.notesCount || 0} خواطر، وخطة الختمة)`
          : `Successfully imported data! Restored ${importPreviewStats?.bookmarksCount || 0} bookmarks, ${importPreviewStats?.notesCount || 0} notes, and Khatam plan.`
      });

      // Clear preview
      setImportedRawData(null);
      setImportPreviewStats(null);
    } catch (err: any) {
      console.error('Import application error:', err);
      setImportStatus({
        type: 'error',
        message: err.message || (isArabic ? 'فشل تطبيق البيانات المستوردة' : 'Failed to apply imported data.')
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleCancelImportPreview = () => {
    setImportedRawData(null);
    setImportPreviewStats(null);
  };

  if (!isOpen) return null;

  const themes: Array<{
    id: ThemeSetting;
    label: string;
    description: string;
    icon: React.ReactNode;
    previewBg: string;
    previewText: string;
    previewBorder: string;
  }> = [
    {
      id: 'auto',
      label: isArabic ? 'تلقائي / جدولة التوقيت' : 'Auto / Time-Scheduled',
      description: isArabic 
        ? `تبديل تلقائي: نهار (فاتح) • غروب (سيبيا) • ليل (داكن). الحالي: ${autoScheduleInfo?.arPeriodName || 'تلقائي'}`
        : `Solar schedule: Daylight (Light) • Twilight (Sepia) • Night (Dark). Active: ${autoScheduleInfo?.periodName || 'Auto'}`,
      icon: <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
      previewBg: isLight ? 'bg-white' : isSepia ? 'bg-[#f4ece1]' : 'bg-stone-950',
      previewText: isLight ? 'text-slate-900' : isSepia ? 'text-[#2d2319]' : 'text-stone-100',
      previewBorder: isLight ? 'border-slate-300' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
    },
    {
      id: 'light',
      label: isArabic ? 'فاتح / ناصع' : 'Daylight / Clean Light',
      description: isArabic ? 'خلفية بيضاء وتباين عالي مريح للقراءة' : 'Crisp white cards, high contrast, optimal for bright rooms',
      icon: <Sun className="w-4 h-4 text-amber-600" />,
      previewBg: 'bg-white',
      previewText: 'text-slate-900',
      previewBorder: 'border-slate-300'
    },
    {
      id: 'dark',
      label: isArabic ? 'داكن / ليلي' : 'Obsidian Night / Dark',
      description: isArabic ? 'لون داكن مهدئ ومريح للعينين في الإضاءة الخافتة' : 'Deep stone black canvas, eye-safe for night reading',
      icon: <Moon className="w-4 h-4 text-indigo-400" />,
      previewBg: 'bg-stone-950',
      previewText: 'text-stone-100',
      previewBorder: 'border-stone-800'
    },
    {
      id: 'sepia',
      label: isArabic ? 'ورقي / سيبيا' : 'Warm Mushaf / Sepia',
      description: isArabic ? 'لون صفحات المصحف التقليدي الدافئ' : 'Traditional antique parchment paper tone with amber warmth',
      icon: <BookOpen className="w-4 h-4 text-amber-700" />,
      previewBg: 'bg-[#f4ece1]',
      previewText: 'text-[#2d2319]',
      previewBorder: 'border-[#dfd3c3]'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in" dir={isArabic ? 'rtl' : 'ltr'}>
      <div 
        className={`rounded-3xl w-full max-w-xl max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden border transition-colors ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : isSepia
            ? 'bg-[#fbf7ee] border-[#cfb895] text-[#2b1f17]'
            : 'bg-stone-900 border-stone-800 text-stone-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between gap-2 ${
          isLight ? 'border-slate-200 bg-slate-50/50' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]/80' : 'border-stone-800 bg-stone-950/40'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`p-2 rounded-xl shrink-0 ${
              isSepia ? 'bg-[#14532d]/10 text-[#14532d]' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}>
              <Sliders className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg truncate">{t.settings}</h3>
              <p className={`text-xs truncate ${isLight ? 'text-slate-500' : isSepia ? 'text-[#634f43]' : 'text-stone-400'}`}>
                {isArabic ? 'تخصيص السمة، الخطوط، التفسير، القارئ، والهدف اليومي' : 'Personalize theme, language, typography, translations, and reciters'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isLight 
                ? 'text-slate-400 hover:text-slate-800 hover:bg-slate-100' 
                : isSepia
                ? 'text-[#634f43] hover:text-[#2b1f17] hover:bg-[#f1e5d2]'
                : 'text-stone-400 hover:text-white hover:bg-stone-800'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Quick Offline Cache Status Indicator Bar */}
          <div className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
            isLight
              ? 'bg-slate-50/80 border-slate-200 text-slate-900'
              : isSepia
              ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
              : 'bg-stone-950/70 border-stone-800 text-stone-100'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl shrink-0 ${
                (offlineOverview?.totalCachedSurahs || 0) > 0
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-stone-500/15 text-stone-500'
              }`}>
                <HardDriveDownload className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold">
                    {isArabic ? 'حالة التخزين بدون إنترنت' : 'Offline Cache Status'}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.2 rounded-full font-bold inline-flex items-center gap-1 ${
                    (offlineOverview?.totalCachedSurahs || 0) > 0
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-stone-500/15 text-stone-600 dark:text-stone-400'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      (offlineOverview?.totalCachedSurahs || 0) > 0 ? 'bg-emerald-500' : 'bg-stone-400'
                    }`} />
                    {offlineOverview?.totalCachedSurahs || 0} {isArabic ? 'سورة' : 'Surahs'} • {offlineOverview?.totalCachedAudioFiles || 0} {isArabic ? 'تلاوة صوتية' : 'Audio files'}
                  </span>
                </div>
                <div className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                  {offlineOverview?.totalCachedSurahs 
                    ? (isArabic 
                        ? `تم حفظ ${offlineOverview.totalCachedSurahs} سورة و ${offlineOverview.totalCachedAudioFiles} آية صوتية (${offlineOverview.estimatedSizeMB} م.ب)` 
                        : `${offlineOverview.totalCachedSurahs} Surahs & ${offlineOverview.totalCachedAudioFiles} audio recitations ready for offline use (~${offlineOverview.estimatedSizeMB} MB)`)
                    : (isArabic 
                        ? 'لا توجد سور محفوظة حالياً للاستخدام دون اتصال' 
                        : 'No Surahs or audio cached on this device yet')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                onClick={refreshOfflineStatus}
                disabled={isLoadingOffline}
                className={`p-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  isLight ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700' : isSepia ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0]' : 'bg-stone-900 hover:bg-stone-800 border-stone-800 text-stone-300'
                }`}
                title={isArabic ? 'تحديث الفحص' : 'Refresh cache status'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOffline ? 'animate-spin text-emerald-500' : ''}`} />
              </button>

              {showClearConfirm ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleClearAllOfflineData}
                    disabled={isClearingCache}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isClearingCache ? (isArabic ? 'جاري...' : '...') : (isArabic ? 'تأكيد الحذف' : 'Confirm Clear')}
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className={`px-2 py-1 rounded-xl border text-xs ${
                      isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-stone-800 border-stone-700 text-stone-300'
                    }`}
                  >
                    {isArabic ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  disabled={!offlineOverview || (offlineOverview.totalCachedSurahs === 0 && offlineOverview.totalCachedAudioFiles === 0)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isLight 
                      ? 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50' 
                      : isSepia 
                      ? 'bg-[#eae0d0] border-rose-300 text-rose-700 hover:bg-rose-100/50' 
                      : 'bg-stone-900 border-rose-900/50 text-rose-400 hover:bg-rose-950/40'
                  }`}
                  title={isArabic ? 'مسح التخزين المؤقت' : 'Clear offline cached Surahs & audio'}
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>{isArabic ? 'مسح الذاكرة' : 'Clear Cache'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Language Switcher Section */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Languages className="w-4 h-4" /> {t.interfaceLanguage}
            </h4>
            
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setLanguage('en')}
                className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  language === 'en'
                    ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                    : isLight
                    ? 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-700'
                    : isSepia
                    ? 'border-[#dfd3c3] hover:border-[#cfc1b0] bg-[#f4ece1] text-[#2d2319]'
                    : 'border-stone-800 hover:border-stone-700 bg-stone-950 text-stone-300'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">English</div>
                  <div className="text-[11px] opacity-75">English Interface</div>
                </div>
                {language === 'en' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
              </button>

              <button
                onClick={() => setLanguage('ar')}
                className={`p-3 rounded-2xl border text-right transition-all flex items-center justify-between ${
                  language === 'ar'
                    ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                    : isLight
                    ? 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-700'
                    : isSepia
                    ? 'border-[#dfd3c3] hover:border-[#cfc1b0] bg-[#f4ece1] text-[#2d2319]'
                    : 'border-stone-800 hover:border-stone-700 bg-stone-950 text-stone-300'
                }`}
              >
                {language === 'ar' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                <div className="w-full">
                  <div className="text-sm font-arabic font-bold">العربية</div>
                  <div className="text-[11px] font-arabic opacity-75">واجهة كاملة باللغة العربية</div>
                </div>
              </button>
            </div>
          </div>

          {/* Theme Mode Section */}
          <div className={`space-y-3 border-t pt-5 ${
            isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
          }`}>
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Sun className="w-4 h-4" /> {t.displayTheme}
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {themes.map((themeItem) => {
                const isSelected = themeSetting === themeItem.id;
                return (
                  <button
                    key={themeItem.id}
                    onClick={() => setThemeSetting(themeItem.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500 shadow-md'
                        : isLight
                        ? 'border-slate-200 hover:border-slate-300 bg-slate-50'
                        : isSepia
                        ? 'border-[#dfd3c3] hover:border-[#cfc1b0] bg-[#f4ece1]'
                        : 'border-stone-800 hover:border-stone-700 bg-stone-950'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          {themeItem.icon}
                          <span>{themeItem.label}</span>
                        </div>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <p className={`text-[11px] leading-tight ${
                        isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                      }`}>
                        {themeItem.description}
                      </p>
                    </div>

                    <div className={`mt-3 p-2 rounded-lg border text-center text-xs font-arabic ${themeItem.previewBg} ${themeItem.previewText} ${themeItem.previewBorder}`}>
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Advanced Theme Schedule Configuration (When Auto mode is active or user configures schedule) */}
            {themeSetting === 'auto' && (
              <div className={`mt-4 p-4 rounded-2xl border space-y-4 animate-in fade-in zoom-in-95 duration-200 ${
                isLight ? 'bg-emerald-50/50 border-emerald-200' : isSepia ? 'bg-[#eae0d0]/70 border-[#dfd3c3]' : 'bg-stone-900/90 border-stone-750'
              }`}>
                {/* Header & Status Banner */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h5 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{isArabic ? 'إعدادات الجدولة التلقائية للمظهر' : 'Theme Schedule & Automatic Rules'}</span>
                    </h5>
                    <p className={`text-[11px] mt-0.5 ${
                      isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'
                    }`}>
                      {isArabic 
                        ? 'التبديل التلقائي بين المظهر الفاتح والداكن والسيبيا بناءً على التوقيت المحلي أو جدول المغرب والفجر.'
                        : 'Automatically toggles Light, Dark, or Sepia themes based on your local time or an Islamic prayer schedule.'}
                    </p>
                  </div>

                  {/* Realtime period indicator */}
                  <div className={`px-2.5 py-1.5 rounded-xl border text-right shrink-0 ${
                    isLight ? 'bg-white border-emerald-200 text-emerald-900' : isSepia ? 'bg-[#f4ece1] border-[#cfc1b0] text-[#2d2319]' : 'bg-stone-950 border-stone-700 text-emerald-300'
                  }`}>
                    <div className="text-[10px] font-mono font-bold flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3 text-emerald-500" />
                      <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="text-[10px] font-medium text-stone-500 dark:text-stone-400">
                      {isArabic ? autoScheduleInfo?.arPeriodName : autoScheduleInfo?.periodName}
                    </div>
                  </div>
                </div>

                {/* Schedule Mode Selector Tabs */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider block">
                    {isArabic ? 'نمط الجدولة' : 'Schedule Strategy'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      {
                        mode: 'maghrib_to_fajr' as const,
                        label: isArabic ? 'المغرب للفجر' : 'Maghrib to Fajr',
                        icon: <Sunset className="w-3.5 h-3.5 text-amber-500" />,
                        desc: isArabic ? 'جدول إسلامي' : 'Islamic Night'
                      },
                      {
                        mode: 'solar_auto' as const,
                        label: isArabic ? 'توقيت الشمس' : 'Circadian Solar',
                        icon: <Sunrise className="w-3.5 h-3.5 text-amber-400" />,
                        desc: isArabic ? '٣ مراحل شمسية' : '3-Phase Solar'
                      },
                      {
                        mode: 'custom' as const,
                        label: isArabic ? 'ساعات مخصصة' : 'Custom Hours',
                        icon: <Clock className="w-3.5 h-3.5 text-blue-400" />,
                        desc: isArabic ? 'تحديد دقيق' : 'User Timetable'
                      },
                      {
                        mode: 'system' as const,
                        label: isArabic ? 'نظام الجهاز' : 'System Sync',
                        icon: <Laptop className="w-3.5 h-3.5 text-indigo-400" />,
                        desc: isArabic ? 'مطابقة الجهاز' : 'OS Theme'
                      }
                    ].map((item) => {
                      const isModeActive = scheduleConfig.mode === item.mode;
                      return (
                        <button
                          key={item.mode}
                          onClick={() => setScheduleConfig({ mode: item.mode })}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                            isModeActive
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md ring-1 ring-emerald-400'
                              : isLight
                              ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                              : isSepia
                              ? 'bg-[#f4ece1] hover:bg-[#eae0d0] border-[#cfc1b0] text-[#2d2319]'
                              : 'bg-stone-950 hover:bg-stone-850 border-stone-750 text-stone-300'
                          }`}
                        >
                          <div className="flex items-center gap-1 font-bold text-xs">
                            {item.icon}
                            <span>{item.label}</span>
                          </div>
                          <span className={`text-[10px] leading-none ${isModeActive ? 'text-emerald-100' : 'text-stone-400'}`}>
                            {item.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-Panel: Maghrib to Fajr Configuration */}
                {scheduleConfig.mode === 'maghrib_to_fajr' && (
                  <div className={`p-3.5 rounded-xl border space-y-3 ${
                    isLight ? 'bg-white border-emerald-100' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-950/80 border-stone-800'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                        <Sunset className="w-4 h-4 text-amber-500" />
                        <span>{isArabic ? 'أوقات صلاة الفجر والمغرب' : 'Fajr & Maghrib Prayer Timings'}</span>
                      </div>
                      <span className="text-[10px] text-stone-500">
                        {isArabic ? 'يتحول للداكن عند المغرب وللفاتح عند الفجر' : 'Dark between Maghrib & Fajr'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Fajr Time */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1">
                          <Sunrise className="w-3.5 h-3.5 text-amber-500" />
                          <span>{isArabic ? 'وقت الفجر (بدء المظهر النهاري):' : 'Fajr Time (Day Theme Start):'}</span>
                        </label>
                        <input
                          type="time"
                          value={scheduleConfig.fajrTime || '05:00'}
                          onChange={(e) => setScheduleConfig({ fajrTime: e.target.value })}
                          className={`w-full px-3 py-1.5 rounded-lg text-xs font-mono font-bold border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                            isLight ? 'bg-slate-50 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-700 text-stone-100'
                          }`}
                        />
                      </div>

                      {/* Maghrib Time */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1">
                          <Sunset className="w-3.5 h-3.5 text-amber-500" />
                          <span>{isArabic ? 'وقت المغرب (بدء المظهر الليلي):' : 'Maghrib Time (Night Theme Start):'}</span>
                        </label>
                        <input
                          type="time"
                          value={scheduleConfig.maghribTime || '18:30'}
                          onChange={(e) => setScheduleConfig({ maghribTime: e.target.value })}
                          className={`w-full px-3 py-1.5 rounded-lg text-xs font-mono font-bold border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                            isLight ? 'bg-slate-50 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-700 text-stone-100'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Quick Presets */}
                    <div className="space-y-1 pt-1">
                      <div className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                        {isArabic ? 'نماذج جاهزة سريعة:' : 'Quick Prayer Timing Presets:'}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[
                          { label: isArabic ? 'مكة المكرمة (05:00 / 18:30)' : 'Makkah (05:00 / 18:30)', fajr: '05:00', maghrib: '18:30' },
                          { label: isArabic ? 'صيف (04:15 / 19:45)' : 'Summer (04:15 / 19:45)', fajr: '04:15', maghrib: '19:45' },
                          { label: isArabic ? 'شتاء (05:45 / 17:30)' : 'Winter (05:45 / 17:30)', fajr: '05:45', maghrib: '17:30' },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            onClick={() => setScheduleConfig({ fajrTime: preset.fajr, maghribTime: preset.maghrib })}
                            className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold border transition-all cursor-pointer ${
                              scheduleConfig.fajrTime === preset.fajr && scheduleConfig.maghribTime === preset.maghrib
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : isLight
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                                : 'bg-stone-850 hover:bg-stone-800 text-stone-300 border-stone-700'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Theme Choice for Day and Night */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-inherit">
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {isArabic ? 'مظهر النهار (الفجر للمغرب):' : 'Daytime Theme (Fajr to Maghrib):'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {(['light', 'sepia'] as const).map((t) => (
                            <button
                              key={t}
                              onClick={() => setScheduleConfig({ dayTheme: t })}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                (scheduleConfig.dayTheme || 'light') === t
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : isLight
                                  ? 'bg-slate-50 text-slate-700 border-slate-200'
                                  : 'bg-stone-900 text-stone-300 border-stone-700'
                              }`}
                            >
                              {t === 'light' ? (isArabic ? 'ناصع (فاتح)' : 'Daylight (Light)') : (isArabic ? 'سيبيا دافئ' : 'Warm Sepia')}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {isArabic ? 'مظهر الليل (المغرب للفجر):' : 'Nighttime Theme (Maghrib to Fajr):'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {(['dark', 'sepia'] as const).map((t) => (
                            <button
                              key={t}
                              onClick={() => setScheduleConfig({ nightTheme: t })}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                (scheduleConfig.nightTheme || 'dark') === t
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : isLight
                                  ? 'bg-slate-50 text-slate-700 border-slate-200'
                                  : 'bg-stone-900 text-stone-300 border-stone-700'
                              }`}
                            >
                              {t === 'dark' ? (isArabic ? 'ليلي داكن' : 'Obsidian Dark') : (isArabic ? 'سيبيا دافئ' : 'Warm Sepia')}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-Panel: Custom Hours Configuration */}
                {scheduleConfig.mode === 'custom' && (
                  <div className={`p-3.5 rounded-xl border space-y-3 ${
                    isLight ? 'bg-white border-emerald-100' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3]' : 'bg-stone-950/80 border-stone-800'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400">
                        <Clock className="w-4 h-4" />
                        <span>{isArabic ? 'تحديد ساعات النهار والليل بدقة' : 'Custom Day & Night Time Range'}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {isArabic ? 'ساعة بدء النهار:' : 'Day Theme Starts At:'}
                        </label>
                        <input
                          type="time"
                          value={scheduleConfig.dayStartTime || '06:30'}
                          onChange={(e) => setScheduleConfig({ dayStartTime: e.target.value })}
                          className={`w-full px-3 py-1.5 rounded-lg text-xs font-mono font-bold border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                            isLight ? 'bg-slate-50 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-700 text-stone-100'
                          }`}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {isArabic ? 'ساعة بدء الليل:' : 'Night Theme Starts At:'}
                        </label>
                        <input
                          type="time"
                          value={scheduleConfig.nightStartTime || '19:30'}
                          onChange={(e) => setScheduleConfig({ nightStartTime: e.target.value })}
                          className={`w-full px-3 py-1.5 rounded-lg text-xs font-mono font-bold border focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                            isLight ? 'bg-slate-50 border-slate-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-700 text-stone-100'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-inherit">
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {isArabic ? 'مظهر النهار:' : 'Daytime Theme:'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {(['light', 'sepia'] as const).map((t) => (
                            <button
                              key={t}
                              onClick={() => setScheduleConfig({ dayTheme: t })}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                (scheduleConfig.dayTheme || 'light') === t
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : isLight
                                  ? 'bg-slate-50 text-slate-700 border-slate-200'
                                  : 'bg-stone-900 text-stone-300 border-stone-700'
                              }`}
                            >
                              {t === 'light' ? (isArabic ? 'فاتح' : 'Light') : (isArabic ? 'سيبيا' : 'Sepia')}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                          {isArabic ? 'مظهر الليل:' : 'Nighttime Theme:'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {(['dark', 'sepia'] as const).map((t) => (
                            <button
                              key={t}
                              onClick={() => setScheduleConfig({ nightTheme: t })}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                (scheduleConfig.nightTheme || 'dark') === t
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : isLight
                                  ? 'bg-slate-50 text-slate-700 border-slate-200'
                                  : 'bg-stone-900 text-stone-300 border-stone-700'
                              }`}
                            >
                              {t === 'dark' ? (isArabic ? 'داكن' : 'Dark') : (isArabic ? 'سيبيا' : 'Sepia')}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-Panel: Circadian Solar Explanation */}
                {scheduleConfig.mode === 'solar_auto' && (
                  <div className={`p-3.5 rounded-xl border space-y-2 text-xs ${
                    isLight ? 'bg-white border-emerald-100 text-slate-700' : isSepia ? 'bg-[#fbf7ee] border-[#dfd3c3] text-[#2d2319]' : 'bg-stone-950/80 border-stone-800 text-stone-300'
                  }`}>
                    <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <Sunrise className="w-4 h-4" />
                      <span>{isArabic ? 'المراحل الشمسية الطبيعية الثلاث' : '3-Phase Circadian Solar Flow'}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                      <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <div className="font-bold text-emerald-700 dark:text-emerald-300">☀️ 06:00 - 17:30</div>
                        <div>{isArabic ? 'النهار الناصع (فاتح)' : 'Daylight (Clean Light)'}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <div className="font-bold text-amber-700 dark:text-amber-300">🌇 17:30 - 20:30</div>
                        <div>{isArabic ? 'الغروب والشفق (سيبيا دافئ)' : 'Twilight (Warm Sepia)'}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                        <div className="font-bold text-indigo-700 dark:text-indigo-300">🌙 20:30 - 06:00</div>
                        <div>{isArabic ? 'الليل والتهجد (داكن)' : 'Night & Tahajjud (Dark)'}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Typography & Script Testing Section */}
          <div className={`space-y-5 border-t pt-5 ${
            isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
          }`}>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Type className="w-4 h-4" /> {isArabic ? 'الخطوط والرسم القرآني والمعاينة التفاعلية' : 'Quranic Typography & Live Script Tester'}
              </h4>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                {QURAN_SCRIPT_PRESETS.length} Traditions
              </span>
            </div>

            {/* Clean, Modern Font Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QURAN_SCRIPT_PRESETS.map((preset) => {
                const isSelected = arabicFontFamily === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => setArabicFontFamily(preset.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500'
                        : isLight
                        ? 'border-slate-200 hover:border-slate-300 bg-white'
                        : isSepia
                        ? 'border-[#dfd3c3] hover:border-[#cfc1b0] bg-[#eae0d0]/60'
                        : 'border-stone-800 hover:border-stone-700 bg-stone-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold">{isArabic ? preset.arabicName : preset.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        {preset.badge}
                      </span>
                    </div>
                    <p className={`${preset.fontClass} text-lg text-emerald-800 dark:text-emerald-300`} dir="rtl">
                      {preset.sampleAyah}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Arabic Font Size Slider */}
            <div className="space-y-2 pt-2">
              <div className={`flex items-center justify-between text-xs ${
                isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
              }`}>
                <span>{t.arabicFontSize}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{arabicFontSize.toFixed(2)}rem</span>
              </div>
              <input
                type="range"
                min="1.2"
                max="3.2"
                step="0.05"
                value={arabicFontSize}
                onChange={(e) => setArabicFontSize(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            {/* Translation Font Size & Reading Helpers */}
            <div className="space-y-4 pt-1">
              {/* Translation Font Size */}
              <div className="space-y-2">
                <div className={`flex items-center justify-between text-xs ${
                  isLight ? 'text-slate-700' : isSepia ? 'text-[#4d3d2e]' : 'text-stone-300'
                }`}>
                  <span>{t.translationFontSize}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{translationFontSize.toFixed(2)}rem</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.5"
                  step="0.05"
                  value={translationFontSize}
                  onChange={(e) => setTranslationFontSize(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Transliteration Toggle */}
            <div className="flex items-center justify-between pt-2">
              <div>
                <div className="text-xs font-semibold">{t.showTransliteration}</div>
                <div className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                  {isArabic ? 'عرض الحروف الصوتية الإنجليزية للمساعدة في النطق' : 'Phonetic English pronunciation aid'}
                </div>
              </div>
              <button
                onClick={() => setShowTransliteration(!showTransliteration)}
                role="switch"
                aria-checked={showTransliteration}
                aria-label={t.showTransliteration}
                title={showTransliteration ? (isArabic ? 'إيقاف عرض الحروف الصوتية' : 'Disable Phonetic Transliteration') : (isArabic ? 'تفعيل الحروف الصوتية للمساعدة في النطق' : 'Enable Phonetic English Transliteration')}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                  showTransliteration ? 'bg-emerald-600' : isLight ? 'bg-slate-300' : isSepia ? 'bg-[#cfc1b0]' : 'bg-stone-800'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                    showTransliteration ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Tajweed Rules Toggle */}
            <div className={`p-3.5 rounded-2xl border transition-all ${
              showTajweed
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : isLight
                ? 'bg-slate-50 border-slate-200'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3]'
                : 'bg-stone-950 border-stone-800'
            }`}>
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      {t.tajweedRules}
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        {isArabic ? 'تجويد' : 'Tajweed'}
                      </span>
                    </div>
                    <div className={`text-[11px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                      {t.tajweedRulesDesc}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowTajweed(!showTajweed)}
                  role="switch"
                  aria-checked={showTajweed}
                  aria-label={t.tajweedRules}
                  title={showTajweed ? (isArabic ? 'إيقاف ترميز ألوان التجويد' : 'Disable Colored Tajweed Rules') : (isArabic ? 'تفعيل ترميز ألوان أحكام التجويد (الغنة، القلقلة، الإقلاب، المد)' : 'Enable Color-Coded Tajweed Rules (Ghunnah, Qalqalah, Iqlab, Madd)')}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
                    showTajweed ? 'bg-emerald-600' : isLight ? 'bg-slate-300' : isSepia ? 'bg-[#cfc1b0]' : 'bg-stone-800'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                      showTajweed ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Tajweed color chips preview and quick guide trigger */}
              <div className="flex items-center justify-between pt-2 border-t border-dashed border-emerald-500/20 text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300" title={isArabic ? 'حكم الغنة والنون/الميم المشددتين' : 'Ghunnah: Nasalization rule'}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {isArabic ? 'غنة' : 'Ghunnah'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-700 dark:text-sky-300" title={isArabic ? 'حكم القلقلة (قطب جد)' : 'Qalqalah: Echoing bounce sound'}>
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> {isArabic ? 'قلقلة' : 'Qalqalah'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-700 dark:text-indigo-300" title={isArabic ? 'حكم الإقلاب عند حرف الباء' : 'Iqlab: Conversion to Meem sound'}>
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> {isArabic ? 'إقلاب' : 'Iqlab'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-700 dark:text-rose-300" title={isArabic ? 'حكم المدود والتطويل' : 'Madd: Prolongation rules'}>
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> {isArabic ? 'مد' : 'Madd'}
                  </span>
                </div>

                {onOpenTajweedGuide && (
                  <button
                    onClick={onOpenTajweedGuide}
                    className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0 ml-2 cursor-pointer"
                    title={isArabic ? 'عرض دليل ومعاني ألوان التجويد وأحكام التلاوة بالتفصيل' : 'Open comprehensive Tajweed color guide with explanations'}
                    aria-label={t.tajweedLegend}
                  >
                    {t.tajweedLegend} →
                  </button>
                )}
              </div>
            </div>

            {/* Hifz Mode (Memorization & Recall) Toggle */}
            <div className={`p-4 rounded-2xl border transition-all ${
              hifzMode
                ? 'bg-amber-500/10 border-amber-500/40 ring-1 ring-amber-500/30'
                : isLight
                ? 'bg-slate-50 border-slate-200'
                : isSepia
                ? 'bg-[#f4ece1] border-[#dfd3c3]'
                : 'bg-stone-950 border-stone-800'
            }`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl transition-colors ${
                    hifzMode
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                      : 'bg-stone-500/10 text-stone-500'
                  }`}>
                    {hifzMode ? <Brain className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <span>{t.hifzMode}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                        hifzMode 
                          ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' 
                          : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                      }`}>
                        {hifzMode ? (isArabic ? 'مفعل' : 'Active') : (isArabic ? 'حفظ' : 'Hifz')}
                      </span>
                    </div>
                    <div className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                      {t.hifzModeDesc}
                    </div>
                  </div>
                </div>

                {setHifzMode && (
                  <button
                    onClick={() => setHifzMode(!hifzMode)}
                    role="switch"
                    aria-checked={Boolean(hifzMode)}
                    aria-label={t.hifzMode}
                    className={`w-12 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
                      hifzMode ? 'bg-amber-600' : isLight ? 'bg-slate-300' : isSepia ? 'bg-[#cfc1b0]' : 'bg-stone-800'
                    }`}
                    title={hifzMode ? (isArabic ? 'إيقاف وضع الحفظ والاختبار' : 'Disable Hifz Memorization Mode') : (isArabic ? 'تفعيل وضع الحفظ وإخفاء الآيات لاختبار التسميع والتثبيت' : 'Enable Hifz Mode (blurs verse text to test your recall)')}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                        hifzMode ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                )}
              </div>

              {/* Hifz Mode Feature Highlights */}
              <div className="mt-3 pt-2.5 border-t border-dashed border-amber-500/20 flex items-center justify-between text-[11px] flex-wrap gap-2">
                <span className={`flex items-center gap-1 ${hifzMode ? 'text-amber-700 dark:text-amber-300 font-medium' : 'text-stone-500'}`}>
                  <Eye className="w-3.5 h-3.5" />
                  {isArabic ? 'انقر على أي آية لكشفها أو إخفائها' : 'Tap any verse to reveal or conceal'}
                </span>
                <span className="text-[10px] opacity-75 font-mono">
                  {isArabic ? 'تثبيت ومراجعة الحفظ' : 'Verse-by-verse recall'}
                </span>
              </div>
            </div>
          </div>

          {/* Daily Quran Reading Goal */}
          <div className={`space-y-3 border-t pt-5 ${
            isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
          }`}>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Target className="w-4 h-4" /> {t.dailyGoal}
              </h4>
              <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {streakData.goalType === 'minutes'
                  ? `${streakData.dailyGoalMinutes} ${t.minutes}/${t.day}`
                  : `${streakData.dailyGoalVerses} ${t.ayahs}/${t.day}`}
              </span>
            </div>

            <p className={`text-xs ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
              {isArabic 
                ? 'حدد هدفك اليومي سواء بعدد الآيات أو بوقت التلاوة (بالدقائق). يتم تتبع الوقت والآيات تلقائياً أثناء القراءة والاستماع.'
                : 'Choose your daily target measured by either number of verses (Ayahs) or recitation time (minutes). Tracked automatically as you read and listen.'}
            </p>

            {/* Mode Switcher: Verses vs Minutes */}
            <div className={`p-1 rounded-xl flex items-center gap-1 border ${
              isLight ? 'bg-slate-100 border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
            }`}>
              <button
                onClick={() => setGoalType('verses')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  streakData.goalType === 'verses'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : isSepia
                    ? 'text-[#6e5e4e] hover:text-[#2d2319]'
                    : 'text-stone-400 hover:text-white'
                }`}
                title={isArabic ? 'قياس الورد اليومي بعدد الآيات المقروءة' : 'Track daily goal by number of verses read'}
                aria-label={t.goalTypeVerses}
              >
                {t.goalTypeVerses}
              </button>
              <button
                onClick={() => setGoalType('minutes')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  streakData.goalType === 'minutes'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : isSepia
                    ? 'text-[#6e5e4e] hover:text-[#2d2319]'
                    : 'text-stone-400 hover:text-white'
                }`}
                title={isArabic ? 'قياس الورد اليومي بوقت القراءة والاستماع (بالدقائق)' : 'Track daily goal by reading & listening time in minutes'}
                aria-label={t.goalTypeMinutes}
              >
                {t.goalTypeMinutes}
              </button>
            </div>

            {/* Presets Grid */}
            {streakData.goalType === 'verses' ? (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {goalPresetsVerses.map((preset) => (
                  <button
                    key={preset.value}
                    onClick={() => setDailyGoalVerses(preset.value)}
                    title={isArabic ? `تحديد الورد اليومي: ${preset.value} آية` : `Set daily goal to ${preset.value} verses`}
                    aria-label={`${preset.value} ${t.ayahs}`}
                    className={`py-2 px-1 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      streakData.dailyGoalVerses === preset.value
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : isLight
                        ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                        : isSepia
                        ? 'bg-[#f4ece1] hover:bg-[#dfd3c3] border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-950 hover:bg-stone-800 border-stone-800 text-stone-300'
                    }`}
                  >
                    {preset.value} {t.ayahs}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {goalPresetsMinutes.map((preset) => (
                  <button
                    key={preset.value}
                    onClick={() => setDailyGoalMinutes(preset.value)}
                    title={isArabic ? `تحديد الورد اليومي: ${preset.value} دقيقة` : `Set daily goal to ${preset.value} minutes`}
                    aria-label={`${preset.value} ${t.minutesShort}`}
                    className={`py-2 px-1 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      streakData.dailyGoalMinutes === preset.value
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : isLight
                        ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                        : isSepia
                        ? 'bg-[#f4ece1] hover:bg-[#dfd3c3] border-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-950 hover:bg-stone-800 border-stone-800 text-stone-300'
                    }`}
                  >
                    {preset.value} {t.minutesShort}
                  </button>
                ))}
              </div>
            )}
          </div>


          {/* Translation & Side-by-Side Comparison Settings */}
          <div className={`space-y-4 border-t pt-5 ${
            isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
          }`}>
            {/* Header with Title & Comparison Mode Toggle Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <Globe className="w-4 h-4" /> {t.translationEdition}
                </h4>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 max-w-md">
                  {t.comparisonModeDesc || (isArabic ? 'اختر الترجمة الأساسية، أو فعّل وضع المقارنة لعرض ترجمتين جنباً إلى جنب أسفل كل آية.' : 'Choose your primary translation, or enable dual comparison mode to study two editions side-by-side.')}
                </p>
              </div>

              {/* Comparison Mode Toggle */}
              <button
                onClick={() => handleToggleComparison()}
                role="switch"
                aria-checked={isComparisonActive}
                aria-label={isArabic ? 'وضع المقارنة المزدوجة للترجمات' : 'Side-by-side translation comparison mode'}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  isComparisonActive
                    ? isLight
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : isSepia
                      ? 'bg-[#5c4033] text-white border-[#4a3328] shadow-sm'
                      : 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-950/40'
                    : isLight
                    ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                    : isSepia
                    ? 'bg-[#efe6d8] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#4d3d2e]'
                    : 'bg-stone-850 hover:bg-stone-800 border-stone-700 text-stone-300'
                }`}
                title={isArabic ? 'تفعيل / تعطيل وضع المقارنة المزدوجة لعرض ترجمتين جنباً إلى جنب' : 'Toggle dual translation comparison mode to view two editions simultaneously'}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>{isComparisonActive ? (isArabic ? 'وضع المقارنة: مفعّل' : 'Comparison Mode: ON') : (isArabic ? 'وضع المقارنة: معطّل' : 'Comparison Mode: OFF')}</span>
              </button>
            </div>

            {/* If Comparison Mode is Active: Show Dual Slot Selector & Quick Swap */}
            {isComparisonActive ? (
              <div className={`p-4 rounded-2xl border space-y-4 ${
                isLight 
                  ? 'bg-indigo-50/50 border-indigo-200/80' 
                  : isSepia 
                  ? 'bg-[#f4ece1] border-[#dfd3c3]' 
                  : 'bg-indigo-950/20 border-indigo-900/60'
              }`}>
                {/* Slot Selector Cards + Swap Action */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  {/* Slot 1: Primary Edition */}
                  <div 
                    onClick={() => setActiveSlotTarget('primary')}
                    className={`sm:col-span-5 p-3 rounded-xl border cursor-pointer transition-all ${
                      activeSlotTarget === 'primary'
                        ? 'ring-2 ring-emerald-500 bg-emerald-500/10 border-emerald-500 shadow-xs'
                        : isLight ? 'bg-white border-slate-200 hover:border-emerald-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-800 hover:border-emerald-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                        {t.primaryEdition || (isArabic ? 'الترجمة الأولى (الأساسية)' : 'Primary Edition')}
                      </span>
                      {activeSlotTarget === 'primary' && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                          {isArabic ? 'تحديد' : 'Active'}
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-xs text-stone-900 dark:text-stone-100">{selectedTranslation.name}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">{selectedTranslation.author} • {selectedTranslation.language}</div>
                  </div>

                  {/* Swap Translations Button */}
                  <div className="sm:col-span-2 flex justify-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSwapTranslations();
                      }}
                      className={`p-2.5 rounded-xl border transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-xs ${
                        isLight
                          ? 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                          : isSepia
                          ? 'bg-[#eae0d0] border-[#cfc1b0] text-[#5c4033] hover:bg-[#dfd3c3]'
                          : 'bg-stone-900 border-indigo-800 text-indigo-400 hover:bg-stone-800'
                      }`}
                      title={t.swapEditions || (isArabic ? 'تبديل الترجمتين' : 'Swap primary & comparison translations')}
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Slot 2: Comparison Edition */}
                  <div 
                    onClick={() => setActiveSlotTarget('secondary')}
                    className={`sm:col-span-5 p-3 rounded-xl border cursor-pointer transition-all ${
                      activeSlotTarget === 'secondary'
                        ? 'ring-2 ring-indigo-500 bg-indigo-500/10 border-indigo-500 shadow-xs'
                        : isLight ? 'bg-white border-slate-200 hover:border-indigo-300' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900 border-stone-800 hover:border-indigo-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"></span>
                        {t.comparisonEdition || (isArabic ? 'الترجمة الثانية (المقارنة)' : 'Comparison Edition')}
                      </span>
                      {activeSlotTarget === 'secondary' && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500 text-white">
                          {isArabic ? 'تحديد' : 'Active'}
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-xs text-stone-900 dark:text-stone-100">{activeSecondary.name}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">{activeSecondary.author} • {activeSecondary.language}</div>
                  </div>
                </div>

                {/* Instruction Banner */}
                <div className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 ${
                  activeSlotTarget === 'primary'
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                    : 'bg-indigo-500/10 border border-indigo-500/30 text-indigo-800 dark:text-indigo-300'
                }`}>
                  <span className="font-medium flex items-center gap-1.5">
                    <Split className="w-3.5 h-3.5" />
                    {activeSlotTarget === 'primary' 
                      ? (isArabic ? 'اختر من القائمة أدناه لتعيين الترجمة الأولى (الأساسية)' : 'Click any edition below to set as Primary translation')
                      : (isArabic ? 'اختر من القائمة أدناه لتعيين الترجمة الثانية (المقارنة)' : 'Click any edition below to set as Comparison translation')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setActiveSlotTarget(activeSlotTarget === 'primary' ? 'secondary' : 'primary')}
                      className="text-[11px] font-bold underline cursor-pointer hover:opacity-80"
                    >
                      {activeSlotTarget === 'primary' ? (isArabic ? 'التبديل إلى الترجمة المقارنة' : 'Switch to Secondary') : (isArabic ? 'التبديل إلى الترجمة الأساسية' : 'Switch to Primary')}
                    </button>
                  </div>
                </div>

                {/* Live Side-by-Side Comparison Preview */}
                <div className={`p-3.5 rounded-xl border space-y-3 ${
                  isLight ? 'bg-white border-indigo-100' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-900/80 border-indigo-950'
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-200 dark:border-stone-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> {t.comparisonPreview || (isArabic ? 'معاينة المقارنة المباشرة' : 'Live Comparison Preview')}
                    </span>
                    <div className="flex items-center gap-1 text-[11px]">
                      {(['fatihah-1', 'fatihah-2', 'baqarah-255'] as (keyof typeof SAMPLE_COMPARISON_VERSES)[]).map((key) => (
                        <button
                          key={key}
                          onClick={() => setSelectedPreviewVerseKey(key)}
                          className={`px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                            selectedPreviewVerseKey === key
                              ? 'bg-indigo-600 text-white font-bold'
                              : isLight ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                          }`}
                        >
                          {key === 'fatihah-1' ? '1:1' : key === 'fatihah-2' ? '1:2' : '2:255'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sample Verse Arabic Calligraphy */}
                  {(() => {
                    const sample = SAMPLE_COMPARISON_VERSES[selectedPreviewVerseKey] || SAMPLE_COMPARISON_VERSES['fatihah-1'];
                    const primaryText = sample.editions[selectedTranslation.id] || selectedTranslation.name;
                    const secondaryText = sample.editions[activeSecondary.id] || activeSecondary.name;

                    return (
                      <div className="space-y-2.5">
                        <div className="text-center py-1 font-quran text-lg text-emerald-800 dark:text-emerald-300 dir-rtl" style={{ fontFamily: arabicFontFamily }}>
                          {sample.arabic}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          {/* Left Column: Primary */}
                          <div className={`p-2.5 rounded-lg border text-xs leading-relaxed ${
                            isLight ? 'bg-emerald-50/50 border-emerald-200 text-slate-800' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#3d2e1e]' : 'bg-stone-950 border-emerald-900/50 text-stone-300'
                          }`}>
                            <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                              {selectedTranslation.name} ({selectedTranslation.language})
                            </div>
                            <p style={{ fontSize: `${Math.max(0.85, translationFontSize * 0.9)}rem` }}>
                              {primaryText}
                            </p>
                          </div>

                          {/* Right Column: Comparison */}
                          <div className={`p-2.5 rounded-lg border text-xs leading-relaxed ${
                            isLight ? 'bg-indigo-50/50 border-indigo-200 text-slate-800' : isSepia ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#3d2e1e]' : 'bg-stone-950 border-indigo-900/50 text-stone-300'
                          }`}>
                            <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                              {activeSecondary.name} ({activeSecondary.language})
                            </div>
                            <p style={{ fontSize: `${Math.max(0.85, translationFontSize * 0.9)}rem` }}>
                              {secondaryText}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            ) : null}

            {/* Language Category Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
                {isArabic ? 'تصفية لغة الترجمات والتفاسير:' : 'Filter available editions:'}
              </span>
              <div className="flex items-center gap-1 text-xs">
                {(['all', 'en', 'ar', 'other'] as ('all' | 'en' | 'ar' | 'other')[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setTranslationLangFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      translationLangFilter === f
                        ? 'bg-emerald-600 text-white'
                        : isLight
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : isSepia
                        ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#4d3d2e]'
                        : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                    }`}
                  >
                    {f === 'all' ? (isArabic ? 'الكل' : 'All') : f === 'en' ? 'English' : f === 'ar' ? 'العربية' : (isArabic ? 'لغات أخرى' : 'Other')}
                  </button>
                ))}
              </div>
            </div>

            {/* Translation Editions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TRANSLATION_EDITIONS.filter((ed) => {
                if (translationLangFilter === 'all') return true;
                if (translationLangFilter === 'en') return ed.id.startsWith('en.');
                if (translationLangFilter === 'ar') return ed.id.startsWith('ar.');
                if (translationLangFilter === 'other') return !ed.id.startsWith('en.') && !ed.id.startsWith('ar.');
                return true;
              }).map((ed) => {
                const isPrimary = selectedTranslation.id === ed.id;
                const isSecondary = isComparisonActive && activeSecondary.id === ed.id;

                return (
                  <button
                    key={ed.id}
                    onClick={() => {
                      if (isComparisonActive) {
                        if (activeSlotTarget === 'primary') {
                          setSelectedTranslation(ed);
                        } else {
                          handleUpdateSecondary(ed);
                        }
                      } else {
                        setSelectedTranslation(ed);
                      }
                    }}
                    className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer relative ${
                      isPrimary
                        ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-semibold ring-1 ring-emerald-500'
                        : isSecondary
                        ? 'bg-indigo-500/15 border-indigo-500 text-indigo-800 dark:text-indigo-300 font-semibold ring-1 ring-indigo-500'
                        : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                        : isSepia
                        ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#6e5e4e] hover:text-[#2d2319] hover:bg-[#eae0d0]'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white hover:bg-stone-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="font-bold">{ed.name}</div>
                      {isPrimary && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold shrink-0">
                          {isArabic ? 'أساسية' : 'Primary'}
                        </span>
                      )}
                      {isSecondary && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-500 text-white font-bold shrink-0">
                          {isArabic ? 'مقارنة' : 'Comparison'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] opacity-75 mt-0.5">{ed.author} • {ed.language}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reciter Selector */}
          <div className={`space-y-3 border-t pt-5 ${
            isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
          }`}>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4" /> {t.quranReciter}
              </h4>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                {RECITERS.length} {isArabic ? 'قارئ ومترجم صوتي' : 'Reciters & Audio'}
              </span>
            </div>

            {/* Reciter Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className={`absolute ${isArabic ? 'right-2.5' : 'left-2.5'} top-2.5 w-3.5 h-3.5 ${
                  isLight ? 'text-slate-400' : isSepia ? 'text-[#8c7a68]' : 'text-stone-500'
                }`} />
                <input
                  type="text"
                  value={reciterSearch}
                  onChange={(e) => setReciterSearch(e.target.value)}
                  placeholder={isArabic ? 'ابحث عن القارئ (مثل: خالد الجليل، كولييف، سويد، ورش)...' : 'Search reciters (e.g. Kuliev, Leclerc, Khalid, Hassan, Swed, Warsh)...'}
                  className={`w-full text-xs rounded-xl py-2 ${
                    isArabic ? 'pr-8 pl-7' : 'pl-8 pr-7'
                  } border transition-colors outline-none focus:ring-1 focus:ring-amber-500 ${
                    isLight
                      ? 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'
                      : isSepia
                      ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319] placeholder:text-[#8c7a68]'
                      : 'bg-stone-950 border-stone-800 text-stone-100 placeholder:text-stone-500'
                  }`}
                />
                {reciterSearch && (
                  <button
                    onClick={() => setReciterSearch('')}
                    className={`absolute ${isArabic ? 'left-2' : 'right-2'} top-2 text-stone-400 hover:text-stone-200 p-0.5`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filter tabs */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs no-scrollbar shrink-0">
                {[
                  { id: 'all', label: isArabic ? 'الكل' : 'All' },
                  { id: 'arabic', label: isArabic ? 'القراء' : 'Reciters' },
                  { id: 'translation', label: isArabic ? 'ترجمات صوتية' : 'Translations' },
                  { id: 'qiraat', label: isArabic ? 'روايات وقراءات' : 'Qira\'at' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setReciterFilterCategory(tab.id as any)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      reciterFilterCategory === tab.id
                        ? 'bg-amber-600 text-white font-semibold shadow-xs'
                        : isLight
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : isSepia
                        ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] text-[#2d2319]'
                        : 'bg-stone-900 hover:bg-stone-800 text-stone-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reciters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {RECITERS
                .filter((r) => {
                  if (reciterFilterCategory === 'translation') {
                    if (r.type !== 'islamic_network' && !r.style?.includes('Translation') && r.language === 'Arabic') return false;
                  } else if (reciterFilterCategory === 'arabic') {
                    if (r.type === 'islamic_network' || r.style?.includes('Translation') || r.language !== 'Arabic') return false;
                  } else if (reciterFilterCategory === 'qiraat') {
                    if (!r.style?.includes('Warsh') && !r.style?.includes('Al-Duri') && !r.style?.includes('Tajweed') && !r.style?.includes('Sudanese')) return false;
                  }

                  if (!reciterSearch.trim()) return true;
                  const q = reciterSearch.toLowerCase();
                  return (
                    r.name.toLowerCase().includes(q) ||
                    r.arabicName.toLowerCase().includes(q) ||
                    (r.language && r.language.toLowerCase().includes(q)) ||
                    (r.style && r.style.toLowerCase().includes(q)) ||
                    (r.country && r.country.toLowerCase().includes(q))
                  );
                })
                .map((r) => {
                  const isSelected = selectedReciter.id === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setSelectedReciter(r)}
                      className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-semibold ring-1 ring-emerald-500'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                          : isSepia
                          ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#6e5e4e] hover:text-[#2d2319] hover:bg-[#eae0d0]'
                          : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white hover:bg-stone-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="font-bold truncate">{r.name}</div>
                        {isSelected && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px] opacity-80 font-arabic text-emerald-600 dark:text-emerald-400 truncate">{r.arabicName}</div>
                        {r.style && (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded shrink-0 ${
                            isSelected
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : isLight
                              ? 'bg-slate-200 text-slate-700'
                              : isSepia
                              ? 'bg-[#ded0bf] text-[#2d2319]'
                              : 'bg-stone-900 text-stone-400'
                          }`}>
                            {r.style}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Hidden File Input for JSON Import */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".json,application/json"
            className="hidden"
            id="quran-import-file-input"
          />

          {/* Cloud Sync with Firebase Firestore */}
          <CloudSyncSettingsCard
            bookmarksCount={(bookmarks || []).length}
            notesCount={(bookmarks || []).filter(b => !!b.note).length}
            readingHistoryCount={recentVerses.length}
            khatamTitle={activePlan?.title}
          />

          {/* Download & Migrate Study Data (Export / Import) */}
          <div className={`space-y-4 border-t pt-5 ${
            isLight ? 'border-slate-200' : isSepia ? 'border-[#dfd3c3]' : 'border-stone-800'
          }`}>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 flex items-center gap-1.5">
                <Database className="w-4 h-4" /> {isArabic ? 'النسخ الاحتياطي ونقل البيانات (Export & Import)' : 'Data Migration & Backup'}
              </h4>
              <span className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
                {(bookmarks || []).length} {isArabic ? 'إشارة وخواطر' : 'bookmarks'} • {recentVerses.length} {isArabic ? 'سجل' : 'logs'}
              </span>
            </div>

            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-400'}`}>
              {isArabic 
                ? 'قم بتصدير أو استيراد كامل تاريخ دراستك للقرآن الكريم (الإشارات المرجعية والخواطر، خطة الختمة ونسب الإنجاز، سجل القراءة، وإحصائيات الورد اليومي) بصيغة JSON لنقلها بسهولة بين أجهزتك المختلفة.'
                : 'Export and import your complete Quran study history (bookmarks, personal reflection notes, Khatam progress, reading logs, and streak metrics) as a JSON file to migrate seamlessly across devices.'}
            </p>

            {/* Import Status Alert Notification */}
            {importStatus && (
              <div className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs transition-all animate-fadeIn ${
                importStatus.type === 'success'
                  ? isLight
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : isSepia
                    ? 'bg-[#edf5e6] border-[#bcd8a5] text-[#244214]'
                    : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                  : isLight
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : isSepia
                  ? 'bg-[#fbeeed] border-[#f1b8b4] text-[#6b1e1b]'
                  : 'bg-rose-950/40 border-rose-800 text-rose-300'
              }`}>
                {importStatus.type === 'success' ? (
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 font-medium leading-relaxed">
                  {importStatus.message}
                </div>
                <button 
                  onClick={() => setImportStatus(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-stone-200 text-xs px-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Interactive Import Inspection & Confirmation Modal / Card */}
            {importPreviewStats && (
              <div className={`p-4 rounded-2xl border space-y-3.5 animate-fadeIn shadow-sm ${
                isLight
                  ? 'bg-emerald-50/60 border-emerald-200 text-slate-800'
                  : isSepia
                  ? 'bg-[#f2ecde] border-[#d8ccb8] text-[#2d2319]'
                  : 'bg-stone-900 border-emerald-900/50 text-stone-200'
              }`}>
                <div className="flex items-center justify-between border-b pb-2.5 border-emerald-500/20">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs">
                        {isArabic ? 'معاينة ملف النسخ الاحتياطي المستورد' : 'Review & Confirm Imported Backup'}
                      </div>
                      <div className={`text-[10px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                        {isArabic ? 'اختر خيارات الاستيراد وطريقة الدمج أدناه' : 'Select data categories and merge mode'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleCancelImportPreview}
                    className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Detected Content Badges Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-white/80 border-slate-200' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
                  }`}>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isArabic ? 'الإشارات والخواطر' : 'Bookmarks'}</span>
                    </div>
                    <div className="font-bold text-sm mt-1">
                      {importPreviewStats.bookmarksCount}
                    </div>
                    <div className="text-[10px] opacity-75">
                      {importPreviewStats.notesCount} {isArabic ? 'خواطر مدونة' : 'with notes'}
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-white/80 border-slate-200' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
                  }`}>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-teal-600 dark:text-teal-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{isArabic ? 'خطة الختمة' : 'Khatam Plan'}</span>
                    </div>
                    <div className="font-bold text-xs mt-1 truncate">
                      {importPreviewStats.khatamTitle || (isArabic ? 'غير مفعلة' : 'None')}
                    </div>
                    <div className="text-[10px] opacity-75">
                      {importPreviewStats.khatamPercent}% {isArabic ? 'إنجاز' : 'completed'}
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-white/80 border-slate-200' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
                  }`}>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isArabic ? 'سجلات القراءة' : 'Reading Logs'}</span>
                    </div>
                    <div className="font-bold text-sm mt-1">
                      {importPreviewStats.readingLogsCount}
                    </div>
                    <div className="text-[10px] opacity-75">
                      {isArabic ? 'آيات مسجلة' : 'verses read'}
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl border ${
                    isLight ? 'bg-white/80 border-slate-200' : isSepia ? 'bg-[#faf6ee] border-[#dfd3c3]' : 'bg-stone-950 border-stone-800'
                  }`}>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{isArabic ? 'سلسلة الورد' : 'Habit Streak'}</span>
                    </div>
                    <div className="font-bold text-sm mt-1">
                      {importPreviewStats.streakDays} {isArabic ? 'يوم' : 'days'}
                    </div>
                    <div className="text-[10px] opacity-75">
                      {isArabic ? 'معدل الحفظ' : 'streak status'}
                    </div>
                  </div>
                </div>

                {/* Import Mode Selector: Merge vs Replace */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
                    {isArabic ? 'طريقة الاستيراد والتطبيق' : 'Import Strategy'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setImportMode('merge')}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 text-xs transition-all ${
                        importMode === 'merge'
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-semibold'
                          : isLight
                          ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          : isSepia
                          ? 'bg-[#faf6ee] border-[#dfd3c3] text-[#2d2319]'
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        importMode === 'merge' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-400'
                      }`}>
                        {importMode === 'merge' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <div>
                        <div className="font-bold text-xs">{isArabic ? 'دمج مع البيانات الحالية (موصى به)' : 'Merge & Append (Recommended)'}</div>
                        <div className="text-[10px] opacity-80">{isArabic ? 'يحافظ على إشاراتك المحلية ويضيف عناصر النسخة' : 'Keep existing bookmarks & merge reading logs'}</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setImportMode('replace')}
                      className={`p-2.5 rounded-xl border text-left flex items-start gap-2 text-xs transition-all ${
                        importMode === 'replace'
                          ? 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-300 font-semibold'
                          : isLight
                          ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          : isSepia
                          ? 'bg-[#faf6ee] border-[#dfd3c3] text-[#2d2319]'
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        importMode === 'replace' ? 'border-rose-500 bg-rose-500' : 'border-slate-400'
                      }`}>
                        {importMode === 'replace' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <div>
                        <div className="font-bold text-xs">{isArabic ? 'استبدال كامل (Restore)' : 'Replace All (Clean Restore)'}</div>
                        <div className="text-[10px] opacity-80">{isArabic ? 'استبدال بيانات الجهاز بالكامل ببيانات الملف' : 'Overwrites current device state with backup'}</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Selective Categories Checkboxes */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
                    {isArabic ? 'اختر العناصر المراد استيرادها' : 'Select Data to Include'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                      importOptions.bookmarks ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-transparent'
                    }`}>
                      <input
                        type="checkbox"
                        checked={importOptions.bookmarks}
                        onChange={(e) => setImportOptions({ ...importOptions, bookmarks: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{isArabic ? 'الإشارات والخواطر' : 'Bookmarks & Notes'}</span>
                    </label>

                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                      importOptions.khatam ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-transparent'
                    }`}>
                      <input
                        type="checkbox"
                        checked={importOptions.khatam}
                        onChange={(e) => setImportOptions({ ...importOptions, khatam: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{isArabic ? 'خطة الختمة' : 'Khatam Plan'}</span>
                    </label>

                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                      importOptions.history ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-transparent'
                    }`}>
                      <input
                        type="checkbox"
                        checked={importOptions.history}
                        onChange={(e) => setImportOptions({ ...importOptions, history: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{isArabic ? 'سجل القراءة' : 'Reading Logs'}</span>
                    </label>

                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                      importOptions.streak ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-transparent'
                    }`}>
                      <input
                        type="checkbox"
                        checked={importOptions.streak}
                        onChange={(e) => setImportOptions({ ...importOptions, streak: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{isArabic ? 'سلسلة الورد' : 'Habit Streak'}</span>
                    </label>

                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                      importOptions.preferences ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-transparent'
                    }`}>
                      <input
                        type="checkbox"
                        checked={importOptions.preferences}
                        onChange={(e) => setImportOptions({ ...importOptions, preferences: e.target.checked })}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{isArabic ? 'إعدادات القارئ' : 'Reader Settings'}</span>
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-emerald-500/20">
                  <button
                    type="button"
                    onClick={handleCancelImportPreview}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-stone-700 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    {isArabic ? 'إلغاء' : 'Cancel'}
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    disabled={isImporting}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isImporting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{isArabic ? 'جاري الاستيراد...' : 'Importing...'}</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{isArabic ? 'تأكيد واستيراد البيانات' : 'Confirm & Apply Data'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Export and Import Actions Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {/* 1. JSON Export Button */}
              <button
                onClick={handleExportJSON}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all group cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 hover:bg-emerald-50/70 border-slate-200 hover:border-emerald-300 text-slate-800'
                    : isSepia
                    ? 'bg-[#f4ece1] hover:bg-[#e5edd8] border-[#dfd3c3] hover:border-emerald-400 text-[#2d2319]'
                    : 'bg-stone-950 hover:bg-stone-850 border-stone-800 hover:border-emerald-500/40 text-stone-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                    <Download className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-xs">
                      {isArabic ? 'تصدير كملف JSON' : 'Export JSON Backup'}
                    </div>
                    <div className={`text-[10px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                      {isArabic ? 'إشارات، خواطر، ختمة وورد' : 'Full study archive'}
                    </div>
                  </div>
                </div>
                {downloadSuccess === 'JSON' ? (
                  <Check className="w-4 h-4 text-emerald-500 animate-bounce" />
                ) : (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    .JSON
                  </span>
                )}
              </button>

              {/* 2. JSON Import Button */}
              <button
                onClick={handleTriggerFileInput}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all group cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 hover:bg-blue-50/70 border-slate-200 hover:border-blue-300 text-slate-800'
                    : isSepia
                    ? 'bg-[#f4ece1] hover:bg-[#e5ecf6] border-[#dfd3c3] hover:border-blue-400 text-[#2d2319]'
                    : 'bg-stone-950 hover:bg-stone-850 border-stone-800 hover:border-blue-500/40 text-stone-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                    <FileUp className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-xs">
                      {isArabic ? 'استيراد ملف JSON' : 'Import JSON Backup'}
                    </div>
                    <div className={`text-[10px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                      {isArabic ? 'استعادة من جهاز آخر' : 'Restore from file'}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  IMPORT
                </span>
              </button>

              {/* 3. CSV Export Button */}
              <button
                onClick={handleExportCSV}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all group cursor-pointer ${
                  isLight
                    ? 'bg-slate-50 hover:bg-teal-50/70 border-slate-200 hover:border-teal-300 text-slate-800'
                    : isSepia
                    ? 'bg-[#f4ece1] hover:bg-[#e5edd8] border-[#dfd3c3] hover:border-teal-400 text-[#2d2319]'
                    : 'bg-stone-950 hover:bg-stone-850 border-stone-800 hover:border-teal-500/40 text-stone-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-xs">
                      {isArabic ? 'تحميل جدول CSV' : 'Export CSV / Excel'}
                    </div>
                    <div className={`text-[10px] ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                      {isArabic ? 'مناسب لـ Excel والجداول' : 'Spreadsheet table'}
                    </div>
                  </div>
                </div>
                {downloadSuccess === 'CSV' ? (
                  <Check className="w-4 h-4 text-teal-500 animate-bounce" />
                ) : (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400">
                    .CSV
                  </span>
                )}
              </button>
            </div>

            {/* 4. Monthly Study Report PDF Generation Banner */}
            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-all ${
              isLight
                ? 'bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50/60 border-emerald-200 text-slate-800'
                : isSepia
                ? 'bg-gradient-to-r from-[#f4ece1] via-[#f0e4d4] to-[#f4ece1] border-amber-300 text-[#2d2319]'
                : 'bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-emerald-950/40 border-emerald-800/50 text-stone-100'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-600 text-white shadow-sm shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="font-bold text-xs sm:text-sm">
                      {isArabic ? 'التقرير القرآني والتدبر الشهري (PDF)' : 'Monthly Study Report (PDF Summary)'}
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      Visual PDF
                    </span>
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : isSepia ? 'text-[#6e5e4e]' : 'text-stone-300'}`}>
                    {isArabic 
                      ? 'وثيقة PDF منسقة تجمع إحصائيات القراءة والورد، تقدم الختمة، الإشارات المرجعية، والخواطر التدبرية' 
                      : 'Generate a downloadable PDF summarizing your reading progress, active streak, bookmarks, and Tadabbur notes.'}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsStudyReportOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md shrink-0 cursor-pointer active:scale-95"
              >
                <FileDown className="w-4 h-4" />
                <span>{isArabic ? 'إنشاء ومعاينة التقرير' : 'Generate Report'}</span>
              </button>
            </div>
          </div>

          {/* Explicit Offline Mode & Cache Management Center */}
          <div className={`p-5 rounded-3xl border space-y-5 transition-all ${
            isLight
              ? 'bg-slate-50/90 border-slate-200 text-slate-900 shadow-xs'
              : isSepia
              ? 'bg-[#f4ece1] border-[#dfd3c3] text-[#2d2319]'
              : 'bg-stone-900/90 border-stone-800 text-stone-100'
          }`}>
            {/* Header with Connectivity & SW Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-inherit">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-2xl ${
                  extendedStorage?.isOnline 
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                }`}>
                  {extendedStorage?.isOnline ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold">
                      {isArabic ? 'مركز إدارة التخزين والتنزيل المسبق' : 'Offline Cache Management Center'}
                    </h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold flex items-center gap-1 ${
                      extendedStorage?.isOnline
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${extendedStorage?.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                      {extendedStorage?.isOnline ? (isArabic ? 'متصل' : 'ONLINE') : (isArabic ? 'دون اتصال' : 'OFFLINE')}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                      <Server className="w-3 h-3" />
                      <span>{extendedStorage?.serviceWorkerStatus?.isActive ? 'SW Active' : 'SW Ready'}</span>
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : isSepia ? 'text-[#7d6c5c]' : 'text-stone-400'}`}>
                    {isArabic 
                      ? 'تحميل مسبق للسور والتلاوات المختارة، فحص الذاكرة، وإدارة الملفات المخزنة للاستخدام دون إنترنت' 
                      : 'Pre-download custom Surahs, inspect storage by category, manage reciters, and cache for offline usage'}
                  </p>
                </div>
              </div>

              {/* Refresh Audit Button */}
              <button
                onClick={refreshOfflineStatus}
                disabled={isLoadingOffline}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shrink-0 ${
                  isLight ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700' : isSepia ? 'bg-[#eae0d0] hover:bg-[#dfd3c3] border-[#cfc1b0] text-[#2d2319]' : 'bg-stone-800 hover:bg-stone-750 border-stone-700 text-stone-300'
                }`}
                title={isArabic ? 'تحديث فحص التخزين' : 'Refresh cache audit'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOffline ? 'animate-spin text-emerald-500' : ''}`} />
                <span>{isArabic ? 'تحديث الفحص' : 'Refresh'}</span>
              </button>
            </div>

            {/* Storage Distribution Visual Bar */}
            <div className={`p-4 rounded-2xl border space-y-3 ${
              isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-950 border-stone-850'
            }`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{isArabic ? 'توزيع مساحة التخزين في المتصفح' : 'Browser Storage Distribution'}</span>
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  ~{extendedStorage?.breakdown?.totalSizeMB || '0.0'} MB {isArabic ? 'مستخدم' : 'used'}
                </span>
              </div>

              {/* Visual Breakdown Bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-stone-200 dark:bg-stone-800">
                {parseFloat(extendedStorage?.breakdown?.dataSizeMB || '0') > 0 && (
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: `${Math.max(8, (parseFloat(extendedStorage?.breakdown?.dataSizeMB || '0') / Math.max(1, parseFloat(extendedStorage?.breakdown?.totalSizeMB || '1'))) * 100)}%` }}
                    title={`Quran Text: ${extendedStorage?.breakdown?.dataSizeMB} MB`}
                  />
                )}
                {parseFloat(extendedStorage?.breakdown?.audioSizeMB || '0') > 0 && (
                  <div 
                    className="h-full bg-amber-500 transition-all duration-500" 
                    style={{ width: `${Math.max(12, (parseFloat(extendedStorage?.breakdown?.audioSizeMB || '0') / Math.max(1, parseFloat(extendedStorage?.breakdown?.totalSizeMB || '1'))) * 100)}%` }}
                    title={`Audio Recitations: ${extendedStorage?.breakdown?.audioSizeMB} MB`}
                  />
                )}
                {parseFloat(extendedStorage?.breakdown?.staticSizeMB || '0') > 0 && (
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-500" 
                    style={{ width: `${Math.max(5, (parseFloat(extendedStorage?.breakdown?.staticSizeMB || '0') / Math.max(1, parseFloat(extendedStorage?.breakdown?.totalSizeMB || '1'))) * 100)}%` }}
                    title={`App Shell & Static: ${extendedStorage?.breakdown?.staticSizeMB} MB`}
                  />
                )}
              </div>

              {/* Legend & 4 Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div>
                    <div className="text-[10px] text-stone-400 uppercase font-semibold">{isArabic ? 'النصوص والتفاسير' : 'Text Data'}</div>
                    <div className="font-mono font-bold text-xs">{extendedStorage?.breakdown?.dataSizeMB || '0.0'} MB ({extendedStorage?.breakdown?.dataCount || 0} req)</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <div>
                    <div className="text-[10px] text-stone-400 uppercase font-semibold">{isArabic ? 'التلاوات الصوتية' : 'Audio Files'}</div>
                    <div className="font-mono font-bold text-xs">{extendedStorage?.breakdown?.audioSizeMB || '0.0'} MB ({extendedStorage?.totalCachedAudioFiles || 0} {isArabic ? 'آية' : 'ayahs'})</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
                  <div>
                    <div className="text-[10px] text-stone-400 uppercase font-semibold">{isArabic ? 'السور المحفوظة' : 'Cached Surahs'}</div>
                    <div className="font-mono font-bold text-xs">{extendedStorage?.totalCachedSurahs || 0} / 114 {isArabic ? 'سورة' : 'Surahs'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-stone-400 uppercase font-semibold">{isArabic ? 'القراء المحفوظون' : 'Active Reciters'}</div>
                    <div className="font-mono font-bold text-xs">{extendedStorage?.recitersBreakdown?.length || 0} {isArabic ? 'قراء' : 'reciters'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cache Management Navigation Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-stone-200/60 dark:bg-stone-950/80 border border-stone-300 dark:border-stone-800 overflow-x-auto">
              <button
                onClick={() => setActiveCacheSubTab('predownload')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeCacheSubTab === 'predownload'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    : 'text-stone-300 hover:text-white hover:bg-stone-850'
                }`}
              >
                <FolderDown className="w-3.5 h-3.5" />
                <span>{isArabic ? 'التحميل المسبق' : 'Pre-Download Center'}</span>
              </button>

              <button
                onClick={() => setActiveCacheSubTab('inventory')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeCacheSubTab === 'inventory'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    : 'text-stone-300 hover:text-white hover:bg-stone-850'
                }`}
              >
                <HardDriveDownload className="w-3.5 h-3.5" />
                <span>{isArabic ? 'مكتبة السور (114)' : 'Device Inventory (114)'}</span>
                {extendedStorage && extendedStorage.totalCachedSurahs > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                    {extendedStorage.totalCachedSurahs}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveCacheSubTab('reciters')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeCacheSubTab === 'reciters'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    : 'text-stone-300 hover:text-white hover:bg-stone-850'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{isArabic ? 'إدارة صوتيات القراء' : 'Reciter Audio'}</span>
                {extendedStorage && extendedStorage.recitersBreakdown.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                    {extendedStorage.recitersBreakdown.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveCacheSubTab('cleanup')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeCacheSubTab === 'cleanup'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    : 'text-stone-300 hover:text-white hover:bg-stone-850'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isArabic ? 'تنظيف الذاكرة' : 'Storage Cleanup'}</span>
              </button>
            </div>

            {/* SubTab 1: Pre-Download Center */}
            {activeCacheSubTab === 'predownload' && (
              <div className="space-y-4 animate-fade-in">
                {/* 1. Choose Preset Card Grid */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <FolderCheck className="w-3.5 h-3.5" />
                    <span>{isArabic ? '1. اختر باقة التحميل المسبق' : '1. Select Pre-Download Pack / Preset'}</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Essential Surahs */}
                    <button
                      onClick={() => handleSelectPreset('essential')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        batchPreset === 'essential'
                          ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                          : isLight
                          ? 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                          : 'border-stone-800 bg-stone-950 hover:border-stone-700 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold flex items-center gap-1.5">
                          <span>{isArabic ? 'السور الأساسية (7 سور)' : 'Essential Surahs (7 Surahs)'}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono">Popular</span>
                        </div>
                        <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                          {isArabic ? 'الفاتحة، البقرة، الكهف، يس، الرحمن، الواقعة، الملك' : 'Fatihah, Baqarah, Kahf, Yasin, Rahman, Waqi\'ah, Mulk'}
                        </div>
                      </div>
                      {batchPreset === 'essential' && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>

                    {/* Juz 30 (Juz Amma) */}
                    <button
                      onClick={() => handleSelectPreset('juz30')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        batchPreset === 'juz30'
                          ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                          : isLight
                          ? 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                          : 'border-stone-800 bg-stone-950 hover:border-stone-700 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold flex items-center gap-1.5">
                          <span>{isArabic ? 'جزء عمّ (37 سورة)' : 'Juz 30 (Juz \'Amma - 37 Surahs)'}</span>
                        </div>
                        <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                          {isArabic ? 'من سورة النبأ (78) إلى سورة الناس (114)' : 'From An-Naba (78) to An-Nas (114)'}
                        </div>
                      </div>
                      {batchPreset === 'juz30' && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>

                    {/* Juz 29 (Tabarak) */}
                    <button
                      onClick={() => handleSelectPreset('juz29')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        batchPreset === 'juz29'
                          ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                          : isLight
                          ? 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                          : 'border-stone-800 bg-stone-950 hover:border-stone-700 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold flex items-center gap-1.5">
                          <span>{isArabic ? 'جزء تبارك (11 سورة)' : 'Juz 29 (Tabarak - 11 Surahs)'}</span>
                        </div>
                        <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                          {isArabic ? 'من سورة الملك (67) إلى سورة المرسلات (77)' : 'From Al-Mulk (67) to Al-Mursalat (77)'}
                        </div>
                      </div>
                      {batchPreset === 'juz29' && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>

                    {/* All 114 Texts */}
                    <button
                      onClick={() => handleSelectPreset('alltexts')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        batchPreset === 'alltexts'
                          ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                          : isLight
                          ? 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                          : 'border-stone-800 bg-stone-950 hover:border-stone-700 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold flex items-center gap-1.5">
                          <span>{isArabic ? 'جميع النصوص والترجمات (114 سورة)' : 'All 114 Surahs Text (~12 MB)'}</span>
                        </div>
                        <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                          {isArabic ? 'حفظ النصوص والتفاسير لجميع السور دون صوتيات' : 'Fast download of all Quran texts, tafsir & translation'}
                        </div>
                      </div>
                      {batchPreset === 'alltexts' && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>

                    {/* Custom Selection */}
                    <button
                      onClick={() => handleSelectPreset('custom')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between sm:col-span-2 ${
                        batchPreset === 'custom'
                          ? 'border-emerald-500 ring-2 ring-emerald-500 bg-emerald-500/10 font-bold text-emerald-600 dark:text-emerald-300'
                          : isLight
                          ? 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                          : 'border-stone-800 bg-stone-950 hover:border-stone-700 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold flex items-center gap-1.5">
                          <span>{isArabic ? 'تحديد مخصص للسور...' : 'Custom Surah Selection...'}</span>
                          <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-mono">
                            {selectedSurahsForBatch.length} {isArabic ? 'سورة مختارة' : 'selected'}
                          </span>
                        </div>
                        <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-stone-400'}`}>
                          {isArabic ? 'اختر أي مجموعة مخصصة من السور بحرية' : 'Manually pick any combination of Surahs to download'}
                        </div>
                      </div>
                      {batchPreset === 'custom' && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                    </button>
                  </div>
                </div>

                {/* Custom Multi-Select Surah Picker Accordion (if Custom is chosen) */}
                {batchPreset === 'custom' && (
                  <div className={`p-4 rounded-2xl border space-y-3 animate-fade-in ${
                    isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-950 border-stone-850'
                  }`}>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="relative flex-1 min-w-[140px]">
                        <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={batchCustomSearch}
                          onChange={(e) => setBatchCustomSearch(e.target.value)}
                          placeholder={isArabic ? 'بحث في السور...' : 'Search surahs...'}
                          className={`w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border focus:outline-hidden ${
                            isLight ? 'bg-slate-50 border-slate-200' : 'bg-stone-900 border-stone-800'
                          }`}
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={handleSelectAllSurahs}
                          className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold hover:bg-emerald-500/10 hover:border-emerald-500 transition-colors cursor-pointer"
                        >
                          {isArabic ? 'تحديد الكل (114)' : 'Select All (114)'}
                        </button>
                        <button
                          onClick={handleDeselectAllSurahs}
                          className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold hover:bg-rose-500/10 hover:border-rose-500 text-stone-400 hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          {isArabic ? 'إلغاء التحديد' : 'Deselect All'}
                        </button>
                      </div>
                    </div>

                    {/* Surahs Checklist Grid */}
                    <div className="max-h-48 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">
                      {SURAH_LIST
                        .filter(s => {
                          if (!batchCustomSearch.trim()) return true;
                          const q = batchCustomSearch.toLowerCase();
                          return s.englishName.toLowerCase().includes(q) || s.name.includes(q) || String(s.number) === q;
                        })
                        .map(s => {
                          const isChecked = selectedSurahsForBatch.includes(s.number);
                          return (
                            <button
                              key={s.number}
                              onClick={() => handleToggleSurahSelection(s.number)}
                              className={`p-2 rounded-xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                                isChecked
                                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold'
                                  : isLight
                                  ? 'border-slate-200 hover:border-slate-300 bg-slate-50/70 text-slate-700'
                                  : 'border-stone-800 hover:border-stone-700 bg-stone-900/60 text-stone-300'
                              }`}
                            >
                              <div className="truncate flex items-center gap-1.5">
                                <span className="font-mono text-[10px] opacity-75">{s.number}.</span>
                                <span className="truncate">{s.englishName}</span>
                              </div>
                              {isChecked ? (
                                <CheckSquare className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* 2. Audio & Translation Options Bar */}
                <div className={`p-4 rounded-2xl border space-y-3 ${
                  isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-950 border-stone-850'
                }`}>
                  <label className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isArabic ? '2. إعدادات الصوت والترجمة للتنزيل' : '2. Download Preferences & Reciter'}</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Reciter Selector */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold opacity-75">
                        {isArabic ? 'القارئ المراد تحميل تلاوته:' : 'Reciter for audio download:'}
                      </label>
                      <select
                        value={batchReciterSubfolder}
                        onChange={(e) => setBatchReciterSubfolder(e.target.value)}
                        disabled={!batchIncludeAudio}
                        className={`w-full text-xs p-2.5 rounded-xl border focus:outline-hidden disabled:opacity-40 cursor-pointer ${
                          isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-stone-900 border-stone-800 text-stone-100'
                        }`}
                      >
                        {RECITERS.map(r => (
                          <option key={r.id} value={r.subfolder}>
                            {r.name} ({r.arabicName}) - {r.style || 'Hafs'}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Checkbox Options */}
                    <div className="space-y-2 pt-1 sm:pt-4">
                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={batchIncludeAudio}
                          onChange={(e) => setBatchIncludeAudio(e.target.checked)}
                          className="w-4 h-4 rounded text-emerald-600 accent-emerald-600 cursor-pointer"
                        />
                        <span>{isArabic ? 'تحميل التلاوات الصوتية للآيات (MP3)' : 'Download Audio Recitations (MP3)'}</span>
                      </label>

                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={batchIncludeText}
                          onChange={(e) => setBatchIncludeText(e.target.checked)}
                          className="w-4 h-4 rounded text-emerald-600 accent-emerald-600 cursor-pointer"
                        />
                        <span>{isArabic ? 'تحميل النصوص والتفاسير والترجمة' : 'Download Texts & Translation Data'}</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 3. Action Button & Live Progress Console */}
                <div className="space-y-3 pt-1">
                  {!isBatchDownloading ? (
                    <button
                      onClick={handleStartBatchDownload}
                      disabled={selectedSurahsForBatch.length === 0 || (!batchIncludeAudio && !batchIncludeText)}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-98"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {isArabic 
                          ? `بدء التنزيل المسبق (${selectedSurahsForBatch.length} سورة مختارة)` 
                          : `Start Pre-Downloading (${selectedSurahsForBatch.length} Surahs)`}
                      </span>
                    </button>
                  ) : (
                    /* Live Batch Download Progress Console */
                    <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 space-y-3 animate-fade-in">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <div className="flex items-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-emerald-500" />
                          <span>{batchStatusText}</span>
                        </div>
                        <span className="font-mono text-sm">{batchProgress}%</span>
                      </div>

                      <div className="w-full h-2.5 bg-emerald-950/20 dark:bg-emerald-950/60 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 transition-all duration-300 rounded-full shadow-xs"
                          style={{ width: `${batchProgress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400">
                        <span>
                          {batchCurrentAyahProgress ? `${isArabic ? 'الآية' : 'Ayah'} ${batchCurrentAyahProgress.current} / ${batchCurrentAyahProgress.total}` : ''}
                        </span>
                        <button
                          onClick={handleCancelBatchDownload}
                          className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <StopCircle className="w-3 h-3" />
                          <span>{isArabic ? 'إيقاف التحميل' : 'Stop / Cancel'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SubTab 2: Device Inventory (114 Surahs) */}
            {activeCacheSubTab === 'inventory' && (
              <div className="space-y-3 animate-fade-in">
                {/* Search & Filter bar */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="relative flex-1 min-w-[160px]">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      placeholder={isArabic ? 'بحث في السور الـ 114...' : 'Search 114 Surahs...'}
                      className={`w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border focus:outline-hidden ${
                        isLight ? 'bg-white border-slate-200' : 'bg-stone-950 border-stone-850'
                      }`}
                    />
                  </div>

                  {/* Filter Chips */}
                  <div className="flex items-center gap-1 text-[11px]">
                    {(['all', 'full', 'text', 'uncached'] as const).map(f => (
                      <button
                        key={f}
                        onClick={() => setInventoryFilter(f)}
                        className={`px-2.5 py-1 rounded-xl font-semibold transition-colors cursor-pointer ${
                          inventoryFilter === f
                            ? 'bg-emerald-600 text-white'
                            : isLight
                            ? 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                            : 'bg-stone-950 border border-stone-850 text-stone-400 hover:text-white'
                        }`}
                      >
                        {f === 'all' && (isArabic ? 'الكل (114)' : 'All (114)')}
                        {f === 'full' && (isArabic ? 'كامل (نص وصوت)' : 'Full Offline')}
                        {f === 'text' && (isArabic ? 'نص فقط' : 'Text Only')}
                        {f === 'uncached' && (isArabic ? 'غير محمل' : 'Uncached')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 114 Surahs Explorable Table */}
                <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                  {SURAH_LIST
                    .filter(s => {
                      const cachedInfo = extendedStorage?.cachedSurahs.find(c => c.surahNumber === s.number);
                      if (inventoryFilter === 'full' && !cachedInfo?.isFullyCached) return false;
                      if (inventoryFilter === 'text' && (!cachedInfo?.isDataCached || cachedInfo.isFullyCached)) return false;
                      if (inventoryFilter === 'uncached' && cachedInfo) return false;

                      if (!inventorySearch.trim()) return true;
                      const q = inventorySearch.toLowerCase();
                      return s.englishName.toLowerCase().includes(q) || s.name.includes(q) || String(s.number) === q;
                    })
                    .map(s => {
                      const cachedInfo = extendedStorage?.cachedSurahs.find(c => c.surahNumber === s.number);
                      const isDownloadingThis = singleSurahDownloading === s.number;

                      return (
                        <div
                          key={s.number}
                          className={`p-2.5 rounded-2xl border flex items-center justify-between gap-3 text-xs transition-colors ${
                            isLight
                              ? 'bg-white border-slate-200 hover:border-emerald-300'
                              : isSepia
                              ? 'bg-[#eae0d0] border-[#cfc1b0]'
                              : 'bg-stone-950 border-stone-850 hover:border-emerald-500/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono font-bold text-[11px] ${
                              cachedInfo?.isFullyCached
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                                : isLight
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-stone-800 text-stone-300'
                            }`}>
                              {s.number}
                            </span>
                            <div>
                              <div className="font-bold flex items-center gap-1.5">
                                <span>{s.englishName}</span>
                                <span className="font-arabic opacity-75">({s.name})</span>
                              </div>
                              <div className="text-[10px] opacity-70 flex items-center gap-2">
                                <span>{s.numberOfAyahs} {isArabic ? 'آية' : 'verses'}</span>
                                <span>•</span>
                                <span>
                                  {cachedInfo && cachedInfo.audioCachedCount > 0 
                                    ? `${cachedInfo.audioCachedCount}/${s.numberOfAyahs} ${isArabic ? 'صوتيات' : 'audio files'}` 
                                    : (isArabic ? 'لا توجد صوتيات' : 'No audio cached')}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Status Badge */}
                            {cachedInfo?.isFullyCached ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>{isArabic ? 'كامل' : 'Full'}</span>
                              </span>
                            ) : cachedInfo?.isDataCached ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                                {isArabic ? 'نص وترجمة' : 'Text Only'}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-500/15 text-stone-500">
                                {isArabic ? 'غير محمل' : 'Not Cached'}
                              </span>
                            )}

                            {/* Download Single Surah Button */}
                            <button
                              onClick={() => handleDownloadSingleSurah(s.number, s.numberOfAyahs)}
                              disabled={isDownloadingThis}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                cachedInfo?.isFullyCached
                                  ? 'border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10'
                                  : 'border-slate-300 dark:border-stone-700 text-stone-400 hover:text-emerald-500 hover:border-emerald-500'
                              }`}
                              title={isArabic ? 'تحميل هذه السورة' : 'Download this Surah'}
                            >
                              {isDownloadingThis ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                              ) : (
                                <Download className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* Delete Surah Button */}
                            {cachedInfo && (
                              <button
                                onClick={() => handleRemoveSingleSurah(s.number, s.numberOfAyahs)}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                title={isArabic ? 'حذف هذه السورة من الذاكرة' : 'Remove from cache'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* SubTab 3: Reciter Audio Manager */}
            {activeCacheSubTab === 'reciters' && (
              <div className="space-y-3 animate-fade-in">
                <div className="text-xs font-semibold opacity-75">
                  {isArabic 
                    ? 'إدارة وحذف الملفات الصوتية الخاصة بكل قارئ بشكل منفصل لتوفير مساحة التخزين:' 
                    : 'Inspect and remove audio files for specific reciters to free up device storage:'}
                </div>

                {extendedStorage && extendedStorage.recitersBreakdown.length > 0 ? (
                  <div className="space-y-2">
                    {extendedStorage.recitersBreakdown.map(rec => (
                      <div
                        key={rec.subfolder}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                          isLight ? 'bg-white border-slate-200' : isSepia ? 'bg-[#eae0d0] border-[#cfc1b0]' : 'bg-stone-950 border-stone-850'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                            <Volume2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold">{rec.name} <span className="opacity-75 font-arabic">({rec.arabicName})</span></div>
                            <div className="text-[11px] opacity-70 flex items-center gap-2">
                              <span>{rec.cachedAyahsCount} {isArabic ? 'آية صوتية محفوظة' : 'cached verse audios'}</span>
                              <span>•</span>
                              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">~{rec.estimatedSizeMB} MB</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteReciterAudio(rec.subfolder)}
                          disabled={reciterDeleting === rec.subfolder}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {reciterDeleting === rec.subfolder ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>{isArabic ? 'حذف صوتيات القارئ' : 'Delete Audio'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={`p-6 rounded-2xl border text-center text-xs space-y-1.5 ${
                    isLight ? 'bg-white/60 border-slate-200 text-slate-500' : isSepia ? 'bg-[#eae0d0]/60 border-[#cfc1b0] text-[#7d6c5c]' : 'bg-stone-950/60 border-stone-850 text-stone-400'
                  }`}>
                    <Volume2 className="w-6 h-6 mx-auto opacity-40 text-stone-400" />
                    <p className="font-semibold">{isArabic ? 'لا توجد ملفات صوتية محفوظة لأي قارئ حالياً' : 'No audio recitations currently cached on this device'}</p>
                    <p className="text-[11px] opacity-75">{isArabic ? 'يمكنك تحميل باقة صوتية من تبويب "التحميل المسبق".' : 'You can pre-download recitations from the Pre-Download tab.'}</p>
                  </div>
                )}
              </div>
            )}

            {/* SubTab 4: Storage Cleanup */}
            {activeCacheSubTab === 'cleanup' && (
              <div className="space-y-4 animate-fade-in">
                {/* Category Selective Wipe Actions */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isArabic ? 'أدوات تفريغ الذاكرة الانتقائية' : 'Selective Storage Cleanup Tools'}</span>
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Clear Audio Only */}
                    <button
                      onClick={() => handleClearCategory('audio')}
                      disabled={isClearingCache || !extendedStorage || extendedStorage.totalCachedAudioFiles === 0}
                      className={`p-3 rounded-2xl border text-left text-xs transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-between ${
                        isLight ? 'bg-white border-amber-200 hover:bg-amber-50 text-slate-800' : 'bg-stone-950 border-amber-900/40 hover:bg-amber-950/20 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-amber-600 dark:text-amber-400">{isArabic ? 'مسح التلاوات الصوتية فقط' : 'Clear Audio Cache Only'}</div>
                        <div className="text-[10px] opacity-70">{isArabic ? 'يوفر مساحة الذاكرة مع الحفاظ على النصوص' : 'Free audio disk space while keeping Quran texts'}</div>
                      </div>
                      <Volume2 className="w-4 h-4 text-amber-500 shrink-0" />
                    </button>

                    {/* Clear Text Only */}
                    <button
                      onClick={() => handleClearCategory('data')}
                      disabled={isClearingCache || !extendedStorage || extendedStorage.breakdown.dataCount === 0}
                      className={`p-3 rounded-2xl border text-left text-xs transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-between ${
                        isLight ? 'bg-white border-indigo-200 hover:bg-indigo-50 text-slate-800' : 'bg-stone-950 border-indigo-900/40 hover:bg-indigo-950/20 text-stone-200'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-indigo-600 dark:text-indigo-400">{isArabic ? 'مسح نصوص وتفاسير السور فقط' : 'Clear Text Cache Only'}</div>
                        <div className="text-[10px] opacity-70">{isArabic ? 'مسح بيانات الـ JSON للنصوص' : 'Wipe stored JSON texts & translation data'}</div>
                      </div>
                      <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                    </button>
                  </div>

                  {/* Clear All Offline Data */}
                  <div className="pt-2">
                    {showClearConfirm ? (
                      <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-between gap-3 text-xs">
                        <div className="font-bold text-rose-600 dark:text-rose-400">
                          {isArabic ? 'هل أنت متأكد من مسح جميع بيانات وتلاوات المصحف؟' : 'Wipe all Quran offline caches on this device?'}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={handleClearAllOfflineData}
                            disabled={isClearingCache}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                          >
                            {isClearingCache ? (isArabic ? 'جاري المسح...' : 'Wiping...') : (isArabic ? 'تأكيد الحذف' : 'Confirm Wipe')}
                          </button>
                          <button
                            onClick={() => setShowClearConfirm(false)}
                            className="px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                          >
                            {isArabic ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowClearConfirm(true)}
                        disabled={!extendedStorage || (extendedStorage.totalCachedSurahs === 0 && extendedStorage.totalCachedAudioFiles === 0)}
                        className={`w-full py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 ${
                          isLight 
                            ? 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50' 
                            : 'bg-stone-950 border-rose-900/50 text-rose-400 hover:bg-rose-950/30'
                        }`}
                      >
                        <Trash2 className="w-4 h-4 text-rose-500" />
                        <span>{isArabic ? 'مسح جميع بيانات الذاكرة بالكامل (Wipe All)' : 'Wipe Complete Offline Cache'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className={`p-4 border-t flex items-center justify-between ${
          isLight ? 'border-slate-200 bg-slate-50' : isSepia ? 'border-[#dfd0bc] bg-[#f4ebd9]' : 'border-stone-800 bg-stone-950'
        }`}>
          <button
            onClick={onResetDefaults}
            className={`flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
              isLight ? 'text-slate-500 hover:text-slate-900' : isSepia ? 'text-[#634f43] hover:text-[#2b1f17]' : 'text-stone-400 hover:text-white'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.resetDefaults}</span>
          </button>

          <button
            onClick={onClose}
            className={`px-5 py-2 text-white rounded-xl text-xs font-bold transition-colors shadow-md cursor-pointer ${
              isSepia ? 'bg-[#14532d] hover:bg-[#15803d]' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

