import { X } from 'lucide-react';
import { RECITERS, THEME_PALETTES, TRANSLATIONS } from '../data/constants';
import { ARABIC_RECITER_NAMES, UI_COPY } from '../data/i18n';
import {
  AppSettings,
  ReciterId,
  TranslationLang,
  UiLang,
  VisualModeId,
  VisualThemeId,
} from '../types';

interface AppearancePopoverProps {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onUpdate: (partial: Partial<AppSettings>) => void;
}

const VISUAL_MODE_IDS: VisualModeId[] = ['aurora', 'geometry', 'minimal'];
const UI_LANG_OPTIONS: { id: UiLang; label: string }[] = [
  { id: 'de', label: 'Deutsch' },
  { id: 'ar', label: 'العربية' },
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'es', label: 'Español' },
];

export function AppearancePopover({
  open,
  settings,
  onClose,
  onUpdate,
}: AppearancePopoverProps) {
  const palette = THEME_PALETTES[settings.theme];
  const copy = UI_COPY[settings.uiLang];
  const isRtl = settings.uiLang === 'ar';
  const themes = Object.values(THEME_PALETTES);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={copy.appearanceHeading}
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`fixed top-0 ${
          isRtl ? 'left-0 border-r' : 'right-0 border-l'
        } z-50 h-full w-full max-w-sm glass-panel border-white/[0.09] flex flex-col transition-transform duration-300 ease-out ${
          open
            ? 'translate-x-0'
            : isRtl
            ? '-translate-x-full'
            : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/[0.07]">
          <h2 className="font-display-serif text-2xl font-medium text-white">
            {copy.appearanceHeading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/55 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {/* App UI Language Switch (Deutsch / العربية) */}
          <section>
            <h3 className="text-xs font-medium text-white/50 mb-2.5">
              {copy.uiLanguageHeading}
            </h3>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07]">
              {UI_LANG_OPTIONS.map((opt) => {
                const active = settings.uiLang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ uiLang: opt.id })}
                    className={`px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white/[0.11] text-white font-medium'
                        : 'text-white/55 hover:text-white/90'
                    }`}
                    style={active ? { color: palette.accent } : undefined}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Visual mode */}
          <section>
            <h3 className="text-xs font-medium text-white/50 mb-2.5">
              {copy.visualModeHeading}
            </h3>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07]">
              {VISUAL_MODE_IDS.map((id) => {
                const m = copy.visualModes[id];
                const active = settings.mode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdate({ mode: id })}
                    className={`px-2 py-2 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white/[0.11] text-white font-medium'
                        : 'text-white/55 hover:text-white/90'
                    }`}
                    style={active ? { color: palette.accent } : undefined}
                    title={m.desc}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Color theme */}
          <section>
            <h3 className="text-xs font-medium text-white/50 mb-2.5">
              {copy.colorThemeHeading}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((t) => {
                const active = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onUpdate({ theme: t.id as VisualThemeId })}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/[0.08] border-white/25 text-white'
                        : 'bg-white/[0.02] border-white/[0.07] text-white/65 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span className="text-xs font-medium whitespace-nowrap">
                      {copy.themes[t.id as VisualThemeId]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Translation Language */}
          <section>
            <h3 className="text-xs font-medium text-white/50 mb-2.5">
              {copy.translationHeading}
            </h3>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07]">
              {TRANSLATIONS.map((tr) => {
                const active = settings.lang === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => onUpdate({ lang: tr.id as TranslationLang })}
                    className={`px-2 py-2 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white/[0.11] text-white font-medium'
                        : 'text-white/55 hover:text-white/90'
                    }`}
                    style={active ? { color: palette.accent } : undefined}
                  >
                    {tr.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-white/40 mt-2">
              {TRANSLATIONS.find((t) => t.id === settings.lang)?.author}
            </p>
          </section>

          {/* Reciter */}
          <section>
            <h3 className="text-xs font-medium text-white/50 mb-2.5">
              {copy.reciterHeading}
            </h3>
            <div className="space-y-1.5">
              {RECITERS.map((r) => {
                const active = settings.reciter === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onUpdate({ reciter: r.id as ReciterId })}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/[0.08] border-white/25 text-white'
                        : 'bg-white/[0.02] border-white/[0.06] text-white/65 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="text-xs font-medium">
                      {isRtl ? ARABIC_RECITER_NAMES[r.id] : r.name}
                    </span>
                    <span
                      className="text-[11px]"
                      style={{ color: active ? palette.accent : 'rgba(255,255,255,0.4)' }}
                    >
                      {copy.reciterStyles[r.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Text & Playback Toggles */}
          <section className="space-y-3 pt-1 border-t border-white/[0.07]">
            <h3 className="text-xs font-medium text-white/50 pt-3">
              {copy.displayFlowHeading}
            </h3>

            {[
              { key: 'showTranslation' as const, label: copy.toggleTranslation },
              { key: 'showTransliteration' as const, label: copy.toggleTransliteration },
              { key: 'wordHighlight' as const, label: copy.toggleWordHighlight },
              { key: 'autoAdvance' as const, label: copy.toggleAutoAdvance },
            ].map((item) => {
              const checked = settings[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onUpdate({ [item.key]: !checked })}
                  className="w-full flex items-center justify-between py-1 text-start cursor-pointer group"
                >
                  <span className="text-xs text-white/75 group-hover:text-white transition-colors">
                    {item.label}
                  </span>
                  <span
                    dir="ltr"
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                      checked ? '' : 'bg-white/15'
                    }`}
                    style={checked ? { backgroundColor: palette.accent } : undefined}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform duration-200 ${
                        checked ? 'translate-x-4.5 bg-[#070d0b]' : 'translate-x-1 bg-white/80'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </section>

          {/* Fine Sliders */}
          <section className="space-y-4 pt-1 border-t border-white/[0.07]">
            <div className="pt-3">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-white/65">{copy.arabicScaleLabel}</span>
                <span className="font-mono text-[11px] tabular-nums text-white/45" dir="ltr">
                  {Math.round(settings.arabicScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                dir="ltr"
                aria-label={copy.arabicScaleLabel}
                min={0.8}
                max={1.3}
                step={0.05}
                value={settings.arabicScale}
                onChange={(e) => onUpdate({ arabicScale: Number(e.target.value) })}
                className="nur-slider w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-white/65">{copy.reactivityLabel}</span>
                <span className="font-mono text-[11px] tabular-nums text-white/45" dir="ltr">
                  {Math.round(settings.reactivity * 100)}%
                </span>
              </div>
              <input
                type="range"
                dir="ltr"
                aria-label={copy.reactivityLabel}
                min={0.3}
                max={1.5}
                step={0.05}
                value={settings.reactivity}
                onChange={(e) => onUpdate({ reactivity: Number(e.target.value) })}
                className="nur-slider w-full"
              />
            </div>
          </section>

          {/* Keyboard hints */}
          <section className="pt-3 border-t border-white/[0.07]">
            <h3 className="text-xs font-medium text-white/45 mb-2">
              {copy.shortcutsHeading}
            </h3>
            <div className="grid grid-cols-2 gap-y-1.5 text-[11px] text-white/50">
              <span>{copy.shortcutSpace}</span>
              <span className="text-end text-white/70">{copy.shortcutPlayPause}</span>
              <span dir="ltr" className={isRtl ? 'text-right' : ''}>
                {copy.shortcutArrows}
              </span>
              <span className="text-end text-white/70">{copy.shortcutPrevNext}</span>
              <span>Z</span>
              <span className="text-end text-white/70">{copy.shortcutZen}</span>
              <span>S</span>
              <span className="text-end text-white/70">{copy.shortcutSurahs}</span>
            </div>
          </section>
        </div>
      </aside>
    </>
  );
}
