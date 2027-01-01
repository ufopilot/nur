/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Maximize2, Minimize2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppearancePopover } from './components/AppearancePopover';
import { AyahStage } from './components/AyahStage';
import { BookmarksDrawer } from './components/BookmarksDrawer';
import { ExportModal } from './components/ExportModal';
import { PlayerDock } from './components/PlayerDock';
import { SurahDrawer } from './components/SurahDrawer';
import { VisualizerCanvas } from './components/VisualizerCanvas';
import {
  DEFAULT_SETTINGS,
  FALLBACK_SURAH_LIST,
  RECITERS,
  THEME_PALETTES,
  TRANSLATIONS,
} from './data/constants';
import { UI_COPY } from './data/i18n';
import { AudioEngine } from './services/audioEngine';
import {
  fetchSurah,
  fetchSurahList,
  fetchWordTimingsMap,
} from './services/quranApi';
import {
  AppSettings,
  BookmarkItem,
  ReciterId,
  SurahMeta,
  SurahPayload,
  TranslationLang,
  UiLang,
  VisualModeId,
  VisualThemeId,
} from './types';

const SETTINGS_KEY = 'nur_settings_v1';
const BOOKMARKS_KEY = 'nur_bookmarks_v1';

function parseHashState(): Partial<AppSettings> {
  try {
    const raw = window.location.hash.replace(/^#/, '');
    if (!raw) return {};
    const params = new URLSearchParams(raw);
    const out: Partial<AppSettings> = {};

    const s = parseInt(params.get('surah') || '', 10);
    if (!Number.isNaN(s) && s >= 1 && s <= 114) out.surah = s;

    const a = parseInt(params.get('ayah') || '', 10);
    if (!Number.isNaN(a) && a >= 1) out.ayah = a;

    const theme = params.get('theme') as VisualThemeId;
    if (theme && theme in THEME_PALETTES) out.theme = theme;

    const mode = params.get('mode') as VisualModeId;
    if (mode === 'aurora' || mode === 'geometry' || mode === 'minimal') out.mode = mode;

    const reciter = params.get('reciter') as ReciterId;
    if (reciter && RECITERS.some((r) => r.id === reciter)) out.reciter = reciter;

    const lang = params.get('lang') as TranslationLang;
    if (lang && TRANSLATIONS.some((t) => t.id === lang)) out.lang = lang;

    const ui = params.get('ui') as UiLang;
    if (ui === 'de' || ui === 'ar' || ui === 'en' || ui === 'fr' || ui === 'es') {
      out.uiLang = ui;
    }

    return out;
  } catch {
    return {};
  }
}

function loadInitialSettings(): AppSettings {
  let saved: Partial<AppSettings> = {};
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) saved = JSON.parse(raw) as Partial<AppSettings>;
  } catch {
    // Ignore storage issues
  }
  const fromHash = parseHashState();
  return { ...DEFAULT_SETTINGS, ...saved, ...fromHash };
}

function loadInitialBookmarks(): BookmarkItem[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(loadInitialBookmarks);
  const [surahs, setSurahs] = useState<SurahMeta[]>(FALLBACK_SURAH_LIST);
  const [surahData, setSurahData] = useState<SurahPayload | null>(null);
  const [isLoadingSurah, setIsLoadingSurah] = useState(true);

  // Audio playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);

  // Overlays & Zen mode
  const [isZen, setIsZen] = useState(false);
  const [zenHintVisible, setZenHintVisible] = useState(false);
  const [surahDrawerOpen, setSurahDrawerOpen] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const engineRef = useRef<AudioEngine | null>(null);
  const autoPlayNextRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const zenTimerRef = useRef<number | null>(null);
  const settingsRef = useRef(settings);
  const surahDataRef = useRef(surahData);

  settingsRef.current = settings;
  surahDataRef.current = surahData;

  const palette = THEME_PALETTES[settings.theme];
  const copy = UI_COPY[settings.uiLang];
  const isRtl = settings.uiLang === 'ar';

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  // Persist settings to localStorage and sync URL hash
  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota failures
    }
    const params = new URLSearchParams();
    params.set('surah', String(settings.surah));
    params.set('ayah', String(settings.ayah));
    params.set('theme', settings.theme);
    params.set('mode', settings.mode);
    params.set('reciter', settings.reciter);
    params.set('lang', settings.lang);
    params.set('ui', settings.uiLang);
    const nextHash = `#${params.toString()}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [settings]);

  // Keep document lang & dir aligned with selected UI language
  useEffect(() => {
    document.documentElement.lang = settings.uiLang;
    document.documentElement.dir = settings.uiLang === 'ar' ? 'rtl' : 'ltr';
  }, [settings.uiLang]);

  // Persist bookmarks
  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore
    }
  }, [bookmarks]);

  // Update document background color smoothly for theme cohesion
  useEffect(() => {
    document.body.style.backgroundColor = palette.bg;
  }, [palette.bg]);

  // Load 114-Surah catalog once
  useEffect(() => {
    let active = true;
    fetchSurahList().then((list) => {
      if (active) setSurahs(list);
    });
    return () => {
      active = false;
    };
  }, []);

  // Initialize AudioEngine once
  useEffect(() => {
    const engine = new AudioEngine({
      onTimeUpdate: (cur, dur) => {
        setCurrentTime(cur);
        if (dur > 0) setDuration(dur);
      },
      onDurationChange: (dur) => {
        if (dur > 0) setDuration(dur);
      },
      onPlaying: () => {
        setIsPlaying(true);
        setIsBuffering(false);
      },
      onPause: () => {
        setIsBuffering(false);
      },
      onWaiting: () => {
        setIsBuffering(true);
      },
      onEnded: () => {
        const curSettings = settingsRef.current;
        const curData = surahDataRef.current;
        if (!curData) {
          setIsPlaying(false);
          return;
        }
        if (curSettings.repeatAyah) {
          engine.seek(0);
          engine.play();
          return;
        }
        if (!curSettings.autoAdvance) {
          setIsPlaying(false);
          return;
        }
        const total = curData.ayahs.length;
        if (curSettings.ayah < total) {
          autoPlayNextRef.current = true;
          setSettings((prev) => ({ ...prev, ayah: prev.ayah + 1 }));
        } else if (curSettings.surah < 114) {
          autoPlayNextRef.current = true;
          setSettings((prev) => ({ ...prev, surah: prev.surah + 1, ayah: 1 }));
        } else {
          setIsPlaying(false);
        }
      },
      onError: () => {
        setIsBuffering(false);
        setIsPlaying(false);
        showToast(UI_COPY[settingsRef.current.uiLang].toastAudioError);
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [showToast]);

  // Fetch active surah whenever surah, lang, or reciter changes
  useEffect(() => {
    let active = true;
    setIsLoadingSurah(true);

    fetchSurah(settings.surah, settings.lang, settings.reciter).then((payload) => {
      if (!active) return;
      setSurahData(payload);
      setIsLoadingSurah(false);

      // Clamp ayah if out of range for newly selected surah
      setSettings((prev) => {
        if (prev.surah === payload.meta.number && prev.ayah > payload.ayahs.length) {
          return { ...prev, ayah: payload.ayahs.length };
        }
        return prev;
      });

      // Silent optional enrichment with Quran.com word-by-word timestamps
      fetchWordTimingsMap(payload.meta.number, settings.reciter).then((timingsMap) => {
        if (!active || timingsMap.size === 0) return;
        setSurahData((prev) => {
          if (!prev || prev.meta.number !== payload.meta.number) return prev;
          return {
            ...prev,
            ayahs: prev.ayahs.map((a) => ({
              ...a,
              wordTimings: timingsMap.get(a.numberInSurah) || a.wordTimings,
            })),
          };
        });
      });
    });

    return () => {
      active = false;
    };
  }, [settings.surah, settings.lang, settings.reciter]);

  const currentAyah = useMemo(() => {
    if (!surahData || surahData.ayahs.length === 0) return null;
    const found = surahData.ayahs.find((a) => a.numberInSurah === settings.ayah);
    return found || surahData.ayahs[0];
  }, [surahData, settings.ayah]);

  // Sync audio source when current ayah or reciter changes
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !currentAyah?.audio) return;

    setCurrentTime(0);
    setDuration(0);

    const shouldPlay = autoPlayNextRef.current || isPlaying;
    autoPlayNextRef.current = false;

    if (shouldPlay) {
      setIsBuffering(true);
      engine.loadAndPlay(currentAyah.audio, true).then((ok) => {
        if (!ok) {
          setIsPlaying(false);
          setIsBuffering(false);
        }
      });
    } else {
      engine.loadAndPlay(currentAyah.audio, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAyah?.audio]);

  // Sync volume & mute
  useEffect(() => {
    engineRef.current?.setVolume(isMuted ? 0 : volume);
  }, [volume, isMuted]);

  const handleTogglePlay = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine || !currentAyah?.audio) return;
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      setIsBuffering(true);
      const ok = await engine.loadAndPlay(currentAyah.audio, true);
      if (ok) {
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
        setIsBuffering(false);
        showToast(copy.toastAudioUnavailable);
      }
    }
  }, [currentAyah?.audio, isPlaying, showToast, copy.toastAudioUnavailable]);

  const handlePrevAyah = useCallback(() => {
    if (settings.ayah > 1) {
      if (isPlaying) autoPlayNextRef.current = true;
      updateSettings({ ayah: settings.ayah - 1 });
    } else if (settings.surah > 1) {
      if (isPlaying) autoPlayNextRef.current = true;
      updateSettings({ surah: settings.surah - 1, ayah: 1 });
    }
  }, [settings.ayah, settings.surah, isPlaying, updateSettings]);

  const handleNextAyah = useCallback(() => {
    const total = surahData?.ayahs.length || 0;
    if (total > 0 && settings.ayah < total) {
      if (isPlaying) autoPlayNextRef.current = true;
      updateSettings({ ayah: settings.ayah + 1 });
    } else if (settings.surah < 114) {
      if (isPlaying) autoPlayNextRef.current = true;
      updateSettings({ surah: settings.surah + 1, ayah: 1 });
    }
  }, [surahData?.ayahs.length, settings.ayah, settings.surah, isPlaying, updateSettings]);

  const handleSelectSurah = useCallback(
    (surahNum: number, ayahNum = 1) => {
      if (isPlaying) autoPlayNextRef.current = true;
      updateSettings({ surah: surahNum, ayah: ayahNum });
    },
    [isPlaying, updateSettings]
  );

  const isBookmarked = useMemo(
    () => bookmarks.some((b) => b.surah === settings.surah && b.ayah === settings.ayah),
    [bookmarks, settings.surah, settings.ayah]
  );

  const handleToggleBookmark = useCallback(() => {
    if (!surahData || !currentAyah) return;
    if (isBookmarked) {
      setBookmarks((prev) =>
        prev.filter((b) => !(b.surah === settings.surah && b.ayah === settings.ayah))
      );
      showToast(copy.toastBookmarkRemoved);
    } else {
      const next: BookmarkItem = {
        surah: surahData.meta.number,
        ayah: currentAyah.numberInSurah,
        surahName:
          settings.uiLang === 'ar'
            ? surahData.meta.name.replace(/^سُورَةُ\s*/, '')
            : surahData.meta.englishName,
        arabicName: currentAyah.text,
        snippet: currentAyah.translation,
        createdAt: Date.now(),
      };
      setBookmarks((prev) => [next, ...prev]);
      showToast(copy.toastBookmarkSaved);
    }
  }, [
    surahData,
    currentAyah,
    isBookmarked,
    settings.surah,
    settings.ayah,
    settings.uiLang,
    showToast,
    copy.toastBookmarkRemoved,
    copy.toastBookmarkSaved,
  ]);

  const handleRemoveBookmark = useCallback((surah: number, ayah: number) => {
    setBookmarks((prev) => prev.filter((b) => !(b.surah === surah && b.ayah === ayah)));
  }, []);

  const handleShareLink = useCallback(async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast(copy.toastLinkCopied);
    } catch {
      showToast(copy.toastCopyFallback);
    }
  }, [showToast, copy.toastLinkCopied, copy.toastCopyFallback]);

  const closeAllOverlays = useCallback(() => {
    setSurahDrawerOpen(false);
    setAppearanceOpen(false);
    setBookmarksOpen(false);
    setExportOpen(false);
  }, []);

  // Show quiet exit hint on mouse movement while in Zen mode
  useEffect(() => {
    if (!isZen) {
      setZenHintVisible(false);
      return;
    }
    const handleMove = () => {
      setZenHintVisible(true);
      if (zenTimerRef.current) window.clearTimeout(zenTimerRef.current);
      zenTimerRef.current = window.setTimeout(() => setZenHintVisible(false), 2600);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchstart', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchstart', handleMove);
      if (zenTimerRef.current) window.clearTimeout(zenTimerRef.current);
    };
  }, [isZen]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        handleNextAyah();
      } else if (e.key === 'ArrowLeft') {
        handlePrevAyah();
      } else if (e.key.toLowerCase() === 'z') {
        closeAllOverlays();
        setIsZen((prev) => !prev);
      } else if (e.key.toLowerCase() === 's') {
        setAppearanceOpen(false);
        setBookmarksOpen(false);
        setExportOpen(false);
        setSurahDrawerOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'b') {
        setSurahDrawerOpen(false);
        setAppearanceOpen(false);
        setExportOpen(false);
        setBookmarksOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === 'e') {
        setSurahDrawerOpen(false);
        setAppearanceOpen(false);
        setBookmarksOpen(false);
        setExportOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (surahDrawerOpen || appearanceOpen || bookmarksOpen || exportOpen) {
          closeAllOverlays();
        } else if (isZen) {
          setIsZen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleTogglePlay,
    handleNextAyah,
    handlePrevAyah,
    closeAllOverlays,
    surahDrawerOpen,
    appearanceOpen,
    bookmarksOpen,
    exportOpen,
    isZen,
  ]);

  const totalAyahs = surahData?.ayahs.length || 0;
  const canPrev = settings.ayah > 1 || settings.surah > 1;
  const canNext = (totalAyahs > 0 && settings.ayah < totalAyahs) || settings.surah < 114;

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Full-bleed audio-reactive HTML5 Canvas background */}
      <VisualizerCanvas
        engineRef={engineRef}
        theme={settings.theme}
        mode={settings.mode}
        isPlaying={isPlaying}
        reactivity={settings.reactivity}
      />

      {/* Clean 3-zone Top Bar Contract */}
      <header
        className={`fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-8 px-6 sm:px-10 h-18 transition-all duration-500 ease-out ${
          isZen
            ? 'opacity-0 -translate-y-4 pointer-events-none'
            : 'opacity-100 translate-y-0 pointer-events-auto'
        }`}
      >
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            closeAllOverlays();
            setSurahDrawerOpen(true);
          }}
          className="flex items-baseline gap-2 font-display-serif text-2xl font-medium tracking-[0.03em] text-white/95 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Attanzil</span>
          <span className="font-arabic-verse text-xl text-white/80" lang="ar" dir="rtl">
            التنزيل
          </span>
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-xs tracking-wide text-white/60">
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setSurahDrawerOpen(true);
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {copy.navSurahs}
          </button>
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setAppearanceOpen(true);
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {copy.navAppearance}
          </button>
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setBookmarksOpen(true);
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {copy.navBookmarks}
          </button>
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setExportOpen(true);
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            {copy.navExport}
          </button>
        </nav>

        {/* Zone 3: Language switch + primary Zen action */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            dir="ltr"
            role="group"
            aria-label={copy.uiLanguageHeading}
            className="flex items-center rounded-full border border-white/[0.12] bg-white/[0.04] p-0.5 backdrop-blur-md"
          >
            {(
              [
                { id: 'ar', label: 'عربي' },
                { id: 'de', label: 'DE' },
                { id: 'en', label: 'EN' },
                { id: 'fr', label: 'FR' },
                { id: 'es', label: 'ES' },
              ] as { id: UiLang; label: string }[]
            ).map((opt) => {
              const active = settings.uiLang === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (opt.id === 'ar') {
                      updateSettings({ uiLang: 'ar' });
                    } else {
                      updateSettings({ uiLang: opt.id, lang: opt.id });
                    }
                  }}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/35 ${
                    active
                      ? 'bg-white/[0.14] text-white'
                      : 'text-white/50 hover:text-white/85'
                  }`}
                  style={active ? { color: palette.accent } : undefined}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setIsZen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-white/85 hover:text-white border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.09] backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{copy.zenEnter}</span>
          </button>
        </div>
      </header>

      {/* Mobile compact quick nav links when top nav hides */}
      {!isZen && (
        <div className="md:hidden fixed top-16 inset-x-0 z-20 flex items-center justify-center gap-5 text-[11px] text-white/60 px-4">
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setSurahDrawerOpen(true);
            }}
            className="hover:text-white whitespace-nowrap cursor-pointer"
          >
            {copy.navSurahs}
          </button>
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setAppearanceOpen(true);
            }}
            className="hover:text-white whitespace-nowrap cursor-pointer"
          >
            {copy.navAppearance}
          </button>
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setBookmarksOpen(true);
            }}
            className="hover:text-white whitespace-nowrap cursor-pointer"
          >
            {copy.navBookmarks}
          </button>
          <button
            type="button"
            onClick={() => {
              closeAllOverlays();
              setExportOpen(true);
            }}
            className="hover:text-white whitespace-nowrap cursor-pointer"
          >
            {copy.navExport}
          </button>
        </div>
      )}

      {/* Centered meditative Ayah stage */}
      <AyahStage
        meta={surahData?.meta || null}
        ayah={currentAyah}
        totalAyahs={totalAyahs}
        lang={settings.lang}
        uiLang={settings.uiLang}
        theme={settings.theme}
        showTranslation={settings.showTranslation}
        showTransliteration={settings.showTransliteration}
        wordHighlight={settings.wordHighlight}
        arabicScale={settings.arabicScale}
        isPlaying={isPlaying}
        isLoading={isLoadingSurah}
        isZen={isZen}
        currentTime={currentTime}
        duration={duration}
        onOpenSurahNav={() => {
          closeAllOverlays();
          setSurahDrawerOpen(true);
        }}
      />

      {/* Floating audio transport dock */}
      <PlayerDock
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        repeatAyah={settings.repeatAyah}
        isBookmarked={isBookmarked}
        reciter={settings.reciter}
        uiLang={settings.uiLang}
        theme={settings.theme}
        canPrev={canPrev}
        canNext={canNext}
        visible={!isZen}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrevAyah}
        onNext={handleNextAyah}
        onSeek={(time) => {
          engineRef.current?.seek(time);
          setCurrentTime(time);
        }}
        onVolumeChange={(val) => {
          setVolume(val);
          if (val > 0 && isMuted) setIsMuted(false);
        }}
        onToggleMute={() => setIsMuted((m) => !m)}
        onToggleRepeat={() => updateSettings({ repeatAyah: !settings.repeatAyah })}
        onToggleBookmark={handleToggleBookmark}
        onShare={handleShareLink}
        onChangeReciter={(reciter) => updateSettings({ reciter })}
      />

      {/* Subtle Zen-mode exit affordance on pointer motion */}
      {isZen && (
        <button
          type="button"
          onClick={() => setIsZen(false)}
          className={`fixed bottom-6 ${
            isRtl ? 'left-6' : 'right-6'
          } z-40 flex items-center gap-2 px-4 py-2 rounded-full text-xs text-white/80 hover:text-white glass-dock transition-opacity duration-300 cursor-pointer ${
            zenHintVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>{copy.zenExit}</span>
        </button>
      )}

      {/* Drawers & Export studio */}
      <SurahDrawer
        open={surahDrawerOpen}
        surahs={surahs}
        currentSurah={settings.surah}
        currentAyah={settings.ayah}
        currentTotalAyahs={totalAyahs || 78}
        lang={settings.lang}
        uiLang={settings.uiLang}
        theme={settings.theme}
        onClose={() => setSurahDrawerOpen(false)}
        onSelectSurah={handleSelectSurah}
      />

      <AppearancePopover
        open={appearanceOpen}
        settings={settings}
        onClose={() => setAppearanceOpen(false)}
        onUpdate={updateSettings}
      />

      <BookmarksDrawer
        open={bookmarksOpen}
        bookmarks={bookmarks}
        uiLang={settings.uiLang}
        theme={settings.theme}
        onClose={() => setBookmarksOpen(false)}
        onSelect={handleSelectSurah}
        onRemove={handleRemoveBookmark}
      />

      <ExportModal
        open={exportOpen}
        meta={surahData?.meta || null}
        ayah={currentAyah}
        lang={settings.lang}
        uiLang={settings.uiLang}
        theme={settings.theme}
        onClose={() => setExportOpen(false)}
      />

      {/* Quiet ephemeral toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full glass-dock text-xs text-white/90 transition-all duration-300 pointer-events-none ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {toast}
      </div>
    </div>
  );
}
