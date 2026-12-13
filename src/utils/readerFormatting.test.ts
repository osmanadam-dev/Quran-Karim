import test from 'node:test';
import assert from 'node:assert/strict';
import { formatVerseMarkerNumber } from '../components/AyahEndMarker';
import { getScriptFontClass } from '../data/scriptPresets';
import { getAyahAudioUrl, getGlobalAyahNumber } from './audioUtils';
import { DEFAULT_SCHEDULE_CONFIG, calculateScheduledTheme } from '../context/ThemeContext';

test('formatVerseMarkerNumber converts Western digits to Arabic-Indic when enabled', () => {
  assert.equal(formatVerseMarkerNumber(1, true), '١');
  assert.equal(formatVerseMarkerNumber(286, true), '٢٨٦');
  assert.equal(formatVerseMarkerNumber(105, false), '105');
});

test('getScriptFontClass maps script presets and legacy IDs safely', () => {
  assert.equal(getScriptFontClass('uthmani'), 'font-uthmani');
  assert.equal(getScriptFontClass('indopak'), 'font-indopak');
  assert.equal(getScriptFontClass('warsh'), 'font-warsh');
  assert.equal(getScriptFontClass('scheherazade'), 'font-naskh');
  assert.equal(getScriptFontClass('digital'), 'font-digital');
  assert.equal(getScriptFontClass('unknown-id'), 'font-uthmani');
});

test('getGlobalAyahNumber and getAyahAudioUrl generate accurate recitation URLs', () => {
  assert.equal(getGlobalAyahNumber(1, 1), 1);
  assert.equal(getGlobalAyahNumber(2, 1), 8);
  assert.equal(getGlobalAyahNumber(114, 6), 6236);

  assert.equal(
    getAyahAudioUrl({ subfolder: 'Alafasy_128kbps' }, 2, 255),
    'https://everyayah.com/data/Alafasy_128kbps/002255.mp3'
  );
  assert.equal(
    getAyahAudioUrl({ type: 'islamic_network', subfolder: 'ru.kuliev-audio' }, 2, 1),
    'https://cdn.islamic.network/quran/audio/128/ru.kuliev-audio/8.mp3'
  );
  assert.equal(
    getAyahAudioUrl({ type: 'surah', surahAudioServer: 'https://server10.mp3quran.net/jleel' }, 18, 1),
    'https://server10.mp3quran.net/jleel/018.mp3'
  );
});

test('calculateScheduledTheme respects custom and solar schedules', () => {
  const custom = calculateScheduledTheme({
    ...DEFAULT_SCHEDULE_CONFIG,
    mode: 'custom',
    dayStartTime: '00:00',
    nightStartTime: '23:59',
    dayTheme: 'sepia',
    nightTheme: 'dark',
  });
  assert.equal(custom.mode, 'sepia');

  const solar = calculateScheduledTheme({
    ...DEFAULT_SCHEDULE_CONFIG,
    mode: 'solar_auto',
  });
  assert.ok(solar.mode === 'light' || solar.mode === 'sepia' || solar.mode === 'dark');
});
