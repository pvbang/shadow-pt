'use client';

import React, { useCallback, useState } from 'react';
import { Box, Image as ImageIcon, Maximize2, X } from 'lucide-react';
import type { PoseKey } from '@/lib/types';
import { getPoseMedia } from '@/lib/poseMedia';
import { Pose3DCanvas } from './Pose3DCanvas';

export type PoseViewMode = 'photo' | '3d';

export interface ExercisePoseViewerProps {
  poseKey: PoseKey;
  side?: 'left' | 'right' | null;
  className?: string;
  autoPlay?: boolean;
  /** Default view mode: '3d' in WorkoutPlayer, 'photo' in ScheduleRoadmap cards. */
  defaultMode?: PoseViewMode;
  /** Show segmented toggle between Real PT Photo and 3D WebGL viewer. */
  allowModeToggle?: boolean;
}

export function ExercisePoseViewer({
  poseKey,
  side = null,
  className = 'w-full h-72 sm:h-80',
  autoPlay = true,
  defaultMode = '3d',
  allowModeToggle = true,
}: ExercisePoseViewerProps) {
  const [mode, setMode] = useState<PoseViewMode>(defaultMode);
  const [webglFailed, setWebglFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const media = getPoseMedia(poseKey);
  const effectiveMode: PoseViewMode = webglFailed ? 'photo' : mode;

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
    setMode('photo');
  }, []);

  return (
    <div className="space-y-2" data-testid="exercise-pose-viewer" data-mode={effectiveMode}>
      {allowModeToggle && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Chọn chế độ xem tư thế"
            className="inline-flex p-0.5 rounded-xl bg-[#090D16] border border-[#1F2937]"
          >
            <button
              type="button"
              onClick={() => setMode('photo')}
              aria-pressed={effectiveMode === 'photo'}
              data-testid="pose-mode-photo"
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                effectiveMode === 'photo'
                  ? 'bg-emerald-500 text-[#090D16]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{media.kind === 'photo' ? 'Ảnh PT thực tế' : 'Ảnh từng pha 3D'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!webglFailed) setMode('3d');
              }}
              disabled={webglFailed}
              aria-pressed={effectiveMode === '3d'}
              data-testid="pose-mode-3d"
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 ${
                effectiveMode === '3d'
                  ? 'bg-emerald-500 text-[#090D16]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D xoay 360°</span>
            </button>
          </div>
          <span className="text-[11px] text-slate-400">
            {effectiveMode === '3d'
              ? 'Kéo để xoay 360° · bấm Pha để dừng xem từng bước'
              : media.kind === 'photo'
              ? 'Ảnh PT người thật từng bước · bấm để phóng to'
              : 'Ảnh 3D studio từng pha · bấm để phóng to'}
          </span>
        </div>
      )}

      {effectiveMode === '3d' ? (
        <Pose3DCanvas
          poseKey={poseKey}
          side={side}
          className={className}
          autoPlay={autoPlay}
          onWebGLError={handleWebGLError}
        />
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
            className="w-full h-full object-contain bg-[#0B1220]"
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
              <div className="flex items-center gap-1.5">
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
