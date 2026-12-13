import { Reciter } from '../types';

/**
 * Standard ayah count for all 114 Surahs of the Holy Quran (total 6236 verses).
 */
export const SURAH_AYAH_COUNTS: number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
  123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
  60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
  28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
  5, 4, 5, 6
];

/**
 * Calculate absolute/global verse index (1 to 6236) across the entire Quran.
 */
export function getGlobalAyahNumber(surahNumber: number, ayahNumber: number): number {
  let count = 0;
  for (let i = 0; i < surahNumber - 1 && i < SURAH_AYAH_COUNTS.length; i++) {
    count += SURAH_AYAH_COUNTS[i];
  }
  return count + ayahNumber;
}

/**
 * Construct the direct audio stream URL for a given reciter and verse.
 */
export function getAyahAudioUrl(
  reciter: Reciter | { subfolder?: string; type?: string; surahAudioServer?: string; id?: string },
  surahNumber: number,
  ayahNumber: number
): string {
  const paddedSurah = String(surahNumber).padStart(3, '0');
  const paddedAyah = String(ayahNumber).padStart(3, '0');

  // 1. Islamic Network CDN audio (e.g. Russian Elmir Kuliev, French Youssouf Leclerc, Chinese audio translation)
  if (reciter.type === 'islamic_network') {
    const globalAyah = getGlobalAyahNumber(surahNumber, ayahNumber);
    const folder = reciter.subfolder || 'ru.kuliev-audio';
    return `https://cdn.islamic.network/quran/audio/128/${folder}/${globalAyah}.mp3`;
  }

  // 2. Surah-level reciters (e.g. Khalid Al-Jalil, Hassan Saleh, Al-Zain Mohamed Ahmed, Al-Fateh Muhammad Zubair)
  if (reciter.type === 'surah') {
    const server = reciter.surahAudioServer || 'https://server10.mp3quran.net/jleel/';
    const cleanServer = server.endsWith('/') ? server : `${server}/`;
    return `${cleanServer}${paddedSurah}.mp3`;
  }

  // 3. Verse-by-verse EveryAyah CDN audio (Default for Mishary Alafasy, AbdulBaset, Fares Abbad, Ayman Swed, etc.)
  const subfolder = reciter.subfolder || 'Alafasy_128kbps';
  return `https://everyayah.com/data/${subfolder}/${paddedSurah}${paddedAyah}.mp3`;
}

/**
 * Construct full Surah streaming URL for a reciter.
 */
export function getSurahAudioUrl(
  reciter: Reciter | { subfolder?: string; type?: string; surahAudioServer?: string; id?: string },
  surahNumber: number
): string {
  const paddedSurah = String(surahNumber).padStart(3, '0');

  if (reciter.surahAudioServer) {
    const cleanServer = reciter.surahAudioServer.endsWith('/')
      ? reciter.surahAudioServer
      : `${reciter.surahAudioServer}/`;
    return `${cleanServer}${paddedSurah}.mp3`;
  }

  if (reciter.type === 'islamic_network') {
    // If verse by verse, fallback to first ayah or specific stream
    const globalAyah = getGlobalAyahNumber(surahNumber, 1);
    return `https://cdn.islamic.network/quran/audio/128/${reciter.subfolder}/${globalAyah}.mp3`;
  }

  // Fallback to EveryAyah first ayah
  return `https://everyayah.com/data/${reciter.subfolder || 'Alafasy_128kbps'}/${paddedSurah}001.mp3`;
}

/**
 * Get all audio URLs needed to cache an entire Surah for offline listening.
 */
export function getAllAyahAudioUrls(
  reciter: Reciter | { subfolder?: string; type?: string; surahAudioServer?: string; id?: string },
  surahNumber: number,
  numberOfAyahs: number
): string[] {
  if (reciter.type === 'surah') {
    return [getAyahAudioUrl(reciter, surahNumber, 1)];
  }

  const urls: string[] = [];
  for (let ayah = 1; ayah <= numberOfAyahs; ayah++) {
    urls.push(getAyahAudioUrl(reciter, surahNumber, ayah));
  }
  return urls;
}
