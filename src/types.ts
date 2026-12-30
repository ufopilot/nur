export type VisualThemeId = 'emerald' | 'sapphire' | 'amber' | 'silver';
export type VisualModeId = 'aurora' | 'geometry' | 'minimal';
export type TranslationLang = 'de' | 'en' | 'fr' | 'es';
export type UiLang = 'de' | 'ar' | 'en' | 'fr' | 'es';
export type ReciterId =
  | 'alafasy'
  | 'ghamdi'
  | 'husary'
  | 'husarymujawwad'
  | 'abdulbasit'
  | 'minshawi'
  | 'sudais'
  | 'shuraym'
  | 'muaiqly'
  | 'shaatree'
  | 'ajamy'
  | 'rifai'
  | 'hudhaify'
  | 'ayyoub'
  | 'basfar';

export interface ThemePalette {
  id: VisualThemeId;
  label: string;
  bg: string;
  accent: string;
  accentMuted: string;
  auroraColors: [string, string, string];
  geometryStroke: string;
  geometryHighlight: string;
  particleColor: string;
  cardBgTop: string;
  cardBgBottom: string;
  swatch: string;
}

export interface ReciterOption {
  id: ReciterId;
  name: string;
  style: string;
  edition: string;
  quranComId: number;
  everyAyahFolder?: string;
}

export interface TranslationOption {
  id: TranslationLang;
  label: string;
  edition: string;
  author: string;
}

export interface SurahMeta {
  number: number;
  name: string; // Arabic
  englishName: string; // Transliteration e.g. Al-Faatiha
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface WordTiming {
  wordIndex: number;
  startMs: number;
  endMs: number;
}

export interface AyahData {
  number: number; // Global ayah number
  numberInSurah: number;
  text: string; // Arabic Uthmani
  translation: string;
  transliteration: string;
  audio: string;
  juz?: number;
  page?: number;
  wordTimings?: WordTiming[];
}

export interface SurahPayload {
  meta: SurahMeta;
  ayahs: AyahData[];
  lang: TranslationLang;
  reciter: ReciterId;
  isFallback?: boolean;
}

export interface BookmarkItem {
  surah: number;
  ayah: number;
  surahName: string;
  arabicName: string;
  snippet: string;
  createdAt: number;
}

export interface AppSettings {
  surah: number;
  ayah: number;
  reciter: ReciterId;
  lang: TranslationLang;
  uiLang: UiLang;
  theme: VisualThemeId;
  mode: VisualModeId;
  showTranslation: boolean;
  showTransliteration: boolean;
  wordHighlight: boolean;
  autoAdvance: boolean;
  repeatAyah: boolean;
  reactivity: number; // 0.3 to 1.6
  arabicScale: number; // 0.8 to 1.35
}

export interface AudioMetrics {
  energy: number; // 0..1 overall smoothed energy
  bass: number; // 0..1 low-frequency voice fundament
  mid: number; // 0..1 vocal formant range
  treble: number; // 0..1 breath/sibilance
  spectrum: number[]; // normalized 32 bands for subtle visualizers
  isLiveAnalyser: boolean; // true when Web Audio API FFT is active
}

export interface MoodCollection {
  id: string;
  label: string;
  description: string;
  surahs: number[];
}
