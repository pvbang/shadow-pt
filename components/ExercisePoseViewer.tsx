'use client';

import React, { useEffect, useState } from 'react';
import {
  Image as ImageIcon,
  Layers,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { PoseKey } from '@/lib/types';
import { getPoseMedia } from '@/lib/poseMedia';

export type PoseViewMode = 'overview' | 'step' | 'photo' | '3d';

export interface ExercisePoseViewerProps {
  poseKey: PoseKey;
  side?: 'left' | 'right' | null;
  className?: string;
  autoPlay?: boolean;
  /** Default view mode: always real-human PT overview photo. */
  defaultMode?: PoseViewMode;
  /** Show segmented toggle between full PT overview and zoomed step-by-step phase view. */
  allowModeToggle?: boolean;
}

function normalizeMode(mode: PoseViewMode, panelCount: number): 'overview' | 'step' {
  if (mode === 'step' && panelCount >= 2) return 'step';
  return 'overview';
}

export function ExercisePoseViewer({
  poseKey,
  side = null,
  className = 'w-full h-72 sm:h-80',
  autoPlay = true,
  defaultMode = 'overview',
  allowModeToggle = true,
}: ExercisePoseViewerProps) {
  const media = getPoseMedia(poseKey);
  const panelCount = Math.max(1, media.panelLabels.length);
  const hasMultiplePanels = panelCount >= 2;

  const [mode, setMode] = useState<'overview' | 'step'>(() =>
    normalizeMode(defaultMode, panelCount)
  );
  const [activeStep, setActiveStep] = useState(0);
  const [isStepping, setIsStepping] = useState(autoPlay);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const effectiveMode: 'overview' | 'step' =
    hasMultiplePanels && mode === 'step' ? 'step' : 'overview';
  const safeStep = Math.min(activeStep, panelCount - 1);

  useEffect(() => {
    if (effectiveMode !== 'step' || !isStepping || !hasMultiplePanels) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % panelCount);
    }, 2400);
    return () => window.clearInterval(id);
  }, [effectiveMode, isStepping, hasMultiplePanels, panelCount]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  return (
    <div
      className="space-y-2"
      data-testid="exercise-pose-viewer"
      data-mode={effectiveMode}
    >
      {allowModeToggle && hasMultiplePanels && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Chọn chế độ xem ảnh PT"
            className="inline-flex p-0.5 rounded-xl bg-[#090D16] border border-[#1F2937]"
          >
            <button
              type="button"
              onClick={() => setMode('overview')}
              aria-pressed={effectiveMode === 'overview'}
              data-testid="pose-mode-overview"
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                effectiveMode === 'overview'
                  ? 'bg-emerald-500 text-[#090D16]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Ảnh PT toàn cảnh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('step');
                setActiveStep(0);
              }}
              aria-pressed={effectiveMode === 'step'}
              data-testid="pose-mode-step"
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                effectiveMode === 'step'
                  ? 'bg-emerald-500 text-[#090D16]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Phóng to từng pha</span>
            </button>
          </div>
          <span className="text-[11px] text-slate-400">
            {effectiveMode === 'step'
              ? 'Xem cận cảnh từng pha động tác · bấm Pha để dừng'
              : 'Ảnh PT người thật · bấm vào ảnh để phóng to'}
          </span>
        </div>
      )}

      {effectiveMode === 'step' && hasMultiplePanels ? (
        <div
          className={`relative rounded-xl bg-[#0B1220] border border-[#1F2937] overflow-hidden ${className}`}
          data-testid="pose-step-view"
        >
          {/* Zoomed single-panel viewport: exact native 16:9 math so zero clipping or bleed on any viewport */}
          <div className="w-full h-full flex items-center justify-center bg-[#0B1220]">
            <div
              className="h-full max-w-full overflow-hidden"
              style={{ aspectRatio: `${16 / panelCount} / 9` }}
            >
              <div
                className="h-full transition-transform duration-500 ease-out"
                style={{
                  width: `${panelCount * 100}%`,
                  transform: `translateX(-${(safeStep * 100) / panelCount}%)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={media.imageUrl}
                  alt={`${media.altVi} — ${media.panelLabels[safeStep] ?? ''}`}
                  className="w-full h-full block"
                />
              </div>
            </div>
          </div>

          {/* Side indicator when unilateral */}
          {side && (
            <div className="pointer-events-none absolute left-2.5 top-2.5 rounded-lg bg-[#070B12]/85 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
              Bên {side === 'left' ? 'Trái' : 'Phải'}
            </div>
          )}

          {/* Top-right controls: Play/Pause auto-step + Fullscreen Lightbox */}
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsStepping((p) => !p)}
              aria-label={isStepping ? 'Tạm dừng tự chuyển pha' : 'Tự động chuyển pha'}
              title={isStepping ? 'Tạm dừng' : 'Tự chuyển pha'}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-emerald-300 hover:text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
            >
              {isStepping ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Phóng to ảnh hướng dẫn PT"
              title="Phóng to ảnh"
              data-testid="pose-lightbox-open"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-slate-200 hover:text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Bottom step selector + active caption */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B12]/95 via-[#070B12]/80 to-transparent px-3 pb-2.5 pt-7 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-200 truncate">
                {media.panelLabels[safeStep]}
              </span>
              <div className="inline-flex items-center gap-1">
                {media.panelLabels.map((lbl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsStepping(false);
                      setActiveStep(idx);
                    }}
                    data-testid={`pose-step-btn-${idx + 1}`}
                    aria-pressed={safeStep === idx}
                    title={lbl}
                    className={`min-h-[28px] px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                      safeStep === idx
                        ? 'bg-amber-400 text-[#090D16]'
                        : 'bg-[#090D16]/85 border border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    Pha {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`relative rounded-xl bg-[#0B1220] border border-[#1F2937] overflow-hidden group ${className}`}
          data-testid="pose-photo-view"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media.imageUrl}
            alt={media.altVi}
            loading="lazy"
            onClick={() => setLightboxOpen(true)}
            className="w-full h-full object-contain bg-[#0B1220] cursor-zoom-in"
          />

          {/* Step/Panel Badges */}
          {media.panelLabels.length > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B12]/95 via-[#070B12]/70 to-transparent px-3 pb-2 pt-6">
              <div
                className="grid gap-1.5 text-center"
                style={{
                  gridTemplateColumns: `repeat(${media.panelLabels.length}, minmax(0, 1fr))`,
                }}
              >
                {media.panelLabels.map((label, idx) => (
                  <span
                    key={idx}
                    className="inline-block rounded-md bg-[#090D16]/85 border border-emerald-500/30 px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-200 truncate"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Side indicator when unilateral */}
          {side && (
            <div className="pointer-events-none absolute left-2.5 top-2.5 rounded-lg bg-[#070B12]/85 border border-amber-500/40 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
              Bên {side === 'left' ? 'Trái' : 'Phải'}
            </div>
          )}

          {/* Zoom lightbox button */}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Phóng to ảnh hướng dẫn PT"
            title="Phóng to ảnh"
            data-testid="pose-lightbox-open"
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-slate-200 hover:text-white hover:border-emerald-400/60 transition-colors cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Fullscreen Lightbox for PT Photo */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={media.altVi}
          data-testid="pose-lightbox"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl bg-[#0B1220] border border-[#1F2937] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Đóng ảnh phóng to"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-[#070B12]/90 border border-slate-700 text-slate-200 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={media.imageUrl}
              alt={media.altVi}
              className="w-full max-h-[82dvh] object-contain bg-[#0B1220]"
            />
            <div className="px-4 py-3 border-t border-[#1F2937] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>{media.altVi}</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {media.panelLabels.map((lbl, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[11px] font-semibold text-emerald-200"
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
