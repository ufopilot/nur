import { useEffect, useRef } from 'react';
import { THEME_PALETTES } from '../data/constants';
import { AudioEngine } from '../services/audioEngine';
import { VisualModeId, VisualThemeId } from '../types';

interface VisualizerCanvasProps {
  engineRef: React.MutableRefObject<AudioEngine | null>;
  theme: VisualThemeId;
  mode: VisualModeId;
  isPlaying: boolean;
  reactivity: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

function createGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const size = 128;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return null;

  const img = octx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const val = Math.floor(Math.random() * 255);
    data[i] = val;
    data[i + 1] = val;
    data[i + 2] = val;
    data[i + 3] = 10; // ultra-fine subtle film grain
  }
  octx.putImageData(img, 0, 0);
  return ctx.createPattern(off, 'repeat');
}

function drawIslamicRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  points: number,
  rotation: number,
  strokeStyle: string,
  lineWidth: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;

  // Draw two interlocking polygons (classic Islamic star rosette)
  const stepAngle = (Math.PI * 2) / points;
  for (let offset = 0; offset < 2; offset++) {
    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const a = i * stepAngle + (offset * stepAngle) / 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Draw inner star rays connecting alternate vertices
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = i * (stepAngle / 2);
    const r = i % 2 === 0 ? radius : radius * 0.42;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

export function VisualizerCanvas({
  engineRef,
  theme,
  mode,
  isPlaying,
  reactivity,
}: VisualizerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ theme, mode, isPlaying, reactivity });
  propsRef.current = { theme, mode, isPlaying, reactivity };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const grainPattern = createGrainPattern(ctx);

    // Subtle floating atmospheric dust motes
    const particleCount = 46;
    const particles: DustParticle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.06 - Math.random() * 0.16,
      size: 0.7 + Math.random() * 1.5,
      alpha: 0.15 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let geoAngle = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { theme: activeTheme, mode: activeMode, isPlaying: playing, reactivity: react } =
        propsRef.current;
      const palette = THEME_PALETTES[activeTheme];

      if (!prefersReduced) {
        elapsed += dt;
      }

      const metrics = engineRef.current
        ? engineRef.current.sample(elapsed, playing)
        : {
            energy: 0.1,
            bass: 0.1,
            mid: 0.08,
            treble: 0.05,
            spectrum: new Array(32).fill(0.08),
            isLiveAnalyser: false,
          };

      const boost = Math.min(1.6, Math.max(0.25, react));
      const energy = Math.min(1.1, metrics.energy * boost);
      const bass = Math.min(1.1, metrics.bass * boost);
      const mid = Math.min(1.1, metrics.mid * boost);

      // Base deep sanctuary canvas
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);

      if (activeMode === 'aurora') {
        // Multi-layered slow drifting aurora orbs breathing with bass & mid energy
        const orbs = [
          {
            x: cx + Math.sin(elapsed * 0.21) * width * 0.22,
            y: cy + Math.cos(elapsed * 0.17) * height * 0.18,
            r: minDim * (0.58 + bass * 0.22),
            color: palette.auroraColors[0],
          },
          {
            x: cx + Math.cos(elapsed * 0.16 + 2.1) * width * 0.26,
            y: cy + Math.sin(elapsed * 0.19 + 1.4) * height * 0.2,
            r: minDim * (0.5 + mid * 0.24),
            color: palette.auroraColors[1],
          },
          {
            x: cx + Math.sin(elapsed * 0.12 + 4.2) * width * 0.15,
            y: cy - height * 0.1 + Math.cos(elapsed * 0.14) * height * 0.14,
            r: minDim * (0.42 + energy * 0.18),
            color: palette.auroraColors[2],
          },
        ];

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const orb of orbs) {
          const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
          grad.addColorStop(0, orb.color);
          grad.addColorStop(0.55, orb.color.replace(/[\d.]+\)$/, '0.06)'));
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();

        // Subtle horizon resonance wave near the bottom
        ctx.save();
        ctx.beginPath();
        const waveY = height * 0.72;
        for (let x = 0; x <= width; x += 16) {
          const nx = x / width;
          const envelope = Math.sin(nx * Math.PI);
          const yOffset =
            Math.sin(nx * 5.2 + elapsed * 0.85) * (16 + bass * 38) * envelope +
            Math.cos(nx * 9.5 - elapsed * 0.55) * (6 + mid * 18) * envelope;
          if (x === 0) ctx.moveTo(x, waveY + yOffset);
          else ctx.lineTo(x, waveY + yOffset);
        }
        ctx.strokeStyle = palette.geometryStroke;
        ctx.globalAlpha = 0.22 + energy * 0.4;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Gentle atmospheric motes
        ctx.save();
        for (const p of particles) {
          if (!prefersReduced) {
            p.x += p.vx * (1 + energy * 0.8);
            p.y += p.vy * (1 + energy * 1.15);
            if (p.y < -10) {
              p.y = height + 10;
              p.x = Math.random() * width;
            }
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
          }
          const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 1.2 + p.phase);
          ctx.globalAlpha = p.alpha * twinkle * (0.55 + energy * 0.65);
          ctx.fillStyle = palette.particleColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.9 + bass * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (activeMode === 'geometry') {
        // Deep subtle radial halo behind sacred geometry
        const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * (0.65 + bass * 0.14));
        bgGrad.addColorStop(0, palette.auroraColors[0].replace(/[\d.]+\)$/, `${0.14 + energy * 0.16})`));
        bgGrad.addColorStop(0.55, palette.auroraColors[1].replace(/[\d.]+\)$/, '0.05)'));
        bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        if (!prefersReduced) {
          geoAngle += dt * (0.045 + energy * 0.04);
        }

        const baseRadius = minDim * (0.31 + bass * 0.035);

        // Outer concentric harmonic rings
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          const r = baseRadius * (1.28 + rIdx * 0.24) + bass * (rIdx + 1) * 5;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = palette.geometryStroke;
          ctx.globalAlpha = Math.max(0.08, 0.26 - rIdx * 0.06 + energy * 0.14);
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Layer 1: 12-fold slow counter-rotating lattice
        drawIslamicRosette(
          ctx,
          cx,
          cy,
          baseRadius * 1.38,
          12,
          -geoAngle * 0.55,
          palette.geometryStroke,
          0.9
        );

        // Layer 2: 8-fold Rub el Hizb inspired primary star
        ctx.save();
        ctx.globalAlpha = 0.55 + energy * 0.45;
        drawIslamicRosette(
          ctx,
          cx,
          cy,
          baseRadius * (0.98 + mid * 0.05),
          8,
          geoAngle,
          palette.geometryHighlight,
          1.15
        );
        ctx.restore();

        // Layer 3: Inner delicate 8-fold echo
        drawIslamicRosette(
          ctx,
          cx,
          cy,
          baseRadius * (0.62 + bass * 0.06),
          8,
          -geoAngle * 1.35 + Math.PI / 8,
          palette.geometryStroke,
          0.8
        );

        // Vertex star points illuminating on mid-range voice peaks
        const vertexCount = 16;
        const vr = baseRadius * (0.98 + mid * 0.05);
        ctx.save();
        ctx.fillStyle = palette.geometryHighlight;
        for (let i = 0; i < vertexCount; i++) {
          const a = geoAngle + (i * Math.PI * 2) / vertexCount;
          const x = cx + Math.cos(a) * vr;
          const y = cy + Math.sin(a) * vr;
          const band = metrics.spectrum[(i * 2) % metrics.spectrum.length] || 0;
          const dotSize = 1.1 + band * 2.2 * boost;
          ctx.globalAlpha = 0.25 + band * 0.65;
          ctx.beginPath();
          ctx.arc(x, y, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Minimal mode: pure stillness with gentle breathing halo behind typography
        const haloRadius = minDim * (0.48 + bass * 0.14);
        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloRadius);
        halo.addColorStop(
          0,
          palette.auroraColors[0].replace(/[\d.]+\)$/, `${0.08 + energy * 0.1})`)
        );
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      // Vignette for effortless readability around edges
      const vignette = ctx.createRadialGradient(
        cx,
        cy,
        minDim * 0.22,
        cx,
        cy,
        Math.max(width, height) * 0.78
      );
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // Subtle film grain texture across all modes
      if (grainPattern) {
        ctx.save();
        ctx.globalAlpha = activeMode === 'minimal' ? 0.85 : 0.55;
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [engineRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 w-full h-full pointer-events-none"
    />
  );
}
