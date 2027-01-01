import { useMemo } from 'react';
import { BISMILLAH_ARABIC, THEME_PALETTES } from '../data/constants';
import { UI_COPY } from '../data/i18n';
import {
  getEstimatedWordIndex,
  getRevelationLabel,
  getSurahMeaningLabel,
} from '../services/quranApi';
import { AyahData, SurahMeta, TranslationLang, UiLang, VisualThemeId } from '../types';

interface AyahStageProps {
  meta: SurahMeta | null;
  ayah: AyahData | null;
  totalAyahs: number;
  lang: TranslationLang;
  uiLang: UiLang;
  theme: VisualThemeId;
  showTranslation: boolean;
  showTransliteration: boolean;
  wordHighlight: boolean;
  arabicScale: number;
  isPlaying: boolean;
  isLoading: boolean;
  isZen: boolean;
  currentTime: number;
  duration: number;
  onOpenSurahNav: () => void;
}

function getArabicFontSize(wordCount: number, scale: number): string {
  // Adaptive sizing so both short meditative verses and long narrative verses remain poised
  let baseRem = 3.15;
  if (wordCount > 45) baseRem = 1.65;
  else if (wordCount > 28) baseRem = 1.95;
  else if (wordCount > 18) baseRem = 2.28;
  else if (wordCount > 11) baseRem = 2.65;
  else if (wordCount <= 4) baseRem = 3.55;

  const minRem = Math.max(1.25, baseRem * 0.62 * scale);
  const idealVw = Math.max(2.6, baseRem * 1.18 * scale);
  const maxRem = baseRem * scale;
  return `clamp(${minRem.toFixed(2)}rem, ${idealVw.toFixed(2)}vw, ${maxRem.toFixed(2)}rem)`;
}

export function AyahStage({
  meta,
  ayah,
  totalAyahs,
  lang,
  uiLang,
  theme,
  showTranslation,
  showTransliteration,
  wordHighlight,
  arabicScale,
  isPlaying,
  isLoading,
  isZen,
  currentTime,
  duration,
  onOpenSurahNav,
}: AyahStageProps) {
  const palette = THEME_PALETTES[theme];
  const copy = UI_COPY[uiLang];

  const words = useMemo(() => {
    if (!ayah?.text) return [];
    return ayah.text.trim().split(/\s+/).filter(Boolean);
  }, [ayah?.text]);

  const activeWordIndex = useMemo(() => {
    if (!wordHighlight || !isPlaying || !ayah) return -1;
    return getEstimatedWordIndex(ayah.text, currentTime, duration, ayah.wordTimings);
  }, [wordHighlight, isPlaying, ayah, currentTime, duration]);

  const showBismillah =
    meta && ayah && ayah.numberInSurah === 1 && meta.number !== 1 && meta.number !== 9;

  if (isLoading && !ayah) {
    return (
      <main className="relative z-10 flex flex-col items-center justify-center w-full h-full px-6 text-center">
        <p className="text-sm tracking-wide text-white/50">{copy.loadingSurah}</p>
      </main>
    );
  }

  if (!meta || !ayah) {
    return (
      <main className="relative z-10 flex flex-col items-center justify-center w-full h-full px-6 text-center">
        <p className="text-sm text-white/60">{copy.noVerseData}</p>
      </main>
    );
  }

  const fontSize = getArabicFontSize(words.length, arabicScale);
  const meaning = getSurahMeaningLabel(meta, uiLang);
  const revelation = getRevelationLabel(meta.revelationType, uiLang);
  const displaySurahName =
    uiLang === 'ar' ? meta.name.replace(/^سُورَةُ\s*/, '') : meta.englishName;

  return (
    <main
      className={`relative z-10 flex flex-col items-center justify-center w-full h-full px-6 sm:px-10 lg:px-16 transition-all duration-500 ${
        isZen ? 'py-12' : 'pt-24 pb-32'
      }`}
    >
      <div
        key={`${meta.number}:${ayah.numberInSurah}`}
        className="animate-verse-enter flex flex-col items-center text-center w-full max-w-5xl max-h-full overflow-y-auto py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Quiet unboxed Surah metadata anchor */}
        <button
          type="button"
          onClick={onOpenSurahNav}
          className={`group flex items-center gap-2.5 text-xs tracking-wide text-white/55 hover:text-white/90 transition-all duration-300 mb-6 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 rounded px-2 py-1 ${
            isZen ? 'opacity-35 hover:opacity-80' : 'opacity-100'
          }`}
        >
          <span
            className={`${
              uiLang === 'ar' ? 'font-arabic-verse text-lg' : 'font-display-serif text-base'
            } text-white/85 group-hover:text-white transition-colors`}
          >
            {displaySurahName}
          </span>
          {uiLang !== 'ar' && (
            <>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>{meaning}</span>
            </>
          )}
          <span aria-hidden="true" className="text-white/25">
            ·
          </span>
          <span className="tabular-nums" dir="ltr">
            {meta.number}:{ayah.numberInSurah} / {totalAyahs}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-white/25">
            ·
          </span>
          <span className="hidden sm:inline">{revelation}</span>
        </button>

        {/* Ornamental Bismillah opening on verse 1 */}
        {showBismillah && (
          <div
            className="font-arabic-verse text-xl sm:text-2xl text-white/65 mb-7 tracking-normal"
            lang="ar"
            dir="rtl"
          >
            {BISMILLAH_ARABIC}
          </div>
        )}

        {/* Primary Arabic Verse with synchronized word-by-word illumination */}
        <div
          lang="ar"
          dir="rtl"
          className="font-arabic-verse w-full max-w-4xl leading-[2.15] sm:leading-[2.25] tracking-normal select-text transition-all duration-300"
          style={{
            fontSize,
            textShadow: '0 4px 36px rgba(0, 0, 0, 0.55)',
          }}
        >
          {words.map((word, idx) => {
            const isActive = activeWordIndex === idx;
            const isPast = activeWordIndex > -1 && idx < activeWordIndex;
            const isUpcoming = activeWordIndex > -1 && idx > activeWordIndex;

            let colorStyle = 'rgba(248, 250, 249, 0.95)';
            let glowStyle = 'none';

            if (activeWordIndex !== -1) {
              if (isActive) {
                colorStyle = '#ffffff';
                glowStyle = `0 0 28px ${palette.accentMuted}, 0 0 8px ${palette.accent}`;
              } else if (isPast) {
                colorStyle = 'rgba(242, 245, 244, 0.88)';
              } else if (isUpcoming) {
                colorStyle = 'rgba(226, 232, 230, 0.48)';
              }
            }

            return (
              <span
                key={`${idx}-${word}`}
                className="inline-block transition-all duration-300 ease-out mx-[0.14em]"
                style={{
                  color: colorStyle,
                  textShadow: isActive ? glowStyle : undefined,
                  transform: isActive ? 'translateY(-1px)' : 'translateY(0)',
                }}
              >
                {word}
              </span>
            );
          })}
          {/* End-of-verse Arabic medallion numeral */}
          <span
            className="inline-block mx-[0.22em] text-[0.54em] align-middle opacity-65 select-none"
            style={{ color: palette.accent }}
            aria-label={`Vers ${ayah.numberInSurah}`}
          >
            ﴿{ayah.numberInSurah.toLocaleString('ar-EG')}﴾
          </span>
        </div>

        {/* Hairline ornament divider */}
        {(showTransliteration || showTranslation) && (
          <div
            aria-hidden="true"
            className="w-16 h-px my-7 transition-opacity duration-500"
            style={{
              background: `linear-gradient(90deg, transparent, ${palette.accentMuted}, transparent)`,
            }}
          />
        )}

        {/* Optional phonetic transliteration */}
        {showTransliteration && ayah.transliteration && (
          <p className="font-display-serif italic text-base sm:text-lg text-white/62 max-w-2xl leading-relaxed mb-3 tracking-[0.01em]">
            {ayah.transliteration}
          </p>
        )}

        {/* Optional German / English / French translation */}
        {showTranslation && ayah.translation && (
          <p
            className={`text-sm sm:text-base lg:text-[1.08rem] font-light text-white/80 max-w-2xl leading-[1.75] tracking-[0.01em] transition-opacity duration-500 ${
              isZen ? 'opacity-70' : 'opacity-100'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {ayah.translation}
          </p>
        )}
      </div>
    </main>
  );
}
