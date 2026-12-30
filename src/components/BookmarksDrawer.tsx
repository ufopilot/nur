import { Bookmark, Trash2, X } from 'lucide-react';
import { THEME_PALETTES } from '../data/constants';
import { UI_COPY } from '../data/i18n';
import { BookmarkItem, UiLang, VisualThemeId } from '../types';

interface BookmarksDrawerProps {
  open: boolean;
  bookmarks: BookmarkItem[];
  uiLang: UiLang;
  theme: VisualThemeId;
  onClose: () => void;
  onSelect: (surah: number, ayah: number) => void;
  onRemove: (surah: number, ayah: number) => void;
}

export function BookmarksDrawer({
  open,
  bookmarks,
  uiLang,
  theme,
  onClose,
  onSelect,
  onRemove,
}: BookmarksDrawerProps) {
  const palette = THEME_PALETTES[theme];
  const copy = UI_COPY[uiLang];
  const isRtl = uiLang === 'ar';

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
        aria-label={copy.bookmarksHeading}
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
          <div>
            <h2 className="font-display-serif text-2xl font-medium text-white">
              {copy.bookmarksHeading}
            </h2>
            <p className="text-xs text-white/45 mt-0.5 tabular-nums">
              {copy.bookmarksCount(bookmarks.length)}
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

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {bookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-12">
              <Bookmark className="w-6 h-6 text-white/25 mb-3" />
              <p className="text-sm text-white/65">{copy.bookmarksEmptyTitle}</p>
              <p className="text-xs text-white/40 mt-1.5 leading-relaxed">
                {copy.bookmarksEmptyBody}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {bookmarks.map((bm) => (
                <div
                  key={`${bm.surah}:${bm.ayah}`}
                  className="py-3.5 flex items-start justify-between gap-3 group"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(bm.surah, bm.ayah);
                      onClose();
                    }}
                    className="flex-1 min-w-0 text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className="font-mono tabular-nums"
                        dir="ltr"
                        style={{ color: palette.accent }}
                      >
                        {bm.surah}:{bm.ayah}
                      </span>
                      <span aria-hidden="true" className="text-white/25">
                        ·
                      </span>
                      <span className="text-white/85 font-medium truncate">{bm.surahName}</span>
                    </div>
                    <p
                      className="font-arabic-verse text-lg text-white/75 mt-2 truncate"
                      lang="ar"
                      dir="rtl"
                    >
                      {bm.arabicName}
                    </p>
                    {bm.snippet && (
                      <p className="text-xs text-white/45 mt-1.5 line-clamp-2 leading-relaxed">
                        {bm.snippet}
                      </p>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(bm.surah, bm.ayah)}
                    aria-label={copy.bookmarkDeleteLabel}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white/35 hover:text-rose-300 hover:bg-white/[0.05] transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
