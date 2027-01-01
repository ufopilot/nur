import { Check, Download, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { THEME_PALETTES } from '../data/constants';
import { UI_COPY } from '../data/i18n';
import { getSurahMeaningLabel } from '../services/quranApi';
import { AyahData, SurahMeta, TranslationLang, UiLang, VisualThemeId } from '../types';

type CardFormat = 'square' | 'portrait' | 'landscape';

interface ExportModalProps {
  open: boolean;
  meta: SurahMeta | null;
  ayah: AyahData | null;
  lang: TranslationLang;
  uiLang: UiLang;
  theme: VisualThemeId;
  onClose: () => void;
}

const FORMAT_SIZES: Record<CardFormat, { w: number; h: number }> = {
  square: { w: 1080, h: 1080 },
  portrait: { w: 1080, h: 1350 },
  landscape: { w: 1600, h: 900 },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCardGeometry(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeStyle: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 1.5;

  const points = 8;
  const step = (Math.PI * 2) / points;
  for (let offset = 0; offset < 2; offset++) {
    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const a = i * step + (offset * step) / 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function ExportModal({
  open,
  meta,
  ayah,
  lang,
  uiLang,
  theme,
  onClose,
}: ExportModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<CardFormat>('square');
  const [includeTranslation, setIncludeTranslation] = useState(true);
  const [downloaded, setDownloaded] = useState(false);

  const palette = THEME_PALETTES[theme];
  const copy = UI_COPY[uiLang];
  const isRtl = uiLang === 'ar';

  const formatLabels: Record<CardFormat, string> = {
    square: copy.formatSquare,
    portrait: copy.formatPortrait,
    landscape: copy.formatLandscape,
  };

  useEffect(() => {
    if (!open || !meta || !ayah) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed with loaded fonts
      }

      const { w, h } = FORMAT_SIZES[format];
      canvas.width = w;
      canvas.height = h;

      // Gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, palette.cardBgTop);
      bgGrad.addColorStop(1, palette.cardBgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft central aurora bloom
      const bloom = ctx.createRadialGradient(
        w * 0.5,
        h * 0.42,
        0,
        w * 0.5,
        h * 0.42,
        Math.max(w, h) * 0.55
      );
      bloom.addColorStop(0, palette.auroraColors[0]);
      bloom.addColorStop(0.55, palette.auroraColors[1].replace(/[\d.]+\)$/, '0.07)'));
      bloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      // Subtle sacred geometry watermark
      drawCardGeometry(
        ctx,
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.34,
        palette.geometryStroke.replace(/[\d.]+\)$/, '0.1)')
      );

      // Fine hairline editorial frame
      const margin = Math.round(Math.min(w, h) * 0.06);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(margin, margin, w - margin * 2, h - margin * 2);

      // Arabic text sizing
      const maxTextWidth = w - margin * 3.4;
      const wordCount = ayah.text.split(/\s+/).length;
      let arSize = format === 'landscape' ? 54 : 64;
      if (wordCount > 32) arSize = 36;
      else if (wordCount > 20) arSize = 44;
      else if (wordCount > 12) arSize = 52;

      ctx.font = `400 ${arSize}px "Amiri Quran", "Scheherazade New", Georgia, serif`;
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const arLines = wrapText(ctx, ayah.text, maxTextWidth);
      const arLineHeight = arSize * 2.05;

      // Translation lines
      let trLines: string[] = [];
      const trSize = format === 'landscape' ? 25 : 27;
      const trLineHeight = trSize * 1.65;
      if (includeTranslation && ayah.translation) {
        ctx.direction = 'ltr';
        ctx.font = `300 ${trSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        trLines = wrapText(ctx, ayah.translation, maxTextWidth * 0.92);
      }

      const arTotalH = arLines.length * arLineHeight;
      const dividerGap = trLines.length > 0 ? 52 : 0;
      const trTotalH = trLines.length * trLineHeight;
      const totalBlockH = arTotalH + dividerGap + trTotalH;
      let cursorY = h * 0.48 - totalBlockH / 2 + arLineHeight / 2;

      // Draw Arabic lines
      ctx.direction = 'rtl';
      ctx.font = `400 ${arSize}px "Amiri Quran", "Scheherazade New", Georgia, serif`;
      ctx.fillStyle = '#f8faf9';
      for (const line of arLines) {
        ctx.fillText(line, w / 2, cursorY);
        cursorY += arLineHeight;
      }

      // Draw ornament divider & translation
      if (trLines.length > 0) {
        const divY = cursorY - arLineHeight / 2 + 24;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 48, divY);
        ctx.lineTo(w / 2 + 48, divY);
        ctx.strokeStyle = palette.accentMuted;
        ctx.lineWidth = 2;
        ctx.stroke();

        cursorY = divY + 42 + trLineHeight / 2 - 12;
        ctx.direction = 'ltr';
        ctx.font = `300 ${trSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(241, 245, 244, 0.78)';
        for (const line of trLines) {
          ctx.fillText(line, w / 2, cursorY);
          cursorY += trLineHeight;
        }
      }

      // Footer attribution
      ctx.textAlign = 'center';
      ctx.fillStyle = palette.accent;
      if (isRtl) {
        ctx.direction = 'rtl';
        ctx.font = `400 24px "Amiri Quran", "Scheherazade New", Georgia, serif`;
        const arName = meta.name.replace(/^سُورَةُ\s*/, '');
        ctx.fillText(`${arName} · ${ayah.numberInSurah}`, w / 2, h - margin - 52);
      } else {
        ctx.direction = 'ltr';
        ctx.font = `500 22px "Cormorant Garamond", Georgia, serif`;
        const meaning = getSurahMeaningLabel(meta, uiLang);
        ctx.fillText(
          `${meta.englishName} · ${meaning} · ${meta.number}:${ayah.numberInSurah}`,
          w / 2,
          h - margin - 52
        );
      }

      if (isRtl) {
        ctx.direction = 'rtl';
        ctx.font = `400 22px "Amiri Quran", "Scheherazade New", Georgia, serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.fillText('التنزيل', w / 2, h - margin - 18);
      } else {
        ctx.direction = 'ltr';
        ctx.font = `400 18px "Cormorant Garamond", Georgia, serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.fillText('Attanzil · التنزيل', w / 2, h - margin - 18);
      }
    };

    render();
  }, [open, meta, ayah, format, includeTranslation, lang, palette, isRtl]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !meta || !ayah) return;
    const link = document.createElement('a');
    link.download = `${copy.exportFilePrefix}-${meta.number}-${ayah.numberInSurah}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.exportHeading}
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display-serif text-2xl font-medium text-white">
              {copy.exportHeading}
            </h2>
            <p className="text-xs text-white/45 mt-0.5">{copy.exportSubheading}</p>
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

        {/* Preview */}
        <div className="flex items-center justify-center bg-black/40 rounded-xl p-4 mb-5 border border-white/[0.06]">
          <canvas
            ref={canvasRef}
            className="max-h-[52vh] w-auto max-w-full rounded-lg shadow-2xl shadow-black/60"
          />
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.07]">
              {(Object.keys(FORMAT_SIZES) as CardFormat[]).map((f) => {
                const active = format === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white/[0.12] text-white font-medium'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {formatLabels[f]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIncludeTranslation((v) => !v)}
              className="text-xs text-white/70 hover:text-white transition-colors cursor-pointer px-2 py-1"
            >
              {includeTranslation ? copy.withTranslation : copy.arabicOnly}
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-medium text-[#070d0b] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: palette.accent }}
          >
            {downloaded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{copy.saved}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{copy.downloadPng}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
