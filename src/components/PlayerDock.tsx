import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat1,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RECITERS, THEME_PALETTES } from '../data/constants';
import { ARABIC_RECITER_NAMES, UI_COPY } from '../data/i18n';
import { ReciterId, UiLang, VisualThemeId } from '../types';

interface PlayerDockProps {
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  repeatAyah: boolean;
  isBookmarked: boolean;
  reciter: ReciterId;
  uiLang: UiLang;
  theme: VisualThemeId;
  canPrev: boolean;
  canNext: boolean;
  visible: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleRepeat: () => void;
  onToggleBookmark: () => void;
  onShare: () => void;
  onChangeReciter: (reciter: ReciterId) => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function PlayerDock({
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  volume,
  isMuted,
  repeatAyah,
  isBookmarked,
  reciter,
  uiLang,
  theme,
  canPrev,
  canNext,
  visible,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleRepeat,
  onToggleBookmark,
  onShare,
  onChangeReciter,
}: PlayerDockProps) {
  const palette = THEME_PALETTES[theme];
  const copy = UI_COPY[uiLang];
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-3xl transition-all duration-500 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      }`}
    >
      <div className="glass-dock rounded-2xl px-4 sm:px-5 py-3 shadow-2xl shadow-black/40">
        {/* Progress rail (always LTR for consistent audio timeline) */}
        <div className="flex items-center gap-3 mb-2.5" dir="ltr">
          <span className="font-mono text-[11px] tabular-nums text-white/45 w-8 text-right shrink-0">
            {formatTime(currentTime)}
          </span>
          <div className="relative flex-1 flex items-center h-4">
            <div className="absolute inset-x-0 h-[2px] rounded-full bg-white/12 overflow-hidden pointer-events-none">
              <div
                className="h-full transition-[width] duration-150"
                style={{ width: `${progressPct}%`, backgroundColor: palette.accent }}
              />
            </div>
            <input
              type="range"
              aria-label={copy.seekPosition}
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.1}
              value={duration > 0 ? Math.min(currentTime, duration) : 0}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="nur-slider relative w-full z-10"
            />
          </div>
          <span className="font-mono text-[11px] tabular-nums text-white/45 w-8 shrink-0">
            {formatTime(duration)}
          </span>
        </div>

        {/* Controls row */}
        <div className="flex items-center justify-between gap-3" dir="ltr">
          {/* Left: Reciter selector */}
          <div className="hidden sm:flex items-center min-w-0 flex-1">
            <select
              aria-label={copy.chooseReciter}
              value={reciter}
              onChange={(e) => onChangeReciter(e.target.value as ReciterId)}
              dir={uiLang === 'ar' ? 'rtl' : 'ltr'}
              className="bg-transparent text-xs text-white/70 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 rounded px-1.5 py-1 cursor-pointer max-w-[180px] truncate"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id} className="bg-[#0b100e] text-white">
                  {uiLang === 'ar' ? ARABIC_RECITER_NAMES[r.id] : r.name}
                </option>
              ))}
            </select>
          </div>

          {/* Center: Transport controls */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 shrink-0 mx-auto">
            <button
              type="button"
              onClick={onPrev}
              disabled={!canPrev}
              aria-label={copy.prevAyah}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.06] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? copy.pause : copy.play}
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#070d0b] transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
              style={{
                backgroundColor: palette.accent,
                boxShadow: `0 0 24px ${palette.accentMuted}`,
              }}
            >
              {isBuffering && isPlaying ? (
                <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              aria-label={copy.nextAyah}
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.06] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right: Quiet utility actions */}
          <div className="flex items-center justify-end gap-1 sm:flex-1">
            <button
              type="button"
              onClick={onToggleRepeat}
              aria-label={copy.repeatAyah}
              title={copy.repeatAyah}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                repeatAyah
                  ? 'bg-white/[0.1] text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
              }`}
              style={repeatAyah ? { color: palette.accent } : undefined}
            >
              <Repeat1 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? copy.bookmarkRemove : copy.bookmarkAdd}
              title={isBookmarked ? copy.bookmarkRemove : copy.bookmarkAdd}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isBookmarked
                  ? 'text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
              }`}
              style={isBookmarked ? { color: palette.accent } : undefined}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onShare}
              aria-label={copy.shareLink}
              title={copy.shareLinkTitle}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

            <div className="hidden md:flex items-center gap-1.5 ml-1 pl-2 border-l border-white/[0.08]">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? copy.unmute : copy.mute}
                className="w-7 h-7 rounded-full flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
              <input
                type="range"
                aria-label={copy.volume}
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="nur-slider w-14"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
