/* ==========================================================================
   AI Noble Quran - Service Worker & Advanced Offline Cache Engine
   Ensures Surah text, translations, word-by-word data, and audio recitations
   remain available seamlessly without an internet connection.
   ========================================================================== */

const CACHE_NAME_STATIC = 'ai-quran-static-v3';
const CACHE_NAME_DATA = 'ai-quran-data-v3';
const CACHE_NAME_AUDIO = 'ai-quran-audio-v2';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install Event: Pre-cache core shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME_STATIC).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Core static asset caching skipped during install:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate Event: Cleanup stale caches
self.addEventListener('activate', (event) => {
  const currentCaches = [CACHE_NAME_STATIC, CACHE_NAME_DATA, CACHE_NAME_AUDIO];
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (!currentCaches.includes(key)) {
            console.log('[SW] Deleting obsolete cache:', key);
            return caches.delete(key);
          }
          return null;
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Helper: Slice cached full audio response for HTMLMediaElement Byte Range requests
async function buildRangeAudioResponse(cachedResponse, rangeHeader) {
  try {
    const buffer = await cachedResponse.arrayBuffer();
    const total = buffer.byteLength;
    const match = /bytes=(\d+)-(\d+)?/.exec(rangeHeader);
    if (!match) return cachedResponse;

    const start = Math.min(Number(match[1]), Math.max(0, total - 1));
    const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
    const sliced = buffer.slice(start, end + 1);

    return new Response(sliced, {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(sliced.byteLength),
        'Content-Type': cachedResponse.headers.get('Content-Type') || 'audio/mpeg',
      },
    });
  } catch {
    return cachedResponse;
  }
}

// Fetch Event Strategy:
// 1. Audio (EveryAyah CDN, Islamic Network, MP3Quran, QuranCDN): Serve cached audio (with 206 Range support) or pass native media stream through untouched
// 2. Quran APIs (/api/quran/surah, api.alquran.cloud, api.quran.com): Stale-While-Revalidate / Network-First with Cache Fallback
// 3. Static Assets: Network-first with Cache Fallback
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle GET requests
  if (request.method !== 'GET') return;

  // 1. Audio recitations (.mp3 files from EveryAyah, QuranCDN, Islamic Network, MP3Quran)
  if (
    url.pathname.endsWith('.mp3') || 
    url.hostname.includes('everyayah.com') || 
    url.hostname.includes('audio.qurancdn.com') ||
    url.hostname.includes('cdn.islamic.network') ||
    url.hostname.includes('mp3quran.net')
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME_AUDIO);
        const cachedResponse = await cache.match(url.href);
        const rangeHeader = request.headers.get('range');

        if (cachedResponse) {
          if (rangeHeader && cachedResponse.type !== 'opaque') {
            return buildRangeAudioResponse(cachedResponse, rangeHeader);
          }
          return cachedResponse;
        }

        // Preserve browser's native request mode & Range headers (never force { mode: 'cors' } on <audio> requests)
        const networkResponse = await fetch(request);
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          !rangeHeader
        ) {
          cache.put(url.href, networkResponse.clone()).catch(() => {});
        }
        return networkResponse;
      })()
    );
    return;
  }

  // 2. Quran Text & Translation Data (/api/quran/surah/*, alquran.cloud, api.quran.com)
  if (
    url.pathname.startsWith('/api/quran/') ||
    url.hostname.includes('alquran.cloud') ||
    url.hostname.includes('quran.com')
  ) {
    event.respondWith(
      caches.open(CACHE_NAME_DATA).then(async (cache) => {
        try {
          // Try fetching fresh data first
          const networkResponse = await fetch(request);
          if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (networkError) {
          // Network failed: Serve cached copy
          const cachedResponse = await cache.match(request);
          if (cachedResponse) {
            console.log('[SW] Serving Surah data from offline cache:', request.url);
            return cachedResponse;
          }
          throw networkError;
        }
      })
    );
    return;
  }

  // 3. App Shell & Static assets: Stale While Revalidate
  if (
    request.destination === 'document' ||
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'image' ||
    request.destination === 'font'
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME_STATIC).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        }).catch(() => {
          return cachedResponse;
        });

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }
});

// Custom Message handler for direct explicit precaching triggered from UI
self.addEventListener('message', async (event) => {
  const data = event.data;
  if (!data || !data.type) return;
  const client = event.source;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  // 1. Cache single Surah
  if (data.type === 'CACHE_SURAH') {
    const { 
      surahNumber, 
      numberOfAyahs, 
      edition = 'en.sahih', 
      reciterSubfolder = 'Alafasy_128kbps', 
      reciterId = 7,
      includeAudio = true,
      includeText = true
    } = data;

    try {
      // Step A: Pre-cache text data
      if (includeText) {
        const dataCache = await caches.open(CACHE_NAME_DATA);
        const apiUrl = `/api/quran/surah/${surahNumber}?edition=${edition}&reciterId=${reciterId}`;
        try {
          const apiRes = await fetch(apiUrl);
          if (apiRes.ok) {
            await dataCache.put(apiUrl, apiRes.clone());
          }
        } catch (err) {
          console.warn('[SW] Pre-caching Surah API failed:', err);
        }

        const fallbackUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${edition}`;
        try {
          const fbRes = await fetch(fallbackUrl);
          if (fbRes.ok) {
            await dataCache.put(fallbackUrl, fbRes.clone());
          }
        } catch (err) {
          console.warn('[SW] Pre-caching fallback API failed:', err);
        }
      }

      // Step B: Pre-cache audio recitations
      let cachedAudioCount = 0;
      if (includeAudio && numberOfAyahs > 0) {
        const audioCache = await caches.open(CACHE_NAME_AUDIO);
        const paddedSurah = String(surahNumber).padStart(3, '0');

        for (let ayah = 1; ayah <= numberOfAyahs; ayah++) {
          const paddedAyah = String(ayah).padStart(3, '0');
          const audioUrl = `https://everyayah.com/data/${reciterSubfolder}/${paddedSurah}${paddedAyah}.mp3`;
          
          try {
            const match = await audioCache.match(audioUrl);
            if (!match) {
              const audioRes = await fetch(audioUrl, { mode: 'cors' });
              if (audioRes.ok || audioRes.type === 'opaque') {
                await audioCache.put(audioUrl, audioRes);
                cachedAudioCount++;
              }
            } else {
              cachedAudioCount++;
            }
          } catch (aErr) {
            console.warn(`[SW] Audio cache skipped for Ayah ${ayah}:`, aErr);
          }

          if (client && client.postMessage && (ayah % 5 === 0 || ayah === numberOfAyahs)) {
            client.postMessage({
              type: 'CACHE_PROGRESS',
              surahNumber,
              progress: Math.round((ayah / numberOfAyahs) * 100),
              currentAyah: ayah,
              totalAyahs: numberOfAyahs
            });
          }
        }
      }

      if (client && client.postMessage) {
        client.postMessage({
          type: 'CACHE_COMPLETE',
          surahNumber,
          cachedAudioCount,
          totalAyahs: numberOfAyahs
        });
      }
    } catch (error) {
      console.error('[SW] Error during explicit Surah caching:', error);
      if (client && client.postMessage) {
        client.postMessage({
          type: 'CACHE_ERROR',
          surahNumber,
          error: error.message || 'Unknown caching error'
        });
      }
    }
  }

  // 2. Cache Batch Surahs (e.g. Juz 30, essential surahs, or custom selection)
  if (data.type === 'CACHE_BATCH_SURAHS') {
    const { 
      surahs, // Array<{ number: number; numberOfAyahs: number }>
      edition = 'en.sahih',
      reciterSubfolder = 'Alafasy_128kbps',
      reciterId = 7,
      includeAudio = true,
      includeText = true
    } = data;

    try {
      const dataCache = await caches.open(CACHE_NAME_DATA);
      const audioCache = await caches.open(CACHE_NAME_AUDIO);
      const totalSurahs = surahs.length;

      for (let sIdx = 0; sIdx < totalSurahs; sIdx++) {
        const surah = surahs[sIdx];
        const sNum = surah.number;
        const numAyahs = surah.numberOfAyahs;

        // Cache text
        if (includeText) {
          const apiUrl = `/api/quran/surah/${sNum}?edition=${edition}&reciterId=${reciterId}`;
          try {
            const apiRes = await fetch(apiUrl);
            if (apiRes.ok) await dataCache.put(apiUrl, apiRes.clone());
          } catch (e) {
            // fallback
          }

          const fallbackUrl = `https://api.alquran.cloud/v1/surah/${sNum}/editions/quran-uthmani,${edition}`;
          try {
            const fbRes = await fetch(fallbackUrl);
            if (fbRes.ok) await dataCache.put(fallbackUrl, fbRes.clone());
          } catch (e) {
            // fallback
          }
        }

        // Cache audio
        if (includeAudio && numAyahs > 0) {
          const paddedSurah = String(sNum).padStart(3, '0');
          for (let a = 1; a <= numAyahs; a++) {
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
          }
        }

        // Batch progress broadcast
        const batchProgress = Math.round(((sIdx + 1) / totalSurahs) * 100);
        if (client && client.postMessage) {
          client.postMessage({
            type: 'CACHE_BATCH_PROGRESS',
            currentSurahIndex: sIdx + 1,
            totalSurahs,
            currentSurahNumber: sNum,
            batchProgress
          });
        }
      }

      if (client && client.postMessage) {
        client.postMessage({
          type: 'CACHE_BATCH_COMPLETE',
          totalSurahs
        });
      }
    } catch (err) {
      console.error('[SW] Batch caching error:', err);
      if (client && client.postMessage) {
        client.postMessage({
          type: 'CACHE_BATCH_ERROR',
          error: err.message || 'Batch caching failed'
        });
      }
    }
  }

  // 3. Cache All 114 Surahs Text Data (~15MB JSON)
  if (data.type === 'CACHE_ALL_TEXTS') {
    const { edition = 'en.sahih' } = data;
    try {
      const dataCache = await caches.open(CACHE_NAME_DATA);
      for (let s = 1; s <= 114; s++) {
        const apiUrl = `/api/quran/surah/${s}?edition=${edition}&reciterId=7`;
        try {
          const res = await fetch(apiUrl);
          if (res.ok) await dataCache.put(apiUrl, res.clone());
        } catch (e) {
          // ignore
        }

        const fallbackUrl = `https://api.alquran.cloud/v1/surah/${s}/editions/quran-uthmani,${edition}`;
        try {
          const fb = await fetch(fallbackUrl);
          if (fb.ok) await dataCache.put(fallbackUrl, fb.clone());
        } catch (e) {
          // ignore
        }

        if (client && client.postMessage && (s % 10 === 0 || s === 114)) {
          client.postMessage({
            type: 'CACHE_ALL_TEXTS_PROGRESS',
            currentSurah: s,
            totalSurahs: 114,
            progress: Math.round((s / 114) * 100)
          });
        }
      }

      if (client && client.postMessage) {
        client.postMessage({
          type: 'CACHE_ALL_TEXTS_COMPLETE',
          totalSurahs: 114
        });
      }
    } catch (err) {
      console.error('[SW] Cache all texts error:', err);
      if (client && client.postMessage) {
        client.postMessage({
          type: 'CACHE_ALL_TEXTS_ERROR',
          error: err.message
        });
      }
    }
  }

  // 4. Delete Single Surah Cache
  if (data.type === 'DELETE_SURAH_CACHE') {
    const { surahNumber, numberOfAyahs, reciterSubfolder, edition = 'en.sahih', reciterId = 7 } = data;
    try {
      const dataCache = await caches.open(CACHE_NAME_DATA);
      const audioCache = await caches.open(CACHE_NAME_AUDIO);

      // Delete data entries
      const apiUrl = `/api/quran/surah/${surahNumber}?edition=${edition}&reciterId=${reciterId}`;
      const fallbackUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${edition}`;
      await Promise.all([dataCache.delete(apiUrl), dataCache.delete(fallbackUrl)]);

      // Delete audio entries
      const paddedSurah = String(surahNumber).padStart(3, '0');
      const deletePromises = [];
      for (let a = 1; a <= numberOfAyahs; a++) {
        const paddedAyah = String(a).padStart(3, '0');
        const audioUrl = `https://everyayah.com/data/${reciterSubfolder}/${paddedSurah}${paddedAyah}.mp3`;
        deletePromises.push(audioCache.delete(audioUrl));
      }
      await Promise.all(deletePromises);

      if (client && client.postMessage) {
        client.postMessage({
          type: 'DELETE_SURAH_COMPLETE',
          surahNumber
        });
      }
    } catch (err) {
      console.error('[SW] Delete surah cache error:', err);
    }
  }

  // 5. Delete Audio for Specific Reciter
  if (data.type === 'DELETE_RECITER_AUDIO') {
    const { reciterSubfolder } = data;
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

      if (client && client.postMessage) {
        client.postMessage({
          type: 'DELETE_RECITER_COMPLETE',
          reciterSubfolder,
          deletedCount
        });
      }
    } catch (err) {
      console.error('[SW] Delete reciter audio error:', err);
    }
  }

  // 6. Clear Category of Cache ('data', 'audio', or 'all')
  if (data.type === 'CLEAR_CACHE_CATEGORY') {
    const { category } = data;
    try {
      if (category === 'data' || category === 'all') {
        const dataCache = await caches.open(CACHE_NAME_DATA);
        const keys = await dataCache.keys();
        await Promise.all(keys.map(k => dataCache.delete(k)));
      }
      if (category === 'audio' || category === 'all') {
        const audioCache = await caches.open(CACHE_NAME_AUDIO);
        const keys = await audioCache.keys();
        await Promise.all(keys.map(k => audioCache.delete(k)));
      }

      if (client && client.postMessage) {
        client.postMessage({
          type: 'CLEAR_CACHE_COMPLETE',
          category
        });
      }
    } catch (err) {
      console.error('[SW] Clear cache error:', err);
    }
  }

  // 7. Check Surah Cached Status
  if (data.type === 'CHECK_SURAH_CACHED') {
    const { surahNumber, numberOfAyahs, reciterSubfolder } = data;
    try {
      const audioCache = await caches.open(CACHE_NAME_AUDIO);
      const dataCache = await caches.open(CACHE_NAME_DATA);
      const paddedSurah = String(surahNumber).padStart(3, '0');

      let audioCount = 0;
      for (let ayah = 1; ayah <= numberOfAyahs; ayah++) {
        const paddedAyah = String(ayah).padStart(3, '0');
        const audioUrl = `https://everyayah.com/data/${reciterSubfolder}/${paddedSurah}${paddedAyah}.mp3`;
        const match = await audioCache.match(audioUrl);
        if (match) audioCount++;
      }

      const isDataCached = await dataCache.match(`/api/quran/surah/${surahNumber}`);

      if (client && client.postMessage) {
        client.postMessage({
          type: 'CHECK_SURAH_RESULT',
          surahNumber,
          isFullyCached: audioCount === numberOfAyahs,
          audioCachedCount: audioCount,
          totalAyahs: numberOfAyahs,
          isDataCached: !!isDataCached
        });
      }
    } catch (e) {
      // ignore
    }
  }
});
