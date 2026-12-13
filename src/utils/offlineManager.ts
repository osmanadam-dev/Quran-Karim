import { RECITERS } from '../data/quranMetadata';
import { getAllAyahAudioUrls } from './audioUtils';
import { Reciter } from '../types';

export interface SurahOfflineStatus {
  surahNumber: number;
  isCached: boolean;
  audioCachedCount: number;
  totalAyahs: number;
  isDataCached: boolean;
  isDownloading?: boolean;
  downloadProgress?: number;
}

export interface CachedSurahSummary {
  surahNumber: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  isDataCached: boolean;
  audioCachedCount: number;
  isFullyCached: boolean;
  cachedEditions: string[];
}

export interface ReciterStorageInfo {
  id: string;
  subfolder: string;
  name: string;
  arabicName: string;
  cachedAyahsCount: number;
  estimatedSizeMB: string;
}

export interface CacheCategoryBreakdown {
  dataCount: number;
  dataSizeMB: string;
  audioCount: number;
  audioSizeMB: string;
  staticCount: number;
  staticSizeMB: string;
  totalCount: number;
  totalSizeMB: string;
}

export interface SurahCacheDetailedItem {
  surahNumber: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  isDataCached: boolean;
  audioCachedCount: number;
  isFullyCached: boolean;
  cachedEditions: string[];
  cachedReciterSubfolders: string[];
}

export interface OfflineStorageOverview {
  isOnline: boolean;
  totalCachedSurahs: number;
  totalCachedAudioFiles: number;
  cachedSurahs: CachedSurahSummary[];
  cachedEditions: string[];
  estimatedSizeMB: string;
}

export interface ExtendedStorageOverview {
  isOnline: boolean;
  serviceWorkerStatus: {
    isSupported: boolean;
    isActive: boolean;
    state: string;
    scope?: string;
  };
  breakdown: CacheCategoryBreakdown;
  totalCachedSurahs: number;
  totalCachedAudioFiles: number;
  cachedSurahs: SurahCacheDetailedItem[];
  recitersBreakdown: ReciterStorageInfo[];
  cachedEditions: string[];
  estimatedSizeMB: string;
}

export interface BatchDownloadOptions {
  surahs: Array<{ number: number; numberOfAyahs: number; name: string; englishName: string }>;
  reciterSubfolder?: string;
  edition?: string;
  reciterId?: number;
  includeAudio?: boolean;
  includeText?: boolean;
}

export type BatchProgressCallback = (progress: {
  overallPercent: number;
  currentSurahIndex: number;
  totalSurahs: number;
  currentSurahNumber: number;
  currentSurahName: string;
  currentAyah: number;
  totalAyahsInCurrentSurah: number;
  statusText: string;
}) => void;

const CACHE_NAME_STATIC = 'ai-quran-static-v2';
const CACHE_NAME_DATA = 'ai-quran-data-v2';
const CACHE_NAME_AUDIO = 'ai-quran-audio-v2';

/**
 * Register the Service Worker
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    console.log('[SW] Service workers not supported in this browser/environment');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });
    console.log('[SW] Service worker registered successfully with scope:', registration.scope);
    return registration;
  } catch (err) {
    console.warn('[SW] Service worker registration failed:', err);
    return null;
  }
}

/**
 * Check Service Worker status and registration info
 */
export async function getServiceWorkerRegistrationInfo() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return { isSupported: false, isActive: false, state: 'unsupported' };
  }

  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const isCtrl = Boolean(navigator.serviceWorker.controller);
    return {
      isSupported: true,
      isActive: isCtrl || Boolean(reg?.active),
      state: reg?.active ? 'active' : reg?.installing ? 'installing' : reg?.waiting ? 'waiting' : 'none',
      scope: reg?.scope
    };
  } catch {
    return { isSupported: true, isActive: false, state: 'error' };
  }
}

/**
 * Check if the currently selected Surah (text, translation, and audio) is cached in CacheStorage
 */
export async function checkSurahOfflineStatus(
  surahNumber: number,
  numberOfAyahs: number,
  reciterSubfolder: string,
  edition: string = 'en.sahih',
  reciterId: number = 7
): Promise<SurahOfflineStatus> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return {
      surahNumber,
      isCached: false,
      audioCachedCount: 0,
      totalAyahs: numberOfAyahs,
      isDataCached: false
    };
  }

  try {
    const dataCache = await caches.open(CACHE_NAME_DATA);
    const audioCache = await caches.open(CACHE_NAME_AUDIO);

    // 1. Check API Data cache
    const apiUrl = `/api/quran/surah/${surahNumber}?edition=${edition}&reciterId=${reciterId}`;
    const fallbackUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${edition}`;
    
    const [hasApiMatch, hasFallbackMatch] = await Promise.all([
      dataCache.match(apiUrl),
      dataCache.match(fallbackUrl)
    ]);

    const isDataCached = Boolean(hasApiMatch || hasFallbackMatch);

    // 2. Check Audio files in Audio cache
    const paddedSurah = String(surahNumber).padStart(3, '0');
    let audioCachedCount = 0;

    const checkAyahAudio = async (ayah: number) => {
      const paddedAyah = String(ayah).padStart(3, '0');
      const audioUrl = `https://everyayah.com/data/${reciterSubfolder}/${paddedSurah}${paddedAyah}.mp3`;
      const match = await audioCache.match(audioUrl);
      return match ? 1 : 0;
    };

    const checks = [];
    for (let i = 1; i <= numberOfAyahs; i++) {
      checks.push(checkAyahAudio(i));
    }
    const results = await Promise.all(checks);
    audioCachedCount = results.reduce((acc: number, curr: number) => acc + curr, 0);

    const isAudioFullyCached = audioCachedCount >= numberOfAyahs;
    const isCached = isDataCached && (numberOfAyahs === 0 || isAudioFullyCached);

    return {
      surahNumber,
      isCached,
      audioCachedCount,
      totalAyahs: numberOfAyahs,
      isDataCached
    };
  } catch (err) {
    console.warn('[OfflineManager] Error checking status:', err);
    return {
      surahNumber,
      isCached: false,
      audioCachedCount: 0,
      totalAyahs: numberOfAyahs,
      isDataCached: false
    };
  }
}

/**
 * Deep inspection and storage audit of all CacheStorage items (Static, Data, Audio)
 */
export async function getExtendedStorageOverview(
  surahsList: Array<{ number: number; name: string; englishName: string; numberOfAyahs: number }>
): Promise<ExtendedStorageOverview> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const swInfo = await getServiceWorkerRegistrationInfo();

  if (typeof window === 'undefined' || !('caches' in window)) {
    return {
      isOnline,
      serviceWorkerStatus: swInfo,
      breakdown: {
        dataCount: 0,
        dataSizeMB: '0.0',
        audioCount: 0,
        audioSizeMB: '0.0',
        staticCount: 0,
        staticSizeMB: '0.0',
        totalCount: 0,
        totalSizeMB: '0.0'
      },
      totalCachedSurahs: 0,
      totalCachedAudioFiles: 0,
      cachedSurahs: [],
      recitersBreakdown: [],
      cachedEditions: ['en.sahih'],
      estimatedSizeMB: '0.0'
    };
  }

  try {
    const [staticCache, dataCache, audioCache] = await Promise.all([
      caches.open(CACHE_NAME_STATIC).catch(() => null),
      caches.open(CACHE_NAME_DATA).catch(() => null),
      caches.open(CACHE_NAME_AUDIO).catch(() => null)
    ]);

    const staticKeys = staticCache ? await staticCache.keys() : [];
    const dataKeys = dataCache ? await dataCache.keys() : [];
    const audioKeys = audioCache ? await audioCache.keys() : [];

    const cachedSurahMap = new Map<number, { data: boolean; audioCount: number; editions: Set<string>; reciters: Set<string> }>();
    const reciterCountMap = new Map<string, number>();

    // 1. Process Data Cache requests
    for (const req of dataKeys) {
      const url = req.url;
      const apiMatch = url.match(/\/api\/quran\/surah\/(\d+)/) || url.match(/\/surah\/(\d+)/);
      if (apiMatch) {
        const sNum = parseInt(apiMatch[1], 10);
        if (!cachedSurahMap.has(sNum)) {
          cachedSurahMap.set(sNum, { data: true, audioCount: 0, editions: new Set(), reciters: new Set() });
        } else {
          cachedSurahMap.get(sNum)!.data = true;
        }

        const editionMatch = url.match(/edition=([a-z0-9._-]+)/i) || url.match(/\/editions\/[^,]+,([a-z0-9._-]+)/i);
        if (editionMatch && cachedSurahMap.has(sNum)) {
          cachedSurahMap.get(sNum)!.editions.add(editionMatch[1]);
        }
      }
    }

    // 2. Process Audio Cache requests
    for (const req of audioKeys) {
      const url = req.url;
      // Pattern: everyayah.com/data/<reciterSubfolder>/<surah><ayah>.mp3
      const reciterMatch = url.match(/everyayah\.com\/data\/([^\/]+)\/(\d{3})(\d{3})\.mp3/);
      if (reciterMatch) {
        const reciterFolder = reciterMatch[1];
        const sNum = parseInt(reciterMatch[2], 10);

        // Reciter global count
        reciterCountMap.set(reciterFolder, (reciterCountMap.get(reciterFolder) || 0) + 1);

        if (!cachedSurahMap.has(sNum)) {
          cachedSurahMap.set(sNum, { data: false, audioCount: 1, editions: new Set(), reciters: new Set([reciterFolder]) });
        } else {
          const entry = cachedSurahMap.get(sNum)!;
          entry.audioCount += 1;
          entry.reciters.add(reciterFolder);
        }
      } else {
        const fallbackAudio = url.match(/(\d{3})(\d{3})\.mp3/);
        if (fallbackAudio) {
          const sNum = parseInt(fallbackAudio[1], 10);
          if (!cachedSurahMap.has(sNum)) {
            cachedSurahMap.set(sNum, { data: false, audioCount: 1, editions: new Set(), reciters: new Set() });
          } else {
            cachedSurahMap.get(sNum)!.audioCount += 1;
          }
        }
      }
    }

    // 3. Build Detailed Surah Cache list
    const cachedSurahs: SurahCacheDetailedItem[] = [];
    const allEditions = new Set<string>();

    for (const s of surahsList) {
      const info = cachedSurahMap.get(s.number);
      if (info && (info.data || info.audioCount > 0)) {
        const isFullyCached = info.data && info.audioCount >= s.numberOfAyahs;
        const editionsArr = Array.from(info.editions);
        editionsArr.forEach(e => allEditions.add(e));

        cachedSurahs.push({
          surahNumber: s.number,
          name: s.name,
          englishName: s.englishName,
          numberOfAyahs: s.numberOfAyahs,
          isDataCached: info.data,
          audioCachedCount: info.audioCount,
          isFullyCached,
          cachedEditions: editionsArr.length > 0 ? editionsArr : ['en.sahih'],
          cachedReciterSubfolders: Array.from(info.reciters)
        });
      }
    }

    // 4. Build Reciters Storage list
    const recitersBreakdown: ReciterStorageInfo[] = [];
    for (const [folder, count] of reciterCountMap.entries()) {
      const matchedReciter = RECITERS.find(r => r.subfolder === folder || r.id === folder);
      const estMB = (count * 0.35).toFixed(1);
      recitersBreakdown.push({
        id: matchedReciter?.id || folder,
        subfolder: folder,
        name: matchedReciter?.name || folder.replace(/_/g, ' '),
        arabicName: matchedReciter?.arabicName || folder,
        cachedAyahsCount: count,
        estimatedSizeMB: estMB
      });
    }

    // 5. Size calculations
    const dataSizeMB = (dataKeys.length * 0.12).toFixed(1);
    const audioSizeMB = (audioKeys.length * 0.35).toFixed(1);
    const staticSizeMB = (staticKeys.length * 0.08).toFixed(1);
    const totalSizeMB = (parseFloat(dataSizeMB) + parseFloat(audioSizeMB) + parseFloat(staticSizeMB)).toFixed(1);

    return {
      isOnline,
      serviceWorkerStatus: swInfo,
      breakdown: {
        dataCount: dataKeys.length,
        dataSizeMB,
        audioCount: audioKeys.length,
        audioSizeMB,
        staticCount: staticKeys.length,
        staticSizeMB,
        totalCount: staticKeys.length + dataKeys.length + audioKeys.length,
        totalSizeMB
      },
      totalCachedSurahs: cachedSurahs.length,
      totalCachedAudioFiles: audioKeys.length,
      cachedSurahs,
      recitersBreakdown,
      cachedEditions: Array.from(allEditions).length > 0 ? Array.from(allEditions) : ['en.sahih', 'ar.muyassar'],
      estimatedSizeMB: totalSizeMB
    };
  } catch (err) {
    console.warn('[OfflineManager] Error getting extended overview:', err);
    return {
      isOnline,
      serviceWorkerStatus: swInfo,
      breakdown: {
        dataCount: 0,
        dataSizeMB: '0.0',
        audioCount: 0,
        audioSizeMB: '0.0',
        staticCount: 0,
        staticSizeMB: '0.0',
        totalCount: 0,
        totalSizeMB: '0.0'
      },
      totalCachedSurahs: 0,
      totalCachedAudioFiles: 0,
      cachedSurahs: [],
      recitersBreakdown: [],
      cachedEditions: ['en.sahih'],
      estimatedSizeMB: '0.0'
    };
  }
}

/**
 * Audit all cached Surahs and audio from CacheStorage (Backwards compatible helper)
 */
export async function getOfflineStorageOverview(
  surahsList: Array<{ number: number; name: string; englishName: string; numberOfAyahs: number }>
): Promise<OfflineStorageOverview> {
  const extended = await getExtendedStorageOverview(surahsList);
  return {
    isOnline: extended.isOnline,
    totalCachedSurahs: extended.totalCachedSurahs,
    totalCachedAudioFiles: extended.totalCachedAudioFiles,
    cachedSurahs: extended.cachedSurahs,
    cachedEditions: extended.cachedEditions,
    estimatedSizeMB: extended.estimatedSizeMB
  };
}

/**
 * Pre-download an explicit batch of Surahs (e.g. Juz 30, essential surahs, or custom selection)
 */
export async function downloadBatchSurahs(
  options: BatchDownloadOptions,
  onProgress?: BatchProgressCallback,
  abortSignal?: { aborted: boolean }
): Promise<{ success: boolean; completedCount: number; errors: string[] }> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    throw new Error('Cache Storage API is not supported in this environment.');
  }

  const {
    surahs,
    reciterSubfolder = 'Alafasy_128kbps',
    edition = 'en.sahih',
    reciterId = 7,
    includeAudio = true,
    includeText = true
  } = options;

  const dataCache = await caches.open(CACHE_NAME_DATA);
  const audioCache = await caches.open(CACHE_NAME_AUDIO);

  const errors: string[] = [];
  let completedCount = 0;
  const totalSurahs = surahs.length;

  for (let sIdx = 0; sIdx < totalSurahs; sIdx++) {
    if (abortSignal?.aborted) {
      break;
    }

    const s = surahs[sIdx];
    const sNum = s.number;
    const numAyahs = s.numberOfAyahs;

    if (onProgress) {
      onProgress({
        overallPercent: Math.round((sIdx / totalSurahs) * 100),
        currentSurahIndex: sIdx + 1,
        totalSurahs,
        currentSurahNumber: sNum,
        currentSurahName: s.englishName,
        currentAyah: 0,
        totalAyahsInCurrentSurah: numAyahs,
        statusText: `Caching Surah ${s.englishName} (${sIdx + 1}/${totalSurahs})...`
      });
    }

    try {
      // 1. Text Data
      if (includeText) {
        const apiUrl = `/api/quran/surah/${sNum}?edition=${edition}&reciterId=${reciterId}`;
        try {
          const res = await fetch(apiUrl);
          if (res.ok) await dataCache.put(apiUrl, res.clone());
        } catch (e) {
          // ignore
        }

        const fallbackUrl = `https://api.alquran.cloud/v1/surah/${sNum}/editions/quran-uthmani,${edition}`;
        try {
          const fb = await fetch(fallbackUrl);
          if (fb.ok) await dataCache.put(fallbackUrl, fb.clone());
        } catch (e) {
          // ignore
        }
      }

      // 2. Audio Files
      if (includeAudio && numAyahs > 0) {
        const paddedSurah = String(sNum).padStart(3, '0');
        for (let a = 1; a <= numAyahs; a++) {
          if (abortSignal?.aborted) break;

          const paddedAyah = String(a).padStart(3, '0');
          const audioUrl = `https://everyayah.com/data/${reciterSubfolder}/${paddedSurah}${paddedAyah}.mp3`;
          
          try {
            const match = await audioCache.match(audioUrl);
            if (!match) {
              const res = await fetch(audioUrl, { mode: 'cors' });
              if (res.ok || res.type === 'opaque') {
                await audioCache.put(audioUrl, res);
              }
            }
          } catch (aErr) {
            // skip
          }

          if (onProgress && (a % 4 === 0 || a === numAyahs)) {
            const surahBase = (sIdx / totalSurahs) * 100;
            const surahPortion = (a / numAyahs) * (100 / totalSurahs);
            onProgress({
              overallPercent: Math.round(surahBase + surahPortion),
              currentSurahIndex: sIdx + 1,
              totalSurahs,
              currentSurahNumber: sNum,
              currentSurahName: s.englishName,
              currentAyah: a,
              totalAyahsInCurrentSurah: numAyahs,
              statusText: `Caching Ayah ${a}/${numAyahs} in ${s.englishName}...`
            });
          }
        }
      }

      completedCount++;
    } catch (sErr: any) {
      console.warn(`Error caching surah ${sNum}:`, sErr);
      errors.push(`Surah ${s.englishName}: ${sErr.message || 'Download error'}`);
    }
  }

  // Notify service worker
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'BATCH_CACHE_UPDATED',
      count: completedCount
    });
  }

  if (onProgress) {
    onProgress({
      overallPercent: 100,
      currentSurahIndex: totalSurahs,
      totalSurahs,
      currentSurahNumber: surahs[totalSurahs - 1]?.number || 114,
      currentSurahName: surahs[totalSurahs - 1]?.englishName || '',
      currentAyah: 0,
      totalAyahsInCurrentSurah: 0,
      statusText: `Pre-download completed (${completedCount}/${totalSurahs} Surahs cached)!`
    });
  }

  return {
    success: errors.length === 0,
    completedCount,
    errors
  };
}

/**
 * Pre-cache text & translation for all 114 Surahs (~12 MB JSON)
 */
export async function downloadAllSurahsText(
  edition: string = 'en.sahih',
  onProgress?: (progressPercent: number, currentSurah: number) => void,
  abortSignal?: { aborted: boolean }
): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;

  const dataCache = await caches.open(CACHE_NAME_DATA);

  for (let s = 1; s <= 114; s++) {
    if (abortSignal?.aborted) break;

    const apiUrl = `/api/quran/surah/${s}?edition=${edition}&reciterId=7`;
    try {
      const res = await fetch(apiUrl);
      if (res.ok) await dataCache.put(apiUrl, res.clone());
    } catch {
      // ignore
    }

    const fallbackUrl = `https://api.alquran.cloud/v1/surah/${s}/editions/quran-uthmani,${edition}`;
    try {
      const fb = await fetch(fallbackUrl);
      if (fb.ok) await dataCache.put(fallbackUrl, fb.clone());
    } catch {
      // ignore
    }

    if (onProgress) {
      onProgress(Math.round((s / 114) * 100), s);
    }
  }

  return true;
}

/**
 * Remove audio cached for a specific reciter while preserving other data
 */
export async function deleteReciterAudioFromCache(reciterSubfolder: string): Promise<number> {
  if (typeof window === 'undefined' || !('caches' in window)) return 0;

  try {
    const audioCache = await caches.open(CACHE_NAME_AUDIO);
    const requests = await audioCache.keys();
    let deletedCount = 0;

    for (const req of requests) {
      if (req.url.includes(`/data/${reciterSubfolder}/`)) {
        await audioCache.delete(req);
        deletedCount++;
      }
    }

    return deletedCount;
  } catch (err) {
    console.error('Error removing reciter audio:', err);
    return 0;
  }
}

/**
 * Clear a specific cache category ('data', 'audio', or 'all')
 */
export async function clearCacheCategory(category: 'data' | 'audio' | 'all'): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;

  try {
    if (category === 'data' || category === 'all') {
      const dataCache = await caches.open(CACHE_NAME_DATA);
      const dKeys = await dataCache.keys();
      await Promise.all(dKeys.map(k => dataCache.delete(k)));
    }

    if (category === 'audio' || category === 'all') {
      const audioCache = await caches.open(CACHE_NAME_AUDIO);
      const aKeys = await audioCache.keys();
      await Promise.all(aKeys.map(k => audioCache.delete(k)));
    }

    return true;
  } catch (err) {
    console.error('Error clearing cache category:', err);
    return false;
  }
}

/**
 * Clear all cached Quran data and audio from device
 */
export async function clearAllOfflineCache(): Promise<boolean> {
  return clearCacheCategory('all');
}

export const clearAllOfflineCaches = clearAllOfflineCache;

/**
 * Explicitly cache the selected Surah's text, translation, word-by-word data, and audio recitations
 */
export async function downloadSurahForOffline(
  surahNumber: number,
  numberOfAyahs: number,
  reciterSubfolder: string,
  edition: string = 'en.sahih',
  reciterId: number = 7,
  onProgress?: (progress: number, currentAyah: number, totalAyahs: number) => void
): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    throw new Error('Cache Storage API is not supported in this browser.');
  }

  try {
    const dataCache = await caches.open(CACHE_NAME_DATA);
    const audioCache = await caches.open(CACHE_NAME_AUDIO);

    // Step 1: Cache Surah Text, Translation & Word Data
    if (onProgress) onProgress(5, 0, numberOfAyahs);

    const apiUrl = `/api/quran/surah/${surahNumber}?edition=${edition}&reciterId=${reciterId}`;
    try {
      const apiRes = await fetch(apiUrl);
      if (apiRes.ok) {
        await dataCache.put(apiUrl, apiRes.clone());
      }
    } catch (err) {
      console.warn('API caching error, attempting direct fallback:', err);
    }

    const fallbackUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${edition}`;
    try {
      const fbRes = await fetch(fallbackUrl);
      if (fbRes.ok) {
        await dataCache.put(fallbackUrl, fbRes.clone());
      }
    } catch (err) {
      console.warn('Fallback caching error:', err);
    }

    if (onProgress) onProgress(10, 0, numberOfAyahs);

    // Step 2: Download and Cache Audio for all verses / surah
    const reciterObj = RECITERS.find(r => r.subfolder === reciterSubfolder || r.id === reciterSubfolder) || {
      id: 'custom',
      subfolder: reciterSubfolder,
      type: 'verse' as const
    };

    const audioUrls = getAllAyahAudioUrls(reciterObj as Reciter, surahNumber, numberOfAyahs);
    let completedAyahs = 0;
    const totalFiles = audioUrls.length;

    for (const audioUrl of audioUrls) {
      try {
        const existing = await audioCache.match(audioUrl);
        if (!existing) {
          const res = await fetch(audioUrl, { mode: 'cors' });
          if (res.ok || res.type === 'opaque') {
            await audioCache.put(audioUrl, res);
          }
        }
      } catch (aErr) {
        console.warn(`Could not cache audio file ${audioUrl}:`, aErr);
      }

      completedAyahs++;
      const currentPercent = 10 + Math.round((completedAyahs / totalFiles) * 90);
      if (onProgress) {
        onProgress(currentPercent, completedAyahs, totalFiles);
      }
    }

    // Inform Service Worker if active
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'CACHE_SURAH',
        surahNumber,
        numberOfAyahs,
        edition,
        reciterSubfolder,
        reciterId
      });
    }

    return true;
  } catch (error) {
    console.error('Failed to download Surah for offline access:', error);
    throw error;
  }
}

/**
 * Remove a cached Surah from offline cache to free device storage
 */
export async function removeSurahFromOfflineCache(
  surahNumber: number,
  numberOfAyahs: number,
  reciterSubfolder: string,
  edition: string = 'en.sahih',
  reciterId: number = 7
): Promise<boolean> {
  if (typeof window === 'undefined' || !('caches' in window)) return false;

  try {
    const dataCache = await caches.open(CACHE_NAME_DATA);
    const audioCache = await caches.open(CACHE_NAME_AUDIO);

    // Delete API entries
    const apiUrl = `/api/quran/surah/${surahNumber}?edition=${edition}&reciterId=${reciterId}`;
    const fallbackUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${edition}`;
    await Promise.all([
      dataCache.delete(apiUrl),
      dataCache.delete(fallbackUrl)
    ]);

    // Delete Audio entries using getAllAyahAudioUrls
    const reciterObj = RECITERS.find(r => r.subfolder === reciterSubfolder || r.id === reciterSubfolder) || {
      id: 'custom',
      subfolder: reciterSubfolder,
      type: 'verse' as const
    };
    const audioUrls = getAllAyahAudioUrls(reciterObj as Reciter, surahNumber, numberOfAyahs);
    await Promise.all(audioUrls.map(url => audioCache.delete(url)));

    return true;
  } catch (err) {
    console.warn('Error clearing offline cache for surah:', err);
    return false;
  }
}


