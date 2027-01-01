import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FEATURED_SURAH_NUMBERS,
  MOOD_COLLECTIONS,
  THEME_PALETTES,
} from '../data/constants';
import { UI_COPY } from '../data/i18n';
import { getRevelationLabel, getSurahMeaningLabel } from '../services/quranApi';
import { SurahMeta, TranslationLang, UiLang, VisualThemeId } from '../types';

type FilterTab = 'all' | 'moods' | 'meccan' | 'medinan' | 'short' | 'medium' | 'long';

interface SurahDrawerProps {
  open: boolean;
  surahs: SurahMeta[];
  currentSurah: number;
  currentAyah: number;
  currentTotalAyahs: number;
  lang: TranslationLang;
  uiLang: UiLang;
  theme: VisualThemeId;
  onClose: () => void;
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
}

const FILTER_TAB_IDS: FilterTab[] = [
  'all',
  'moods',
  'meccan',
  'medinan',
  'short',
  'medium',
  'long',
];

export function SurahDrawer({
  open,
  surahs,
  currentSurah,
  currentAyah,
  currentTotalAyahs,
  lang,
  uiLang,
  theme,
  onClose,
  onSelectSurah,
}: SurahDrawerProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [jumpInput, setJumpInput] = useState('');

  const palette = THEME_PALETTES[theme];
  const copy = UI_COPY[uiLang];
  const isRtl = uiLang === 'ar';

  const surahByNumber = useMemo(() => {
    const map = new Map<number, SurahMeta>();
    for (const s of surahs) map.set(s.number, s);
    return map;
  }, [surahs]);

  const featured = useMemo(
    () =>
      FEATURED_SURAH_NUMBERS.map((num) => surahByNumber.get(num)).filter(
        (s): s is SurahMeta => Boolean(s)
      ),
    [surahByNumber]
  );

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return surahs.filter((s) => {
      if (activeTab === 'meccan' && s.revelationType !== 'Meccan') return false;
      if (activeTab === 'medinan' && s.revelationType !== 'Medinan') return false;
      if (activeTab === 'short' && s.numberOfAyahs > 25) return false;
      if (activeTab === 'medium' && (s.numberOfAyahs <= 25 || s.numberOfAyahs > 100)) return false;
      if (activeTab === 'long' && s.numberOfAyahs <= 100) return false;

      if (!q) return true;
      const meaning = getSurahMeaningLabel(s, uiLang).toLowerCase();
      return (
        String(s.number).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        meaning.includes(q) ||
        s.name.includes(q)
      );
    });
  }, [surahs, query, activeTab, lang]);

  const handleAyahJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= currentTotalAyahs) {
      onSelectSurah(currentSurah, num);
      setJumpInput('');
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={copy.surahsHeading}
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`fixed top-0 ${
          isRtl ? 'right-0 border-l' : 'left-0 border-r'
        } z-50 h-full w-full max-w-md glass-panel border-white/[0.09] flex flex-col transition-transform duration-300 ease-out ${
          open
            ? 'translate-x-0'
            : isRtl
            ? 'translate-x-full'
            : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/[0.07]">
          <div>
            <h2 className="font-display-serif text-2xl font-medium text-white">
              {copy.surahsHeading}
            </h2>
            <p className="text-xs text-white/45 mt-0.5 tabular-nums">
              {copy.surahsCount(surahs.length, currentSurah, currentAyah)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/55 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & direct verse jump */}
        <div className="px-6 pt-4 pb-3 space-y-3 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className={`w-3.5 h-3.5 text-white/40 absolute ${
                  isRtl ? 'right-3' : 'left-3'
                } top-1/2 -translate-y-1/2 pointer-events-none`}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className={`w-full bg-white/[0.04] border border-white/[0.08] rounded-xl ${
                  isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
                } py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/25 transition-colors`}
              />
            </div>

            <form onSubmit={handleAyahJump} className="flex items-center shrink-0">
              <input
                type="number"
                min={1}
                max={currentTotalAyahs}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder={copy.ayahJumpPlaceholder}
                aria-label={copy.ayahJumpLabel}
                className="w-16 bg-white/[0.04] border border-white/[0.08] rounded-xl px-2.5 py-2 text-xs tabular-nums text-white placeholder:text-white/35 focus:outline-none focus:border-white/25 transition-colors"
              />
            </form>
          </div>

          {/* Interactive filter tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {FILTER_TAB_IDS.map((tabId) => {
              const active = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white/[0.1] text-white font-medium'
                      : 'text-white/50 hover:text-white/85 hover:bg-white/[0.04]'
                  }`}
                  style={active ? { color: palette.accent } : undefined}
                >
                  {copy.tabs[tabId]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* Curated moods view */}
          {activeTab === 'moods' && !query.trim() ? (
            <div className="space-y-6">
              {MOOD_COLLECTIONS.map((col) => {
                const moodText = copy.moods[col.id] || {
                  label: col.label,
                  description: col.description,
                };
                return (
                  <section key={col.id}>
                    <div className="mb-2.5">
                      <h3 className="text-sm font-medium text-white/90">{moodText.label}</h3>
                      <p className="text-xs text-white/45 mt-0.5">{moodText.description}</p>
                    </div>
                    <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                      {col.surahs.map((num) => {
                        const s = surahByNumber.get(num);
                        if (!s) return null;
                        const isCurrent = s.number === currentSurah;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              onSelectSurah(s.number, 1);
                              onClose();
                            }}
                            className="w-full flex items-center justify-between gap-3 py-2.5 text-start hover:bg-white/[0.03] transition-colors cursor-pointer px-1"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className="font-mono text-xs tabular-nums w-6 shrink-0"
                                style={{
                                  color: isCurrent ? palette.accent : 'rgba(255,255,255,0.4)',
                                }}
                              >
                                {s.number}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm text-white/90 truncate">
                                  {isRtl ? s.name.replace(/^سُورَةُ\s*/, '') : s.englishName}
                                </p>
                                <p className="text-xs text-white/45 truncate">
                                  {isRtl ? s.englishName : getSurahMeaningLabel(s, uiLang)} ·{' '}
                                  <span className="tabular-nums">
                                    {s.numberOfAyahs} {copy.versesLabel}
                                  </span>
                                </p>
                              </div>
                            </div>
                            <span
                              className="font-arabic-verse text-lg text-white/75 shrink-0"
                              lang="ar"
                              dir="rtl"
                            >
                              {s.name.replace(/^سُورَةُ\s*/, '')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <>
              {/* Featured quick picks on unfiltered All tab */}
              {activeTab === 'all' && !query.trim() && featured.length > 0 && (
                <section>
                  <h3 className="text-xs font-medium text-white/45 mb-2.5">
                    {copy.featuredTitle}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {featured.map((s) => {
                      const isCurrent = s.number === currentSurah;
                      return (
                        <button
                          key={s.number}
                          type="button"
                          onClick={() => {
                            onSelectSurah(s.number, 1);
                            onClose();
                          }}
                          className={`text-start px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-white/[0.07] border-white/20'
                              : 'bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.055]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-white/90 font-medium truncate">
                              {isRtl ? s.name.replace(/^سُورَةُ\s*/, '') : s.englishName}
                            </span>
                            <span
                              className="font-mono text-[11px] tabular-nums shrink-0"
                              style={{
                                color: isCurrent ? palette.accent : 'rgba(255,255,255,0.4)',
                              }}
                            >
                              {s.number}
                            </span>
                          </div>
                          <p className="text-[11px] text-white/45 mt-0.5 truncate">
                            {isRtl ? s.englishName : getSurahMeaningLabel(s, uiLang)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Full list */}
              <section>
                {filteredSurahs.length === 0 ? (
                  <p className="text-xs text-white/45 py-8 text-center">
                    {copy.noSurahFound}
                  </p>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {filteredSurahs.map((s) => {
                      const isCurrent = s.number === currentSurah;
                      const isMedinan = s.revelationType === 'Medinan';
                      return (
                        <button
                          key={s.number}
                          type="button"
                          onClick={() => {
                            onSelectSurah(s.number, 1);
                            onClose();
                          }}
                          className={`w-full flex items-center justify-between gap-3 py-3 text-start transition-colors cursor-pointer px-2 -mx-2 rounded-lg ${
                            isCurrent ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className="font-mono text-xs tabular-nums w-7 shrink-0"
                              style={{
                                color: isCurrent ? palette.accent : 'rgba(255,255,255,0.4)',
                              }}
                            >
                              {s.number}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-sm truncate ${
                                  isCurrent ? 'text-white font-medium' : 'text-white/88'
                                }`}
                              >
                                {isRtl ? s.name.replace(/^سُورَةُ\s*/, '') : s.englishName}
                              </p>
                              <p className="text-xs text-white/45 truncate mt-0.5">
                                {isRtl ? s.englishName : getSurahMeaningLabel(s, uiLang)}
                                <span aria-hidden="true" className="mx-1.5 text-white/25">
                                  ·
                                </span>
                                <span className="tabular-nums">
                                  {s.numberOfAyahs} {copy.versesLabel}
                                </span>
                                <span aria-hidden="true" className="mx-1.5 text-white/25">
                                  ·
                                </span>
                                <span style={isMedinan ? { color: palette.accent } : undefined}>
                                  {getRevelationLabel(s.revelationType, uiLang)}
                                </span>
                              </p>
                            </div>
                          </div>
                          <span
                            className="font-arabic-verse text-lg text-white/75 shrink-0"
                            lang="ar"
                            dir="rtl"
                          >
                            {s.name.replace(/^سُورَةُ\s*/, '')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
