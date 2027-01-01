import {
  FALLBACK_AL_FATIHA,
  FALLBACK_AR_RAHMAN,
  FALLBACK_SURAH_LIST,
  GERMAN_SURAH_MEANINGS,
  RECITERS,
  TRANSLATIONS,
} from '../data/constants';
import {
  FRENCH_SURAH_MEANINGS,
  SPANISH_SURAH_MEANINGS,
} from '../data/surahMeanings';
import {
  AyahData,
  ReciterId,
  SurahMeta,
  SurahPayload,
  TranslationLang,
  UiLang,
  WordTiming,
} from '../types';

const ALQURAN_API = 'https://api.alquran.cloud/v1';
const QURAN_COM_API = 'https://api.quran.com/api/v4';
const SURAH_LIST_KEY = 'nur_surah_list_v1';
const SURAH_CACHE_PREFIX = 'nur_surah_v1_';

const memorySurahCache = new Map<string, SurahPayload>();
let memorySurahList: SurahMeta[] | null = null;

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage full: prune oldest surah cache entries gently
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(SURAH_CACHE_PREFIX)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.slice(0, Math.ceil(keysToRemove.length / 2)).forEach((k) => {
        window.localStorage.removeItem(k);
      });
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota failures
    }
  }
}

export function getSurahMeaningLabel(
  meta: SurahMeta,
  uiLang: UiLang = 'de'
): string {
  if (uiLang === 'de' && GERMAN_SURAH_MEANINGS[meta.number]) {
    return GERMAN_SURAH_MEANINGS[meta.number];
  }
  if (uiLang === 'fr' && FRENCH_SURAH_MEANINGS[meta.number]) {
    return FRENCH_SURAH_MEANINGS[meta.number];
  }
  if (uiLang === 'es' && SPANISH_SURAH_MEANINGS[meta.number]) {
    return SPANISH_SURAH_MEANINGS[meta.number];
  }
  if (uiLang === 'ar') {
    return meta.name.replace(/^سُورَةُ\s*/, '');
  }
  return meta.englishNameTranslation;
}

export function getRevelationLabel(
  revelationType: 'Meccan' | 'Medinan',
  uiLang: 'de' | 'ar' | 'en' | 'fr' | 'es' = 'de'
): string {
  if (uiLang === 'ar') {
    return revelationType === 'Meccan' ? 'مكية' : 'مدنية';
  }
  if (uiLang === 'en') {
    return revelationType === 'Meccan' ? 'Meccan' : 'Medinan';
  }
  if (uiLang === 'fr') {
    return revelationType === 'Meccan' ? 'Mecquoise' : 'Médinoise';
  }
  if (uiLang === 'es') {
    return revelationType === 'Meccan' ? 'Mecana' : 'Medinense';
  }
  return revelationType === 'Meccan' ? 'Mekkanisch' : 'Medinensisch';
}

export function cleanBismillahFromAyah(
  surahNumber: number,
  numberInSurah: number,
  text: string
): string {
  // In Al-Fatiha (1), Bismillah IS verse 1. In At-Tawbah (9), there is no Bismillah.
  if (surahNumber === 1 || surahNumber === 9 || numberInSurah !== 1) {
    return text.trim();
  }
  // Al-Quran Cloud sometimes prepends Bismillah with different Unicode diacritics to Ayah 1.
  const normalized = text.trim();
  const bismillahVariants = [
    'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ',
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ',
    'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ ',
  ];
  for (const prefix of bismillahVariants) {
    if (normalized.startsWith(prefix)) {
      return normalized.slice(prefix.length).trim();
    }
  }
  // Generic first-4-words match if diacritics differ slightly
  const words = normalized.split(/\s+/);
  if (words.length > 4 && words[0].includes('ب') && words[0].includes('س') && words[3].includes('ر')) {
    const firstJoined = words.slice(0, 4).join(' ').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
    if (firstJoined.includes('بسم') && firstJoined.includes('الرحيم')) {
      return words.slice(4).join(' ').trim();
    }
  }
  return normalized;
}

export async function fetchSurahList(): Promise<SurahMeta[]> {
  if (memorySurahList) return memorySurahList;

  const cached = safeLocalGet(SURAH_LIST_KEY);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as SurahMeta[];
      if (Array.isArray(parsed) && parsed.length === 114) {
        memorySurahList = parsed;
        return parsed;
      }
    } catch {
      // Ignore corrupt cache
    }
  }

  try {
    const res = await fetch(`${ALQURAN_API}/surah`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const list: SurahMeta[] = (json.data || []).map(
      (item: {
        number: number;
        name: string;
        englishName: string;
        englishNameTranslation: string;
        numberOfAyahs: number;
        revelationType: 'Meccan' | 'Medinan';
      }) => ({
        number: item.number,
        name: item.name,
        englishName: item.englishName,
        englishNameTranslation: item.englishNameTranslation,
        numberOfAyahs: item.numberOfAyahs,
        revelationType: item.revelationType,
      })
    );
    if (list.length === 114) {
      memorySurahList = list;
      safeLocalSet(SURAH_LIST_KEY, JSON.stringify(list));
      return list;
    }
  } catch {
    // Graceful fallback if offline
  }

  return FALLBACK_SURAH_LIST;
}

interface RawEditionAyah {
  number: number;
  numberInSurah: number;
  text: string;
  audio?: string;
  audioSecondary?: string[];
  juz?: number;
  page?: number;
}

interface RawEdition {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
  ayahs: RawEditionAyah[];
}

export async function fetchSurah(
  surahNumber: number,
  lang: TranslationLang,
  reciter: ReciterId
): Promise<SurahPayload> {
  const cacheKey = `${SURAH_CACHE_PREFIX}${surahNumber}_${lang}_${reciter}`;

  const memHit = memorySurahCache.get(cacheKey);
  if (memHit) return memHit;

  const lsHit = safeLocalGet(cacheKey);
  if (lsHit) {
    try {
      const parsed = JSON.parse(lsHit) as SurahPayload;
      if (parsed && Array.isArray(parsed.ayahs) && parsed.ayahs.length > 0) {
        memorySurahCache.set(cacheKey, parsed);
        return parsed;
      }
    } catch {
      // Ignore corrupt cache
    }
  }

  const transOption = TRANSLATIONS.find((t) => t.id === lang) || TRANSLATIONS[0];
  const reciterOption = RECITERS.find((r) => r.id === reciter) || RECITERS[0];

  const editions = reciterOption.everyAyahFolder
    ? ['quran-uthmani', transOption.edition, 'en.transliteration'].join(',')
    : [
        'quran-uthmani',
        transOption.edition,
        'en.transliteration',
        reciterOption.edition,
      ].join(',');

  try {
    const res = await fetch(`${ALQURAN_API}/surah/${surahNumber}/editions/${editions}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const data: RawEdition[] = json.data;
    const minLen = reciterOption.everyAyahFolder ? 3 : 4;
    if (!Array.isArray(data) || data.length < minLen) {
      throw new Error('Incomplete editions payload');
    }

    const arabicEd = data[0];
    const transEd = data[1];
    const translitEd = data[2];
    const audioEd = reciterOption.everyAyahFolder ? null : data[3];

    const ayahs: AyahData[] = arabicEd.ayahs.map((a, idx) => {
      const paddedSurah = String(surahNumber).padStart(3, '0');
      const paddedAyah = String(a.numberInSurah).padStart(3, '0');
      const audioUrl = reciterOption.everyAyahFolder
        ? `https://everyayah.com/data/${reciterOption.everyAyahFolder}/${paddedSurah}${paddedAyah}.mp3`
        : audioEd?.ayahs[idx]?.audio ||
          `https://cdn.islamic.network/quran/audio/128/${reciterOption.edition}/${a.number}.mp3`;
      return {
        number: a.number,
        numberInSurah: a.numberInSurah,
        text: cleanBismillahFromAyah(surahNumber, a.numberInSurah, a.text),
        translation: transEd.ayahs[idx]?.text?.trim() || '',
        transliteration: translitEd.ayahs[idx]?.text?.trim() || '',
        audio: audioUrl,
        juz: a.juz,
        page: a.page,
      };
    });

    const payload: SurahPayload = {
      meta: {
        number: arabicEd.number,
        name: arabicEd.name,
        englishName: arabicEd.englishName,
        englishNameTranslation: arabicEd.englishNameTranslation,
        numberOfAyahs: arabicEd.numberOfAyahs,
        revelationType: arabicEd.revelationType,
      },
      ayahs,
      lang,
      reciter,
    };

    memorySurahCache.set(cacheKey, payload);
    safeLocalSet(cacheKey, JSON.stringify(payload));
    return payload;
  } catch {
    if (surahNumber === 55) return FALLBACK_AR_RAHMAN;
    return FALLBACK_AL_FATIHA;
  }
}

/**
 * Optional enrichment: fetch exact word-by-word millisecond timestamps from Quran.com API v4.
 * If the API is unreachable or missing segments for a reciter, returns an empty map so the UI
 * falls back seamlessly to weighted-duration word highlighting.
 */
export async function fetchWordTimingsMap(
  surahNumber: number,
  reciter: ReciterId
): Promise<Map<number, WordTiming[]>> {
  const reciterOption = RECITERS.find((r) => r.id === reciter);
  const map = new Map<number, WordTiming[]>();
  if (!reciterOption || !reciterOption.quranComId) return map;

  try {
    const res = await fetch(
      `${QURAN_COM_API}/chapter_recitations/${reciterOption.quranComId}/${surahNumber}?segments=true`
    );
    if (!res.ok) return map;
    const json = await res.json();
    const verseTimings = json?.audio_file?.timestamps;
    if (!Array.isArray(verseTimings)) return map;

    for (const vt of verseTimings) {
      const verseKey: string = vt.verse_key || '';
      const ayahNum = Number(verseKey.split(':')[1]);
      if (!ayahNum || !Array.isArray(vt.segments)) continue;

      const offsetMs = typeof vt.timestamp_from === 'number' ? vt.timestamp_from : 0;
      const timings: WordTiming[] = [];
      for (const seg of vt.segments) {
        if (Array.isArray(seg) && seg.length >= 3) {
          const wordIdx = Number(seg[0]) - 1;
          const startMs = Math.max(0, Number(seg[1]) - offsetMs);
          const endMs = Math.max(startMs + 60, Number(seg[2]) - offsetMs);
          if (wordIdx >= 0) {
            timings.push({ wordIndex: wordIdx, startMs, endMs });
          }
        }
      }
      if (timings.length > 0) {
        map.set(ayahNum, timings);
      }
    }
  } catch {
    // Graceful silent fallback to proportional word timing
  }

  return map;
}

export function getEstimatedWordIndex(
  arabicText: string,
  currentTimeSec: number,
  durationSec: number,
  wordTimings?: WordTiming[]
): number {
  const words = arabicText.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return -1;

  // 1. Exact API word segments if present
  if (wordTimings && wordTimings.length > 0) {
    const ms = currentTimeSec * 1000;
    for (let i = 0; i < wordTimings.length; i++) {
      const t = wordTimings[i];
      if (ms >= t.startMs && ms <= t.endMs) {
        return Math.min(words.length - 1, Math.max(0, t.wordIndex));
      }
    }
    // Check if passed a gap between words
    for (let i = wordTimings.length - 1; i >= 0; i--) {
      if (ms > wordTimings[i].endMs) {
        return Math.min(words.length - 1, Math.max(0, wordTimings[i].wordIndex));
      }
    }
  }

  // 2. Graceful proportional weighting by base Arabic letter length
  if (!durationSec || durationSec <= 0 || !Number.isFinite(durationSec)) return 0;
  const effectiveDuration = Math.max(0.2, durationSec * 0.94);
  const progress = Math.max(0, Math.min(1, currentTimeSec / effectiveDuration));

  const weights = words.map((w) => {
    const stripped = w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
    return Math.max(2, stripped.length + 1);
  });
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  let cumulative = 0;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i] / totalWeight;
    if (progress <= cumulative) return i;
  }
  return words.length - 1;
}
