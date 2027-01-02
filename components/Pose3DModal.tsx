'use client';

import React, { useEffect, useRef } from 'react';
import { Target, Volume2, X } from 'lucide-react';
import type { ExerciseItem } from '@/lib/types';
import { getExerciseCoaching } from '@/lib/exerciseCoaching';
import { playExerciseGuideAudio, primeAudioEngine, stopSpeech } from '@/lib/audioEngine';
import { ExercisePoseViewer } from './ExercisePoseViewer';

interface Pose3DModalProps {
  exercise: ExerciseItem | null;
  onClose: () => void;
}

export function Pose3DModal({ exercise, onClose }: Pose3DModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!exercise) return;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      stopSpeech();
    };
  }, [exercise]);

  if (!exercise) return null;

  const coaching = getExerciseCoaching(exercise.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pose-3d-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-testid="pose-3d-modal"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#111827] border border-[#1F2937] shadow-2xl">
        <div className="sticky top-0 z-10 bg-[#111827]/95 backdrop-blur border-b border-[#1F2937] flex items-start justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="pose-3d-modal-title"
              className="text-lg font-bold text-slate-100 leading-snug"
            >
              {exercise.nameVi}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {exercise.nameEn} · {exercise.muscleGroup}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn tư thế PT"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4">
          <ExercisePoseViewer
            key={exercise.poseKey}
            poseKey={exercise.poseKey}
            side={exercise.perSide ? 'left' : null}
            defaultMode="overview"
            allowModeToggle
            className="w-full h-80 sm:h-96"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                primeAudioEngine();
                playExerciseGuideAudio(exercise.id, exercise.perSide ? 'Trái' : undefined);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Nghe em hướng dẫn tư thế bài này</span>
            </button>
          </div>

          <div className="rounded-xl bg-[#090D16] border border-emerald-500/20 p-3.5 space-y-2.5">
            <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>Tư thế chuẩn từng bộ phận</span>
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-[#111827]/70 border border-[#1F2937] p-2.5">
                <dt className="font-bold text-slate-300 mb-0.5">Đầu &amp; cổ</dt>
                <dd className="text-slate-400 leading-relaxed">{coaching.bodyGuide.head}</dd>
              </div>
              <div className="rounded-lg bg-[#111827]/70 border border-[#1F2937] p-2.5">
                <dt className="font-bold text-slate-300 mb-0.5">Thân &amp; hông</dt>
                <dd className="text-slate-400 leading-relaxed">{coaching.bodyGuide.torso}</dd>
              </div>
              <div className="rounded-lg bg-[#111827]/70 border border-[#1F2937] p-2.5">
                <dt className="font-bold text-slate-300 mb-0.5">Tay</dt>
                <dd className="text-slate-400 leading-relaxed">{coaching.bodyGuide.arms}</dd>
              </div>
              <div className="rounded-lg bg-[#111827]/70 border border-[#1F2937] p-2.5">
                <dt className="font-bold text-slate-300 mb-0.5">Chân</dt>
                <dd className="text-slate-400 leading-relaxed">{coaching.bodyGuide.legs}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
