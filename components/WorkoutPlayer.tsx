'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Video,
  CheckCircle2,
  Sun,
  Moon,
  AlertTriangle,
  Clock,
  Target,
  Wind,
  ListChecks,
  ChevronDown,
  ChevronUp,
  RotateCcw as MakeupIcon,
  Heart,
} from 'lucide-react';
import type {
  DayId,
  ExerciseItem,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import { WEEKLY_SCHEDULE } from '@/lib/workoutData';
import {
  estimateSessionMinutes,
  formatSideLabel,
  formatTimerMmSs,
  getDateKey,
  getDayPlan,
  getSessionPlan,
} from '@/lib/scheduleLogic';
import { formatDayMonth } from '@/lib/progressCalendar';
import {
  addExtraTime,
  createInitialWorkoutState,
  createWorkoutCheckpoint,
  isCheckpointCompatible,
  restoreWorkoutState,
  setPausedWorkout,
  skipCurrentPhase,
  startWorkoutEngine,
  tickWorkoutSecond,
  togglePauseWorkout,
  type WorkoutCheckpointMeta,
  type WorkoutEngineState,
} from '@/lib/workoutEngine';
import {
  dispatchWorkoutCues,
  playExerciseGuideAudio,
  playResumeAudio,
  primeAudioEngine,
  stopSpeech,
} from '@/lib/audioEngine';
import {
  COMPLETE_SPEECH,
  buildPrepSpeech,
  buildRestSpeech,
  buildStartSpeech,
  getExerciseCoaching,
} from '@/lib/exerciseCoaching';
import { ExercisePoseViewer } from './ExercisePoseViewer';

interface WorkoutPlayerProps {
  selectedDayId: DayId;
  selectedSessionType: SessionType;
  /** If set, this session is a makeup credited to that planned date. */
  targetDateKey?: string | null;
  appState: ShadowPtState;
  onSelectSession: (dayId: DayId, sessionType: SessionType) => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onOpenVideo: (exercise: ExerciseItem) => void;
  onSessionCompleted: (
    dayId: DayId,
    sessionType: SessionType,
    totalSeconds: number,
    forDateKey?: string
  ) => void;
  onCheckpointChange: (checkpoint: ReturnType<typeof createWorkoutCheckpoint>) => void;
  onBackToToday: () => void;
}

interface MinimalWakeLock {
  release: () => Promise<void>;
}

export function WorkoutPlayer({
  selectedDayId,
  selectedSessionType,
  targetDateKey,
  appState,
  onSelectSession,
  onToggleSound,
  onToggleVoice,
  onOpenVideo,
  onSessionCompleted,
  onCheckpointChange,
  onBackToToday,
}: WorkoutPlayerProps) {
  const dayPlan = getDayPlan(selectedDayId);
  const scheduleMode = appState.scheduleMode;
  const singleMode = scheduleMode === 'single';
  const effectiveSessionType: SessionType = singleMode
    ? 'evening'
    : selectedSessionType;
  const session = getSessionPlan(selectedDayId, effectiveSessionType, scheduleMode);

  const todayKey = getDateKey(new Date());
  const isMakeupSession = Boolean(targetDateKey && targetDateKey < todayKey);
  const isAdvanceSession = Boolean(targetDateKey && targetDateKey > todayKey);

  const checkpointMeta = useMemo<WorkoutCheckpointMeta>(
    () => ({
      dayId: selectedDayId,
      sessionType: effectiveSessionType,
      targetDateKey: targetDateKey ?? null,
      scheduleMode,
      facialTightSide: appState.facialTightSide,
      overloadBonusSeconds: appState.overloadBonusSeconds,
    }),
    [
      selectedDayId,
      effectiveSessionType,
      targetDateKey,
      scheduleMode,
      appState.facialTightSide,
      appState.overloadBonusSeconds,
    ]
  );

  const [engine, setEngine] = useState<WorkoutEngineState>(() => {
    const cp = appState.activeWorkout;
    if (isCheckpointCompatible(cp, checkpointMeta)) {
      const restored = restoreWorkoutState(
        session.exercises,
        appState.facialTightSide,
        appState.overloadBonusSeconds,
        cp
      );
      if (restored) return restored;
    }
    return createInitialWorkoutState(
      session.exercises,
      appState.facialTightSide,
      appState.overloadBonusSeconds
    );
  });
  const [showResumeNotice, setShowResumeNotice] = useState(
    () => engine.isPaused && engine.phase !== 'idle' && engine.phase !== 'complete'
  );
  const [stepsOpenFor, setStepsOpenFor] = useState<string | null>(null);

  const hasLoggedCompletionRef = useRef(false);
  const soundEnabledRef = useRef(appState.soundEnabled);
  const voiceEnabledRef = useRef(appState.voiceEnabled);
  const latestEngineRef = useRef(engine);
  const latestMetaRef = useRef(checkpointMeta);
  const onCheckpointRef = useRef(onCheckpointChange);
  // True once this player instance has created/restored a checkpoint, so merely
  // viewing another day/session never deletes a workout saved elsewhere.
  const ownsCheckpointRef = useRef(
    engine.phase !== 'idle' && engine.phase !== 'complete'
  );

  useEffect(() => {
    soundEnabledRef.current = appState.soundEnabled;
    voiceEnabledRef.current = appState.voiceEnabled;
  }, [appState.soundEnabled, appState.voiceEnabled]);

  // Save a resumable checkpoint on every tick/phase change; keep refs fresh for unmount cleanup.
  useEffect(() => {
    latestEngineRef.current = engine;
    latestMetaRef.current = checkpointMeta;
    onCheckpointRef.current = onCheckpointChange;
    const checkpoint = createWorkoutCheckpoint(engine, checkpointMeta);
    if (checkpoint) {
      ownsCheckpointRef.current = true;
      onCheckpointChange(checkpoint);
    } else if (ownsCheckpointRef.current) {
      ownsCheckpointRef.current = false;
      onCheckpointChange(null);
    }
  }, [engine, checkpointMeta, onCheckpointChange]);

  // Leaving the player: stop speech and persist the exact paused position.
  useEffect(() => {
    return () => {
      stopSpeech();
      const checkpoint = createWorkoutCheckpoint(
        latestEngineRef.current,
        latestMetaRef.current
      );
      if (checkpoint) {
        onCheckpointRef.current(checkpoint);
      } else if (ownsCheckpointRef.current) {
        ownsCheckpointRef.current = false;
        onCheckpointRef.current(null);
      }
    };
  }, []);

  // Switching browser tabs/apps must not burn workout time invisibly.
  useEffect(() => {
    const pauseIfHidden = () => {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') return;
      setEngine((prev) => {
        if (
          prev.phase === 'idle' ||
          prev.phase === 'complete' ||
          prev.isPaused
        ) {
          return prev;
        }
        stopSpeech();
        return setPausedWorkout(prev, true);
      });
    };
    document.addEventListener('visibilitychange', pauseIfHidden);
    window.addEventListener('pagehide', pauseIfHidden);
    return () => {
      document.removeEventListener('visibilitychange', pauseIfHidden);
      window.removeEventListener('pagehide', pauseIfHidden);
    };
  }, []);

  // Keep screen awake while the timer is running (important on phones placed on the floor).
  useEffect(() => {
    const isRunning =
      engine.phase !== 'idle' &&
      engine.phase !== 'complete' &&
      !engine.isPaused;
    if (!isRunning) return;

    let cancelled = false;
    let sentinel: MinimalWakeLock | null = null;

    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<MinimalWakeLock> };
    };
    if (nav.wakeLock) {
      nav.wakeLock
        .request('screen')
        .then((s) => {
          if (cancelled) {
            void s.release().catch(() => undefined);
          } else {
            sentinel = s;
          }
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
      if (sentinel) void sentinel.release().catch(() => undefined);
    };
  }, [engine.phase, engine.isPaused]);

  // Main 1-second hands-free countdown loop
  useEffect(() => {
    if (
      engine.phase === 'idle' ||
      engine.phase === 'complete' ||
      engine.isPaused
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setEngine((prev) => {
        const result = tickWorkoutSecond(prev);
        if (result.events.length > 0) {
          dispatchWorkoutCues(result.events, {
            soundEnabled: soundEnabledRef.current,
            voiceEnabled: voiceEnabledRef.current,
          });
        }
        return result.state;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [engine.phase, engine.isPaused]);

  // Persist completed session once when phase reaches 'complete'
  useEffect(() => {
    if (engine.phase === 'complete' && !hasLoggedCompletionRef.current) {
      hasLoggedCompletionRef.current = true;
      setShowResumeNotice(false);
      onSessionCompleted(
        selectedDayId,
        effectiveSessionType,
        engine.elapsedWorkoutSeconds,
        targetDateKey ?? undefined
      );
    }
  }, [
    engine.phase,
    engine.elapsedWorkoutSeconds,
    onSessionCompleted,
    selectedDayId,
    effectiveSessionType,
    targetDateKey,
  ]);

  const currentSegment = engine.segments[engine.currentSegmentIndex];
  const nextSegment = engine.segments[engine.currentSegmentIndex + 1];
  const isResting = engine.phase === 'rest';
  const isPreviewingNext = isResting && Boolean(nextSegment);
  // During rest the whole HUD previews the exercise the user is about to do.
  const focusSegment = isPreviewingNext ? nextSegment : currentSegment;

  const focusExercise = focusSegment?.exercise;
  const coaching = getExerciseCoaching(focusExercise?.id ?? '');
  const activeSide: 'left' | 'right' | null =
    focusSegment?.side === 'Trái'
      ? 'left'
      : focusSegment?.side === 'Phải'
      ? 'right'
      : null;

  const stepsOpen = stepsOpenFor === focusSegment?.id;

  const coachLine = useMemo(() => {
    if (engine.phase === 'complete' || !focusSegment || !currentSegment) {
      return COMPLETE_SPEECH;
    }
    if (engine.phase === 'idle') {
      return `${coaching.voice.setup} ${coaching.voice.cheers[0] ?? ''}`.trim();
    }
    if (isPreviewingNext) {
      return buildRestSpeech(
        focusSegment.exercise.id,
        focusSegment.exercise.nameVi,
        focusSegment.side,
        focusSegment.setNumber,
        focusSegment.totalSets,
        focusSegment.exercise.id === currentSegment.exercise.id
      );
    }
    if (engine.phase === 'prepare') {
      return buildPrepSpeech(
        focusSegment.exercise.id,
        focusSegment.exercise.nameVi,
        focusSegment.side,
        focusSegment.setNumber,
        focusSegment.totalSets
      );
    }
    return buildStartSpeech(
      focusSegment.exercise.id,
      focusSegment.exercise.nameVi,
      focusSegment.side,
      focusSegment.setNumber
    );
  }, [engine.phase, focusSegment, currentSegment, coaching, isPreviewingNext]);

  const overallProgressRatio = useMemo(() => {
    if (engine.segments.length === 0) return 0;
    if (engine.phase === 'complete') return 1;
    return (
      (engine.currentSegmentIndex +
        (engine.phase === 'idle' ? 0 : 0.5)) /
      engine.segments.length
    );
  }, [engine.currentSegmentIndex, engine.segments.length, engine.phase]);

  const remainingSessionSeconds = useMemo(() => {
    if (engine.phase === 'complete') return 0;
    let total = 0;
    for (let i = engine.currentSegmentIndex; i < engine.segments.length; i += 1) {
      const seg = engine.segments[i];
      if (i === engine.currentSegmentIndex) {
        if (engine.phase === 'idle') {
          total += 5 + seg.holdSeconds + seg.restSeconds;
        } else {
          total += engine.remainingSeconds + (engine.phase === 'work' ? seg.restSeconds : 0);
        }
      } else {
        total += 5 + seg.holdSeconds + seg.restSeconds;
      }
    }
    return total;
  }, [
    engine.currentSegmentIndex,
    engine.phase,
    engine.remainingSeconds,
    engine.segments,
  ]);

  const phaseProgressRatio =
    engine.phaseTotalSeconds > 0
      ? Math.max(0, Math.min(1, engine.remainingSeconds / engine.phaseTotalSeconds))
      : 0;

  const estMinutes = estimateSessionMinutes(
    session,
    appState.overloadBonusSeconds
  );

  const handleStart = () => {
    const existing = appState.activeWorkout;
    if (
      existing &&
      !isCheckpointCompatible(existing, checkpointMeta) &&
      typeof window !== 'undefined' &&
      !window.confirm(
        'Anh đang có một buổi tập dở khác. Bắt đầu buổi mới sẽ thay thế tiến độ buổi cũ — vẫn tiếp tục?'
      )
    ) {
      return;
    }
    primeAudioEngine();
    hasLoggedCompletionRef.current = false;
    setShowResumeNotice(false);
    const result = startWorkoutEngine(engine);
    setEngine(result.state);
    dispatchWorkoutCues(result.events, {
      soundEnabled: appState.soundEnabled,
      voiceEnabled: appState.voiceEnabled,
    });
  };

  const handleRestart = () => {
    stopSpeech();
    hasLoggedCompletionRef.current = false;
    setShowResumeNotice(false);
    setEngine(
      createInitialWorkoutState(
        session.exercises,
        appState.facialTightSide,
        appState.overloadBonusSeconds
      )
    );
  };

  const handleSkip = () => {
    primeAudioEngine();
    setShowResumeNotice(false);
    const result = skipCurrentPhase(engine);
    setEngine(result.state);
    dispatchWorkoutCues(result.events, {
      soundEnabled: appState.soundEnabled,
      voiceEnabled: appState.voiceEnabled,
    });
  };

  const handleAddTen = () => {
    setEngine((prev) => addExtraTime(prev, 10));
  };

  const handleTogglePause = () => {
    primeAudioEngine();
    const resuming =
      engine.isPaused &&
      engine.phase !== 'idle' &&
      engine.phase !== 'complete';
    if (resuming) {
      setShowResumeNotice(false);
      if (voiceEnabledRef.current) playResumeAudio();
    }
    setEngine((prev) => togglePauseWorkout(prev));
  };

  const handleOpenVideoWhileTraining = (ex: ExerciseItem) => {
    if (engine.phase !== 'idle' && engine.phase !== 'complete' && !engine.isPaused) {
      setEngine((prev) => setPausedWorkout(prev, true));
    }
    onOpenVideo(ex);
  };

  const isPausedMiddle =
    engine.isPaused &&
    engine.phase !== 'idle' &&
    engine.phase !== 'complete';

  const phaseMeta = (() => {
    switch (engine.phase) {
      case 'prepare':
        return {
          label: isPausedMiddle ? 'ĐANG TẠM DỪNG' : 'VÀO TƯ THẾ CHUẨN BỊ',
          colorClass: 'text-amber-400',
          barClass: 'bg-amber-400',
          borderClass: 'border-amber-500/40',
        };
      case 'work':
        return {
          label: isPausedMiddle
            ? 'ĐANG TẠM DỪNG · BẤM TIẾP TỤC ĐỂ TẬP TIẾP'
            : currentSegment?.exercise.method === 'dynamic'
            ? 'ĐANG TẬP THEO NHỊP · ĐẾM NHỊP CỦA BẠN'
            : 'ĐANG GỒNG GIỮ CỰC ĐẠI',
          colorClass: isPausedMiddle ? 'text-slate-300' : 'text-emerald-400',
          barClass: 'bg-emerald-500',
          borderClass: isPausedMiddle ? 'border-slate-500/50' : 'border-emerald-500/50',
        };
      case 'rest':
        return {
          label: isPausedMiddle
            ? 'ĐANG TẠM DỪNG'
            : isPreviewingNext
            ? 'NGHỈ PHỤC HỒI · XEM TRƯỚC BÀI TIẾP THEO'
            : 'NGHỈ PHỤC HỒI · THỞ ĐỀU',
          colorClass: 'text-amber-400',
          barClass: 'bg-amber-500',
          borderClass: 'border-amber-500/40',
        };
      case 'complete':
        return {
          label: 'HOÀN THÀNH BUỔI TẬP',
          colorClass: 'text-emerald-400',
          barClass: 'bg-emerald-500',
          borderClass: 'border-emerald-500/50',
        };
      default:
        return {
          label: 'CHẾ ĐỘ PT RẢNH TAY',
          colorClass: 'text-emerald-400',
          barClass: 'bg-emerald-500',
          borderClass: 'border-[#1F2937]',
        };
    }
  })();

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Toolbar: Session Selector + Audio/Speech Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="player-day-select" className="sr-only">
            Chọn ngày tập
          </label>
          <select
            id="player-day-select"
            value={selectedDayId}
            onChange={(e) =>
              onSelectSession(Number(e.target.value) as DayId, selectedSessionType)
            }
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#111827] border border-[#1F2937] text-sm font-semibold text-slate-100 focus:outline-none focus:border-emerald-500"
          >
            {WEEKLY_SCHEDULE.map((d) => (
              <option key={d.dayId} value={d.dayId}>
                {d.dayName}
              </option>
            ))}
          </select>

          {singleMode ? (
            <div className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs font-semibold whitespace-nowrap">
              <Moon className="w-3.5 h-3.5" />
              <span>Buổi tối tổng hợp (Sáng + Tối)</span>
            </div>
          ) : (
            <div
              className="inline-flex p-1 rounded-xl bg-[#111827] border border-[#1F2937]"
              role="group"
              aria-label="Chọn ca tập"
            >
              <button
                type="button"
                onClick={() => onSelectSession(selectedDayId, 'morning')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  selectedSessionType === 'morning'
                    ? 'bg-emerald-500 text-[#090D16]'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Ca Sáng</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectSession(selectedDayId, 'evening')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  selectedSessionType === 'evening'
                    ? 'bg-amber-500 text-[#090D16]'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Ca Tối</span>
              </button>
            </div>
          )}
        </div>

        {/* Audio & Voice Toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={appState.soundEnabled}
            className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              appState.soundEnabled
                ? 'bg-[#111827] border-emerald-500/40 text-emerald-300'
                : 'bg-[#111827] border-[#1F2937] text-slate-400'
            }`}
          >
            {appState.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
            <span>{appState.soundEnabled ? 'Âm báo: Bật' : 'Âm báo: Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={appState.voiceEnabled}
            className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              appState.voiceEnabled
                ? 'bg-[#111827] border-emerald-500/40 text-emerald-300'
                : 'bg-[#111827] border-[#1F2937] text-slate-400'
            }`}
          >
            {appState.voiceEnabled ? (
              <Mic className="w-4 h-4" />
            ) : (
              <MicOff className="w-4 h-4" />
            )}
            <span>{appState.voiceEnabled ? 'Giọng PT: Bật' : 'Giọng PT: Tắt'}</span>
          </button>
        </div>
      </div>

      {/* Restored session notice */}
      {showResumeNotice && isPausedMiddle && (
        <div
          className="rounded-xl bg-sky-500/10 border border-sky-500/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-sky-100"
          role="status"
          data-testid="resume-notice"
        >
          <div className="flex items-start gap-2.5 flex-1">
            <RotateCcw className="w-4 h-4 shrink-0 mt-0.5 text-sky-300" />
            <span>
              {isPreviewingNext && focusSegment ? (
                <>
                  Đã khôi phục tiến độ đang dở: đang nghỉ phục hồi, bài tiếp theo{' '}
                  <strong>
                    {focusSegment.exercise.nameVi}
                    {focusSegment.side
                      ? ` — ${formatSideLabel(focusSegment.exercise, focusSegment.side)}`
                      : ''}
                  </strong>{' '}
                  · Hiệp {focusSegment.setNumber}/{focusSegment.totalSets} · còn{' '}
                  <strong className="tabular-nums">
                    {formatTimerMmSs(engine.remainingSeconds)}
                  </strong>
                  . Bấm Tiếp tục để xem trước rồi tập đúng chỗ đang dừng nha!
                </>
              ) : (
                <>
                  Đã khôi phục tiến độ đang dở:{' '}
                  <strong>
                    {focusSegment?.exercise.nameVi}
                    {focusSegment?.side
                      ? ` — ${formatSideLabel(focusSegment.exercise, focusSegment.side)}`
                      : ''}
                  </strong>{' '}
                  · Hiệp {focusSegment?.setNumber}/{focusSegment?.totalSets} · còn{' '}
                  <strong className="tabular-nums">
                    {formatTimerMmSs(engine.remainingSeconds)}
                  </strong>
                  . Bấm Tiếp tục để tập đúng chỗ đang dừng nha!
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={handleTogglePause}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-[#090D16] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Tiếp tục ngay</span>
          </button>
        </div>
      )}

      {/* Makeup / advance banner */}
      {isMakeupSession && targetDateKey && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/40 px-4 py-3 flex items-center gap-2.5 text-xs text-amber-200">
          <MakeupIcon className="w-4 h-4 shrink-0" />
          <span>
            Chế độ <strong>tập bù</strong> cho buổi ngày{' '}
            <strong>{formatDayMonth(targetDateKey)}</strong> ({dayPlan.dayName}). Hoàn
            thành xong sẽ được tính công vào đúng ngày bị lỡ.
          </span>
        </div>
      )}
      {isAdvanceSession && targetDateKey && (
        <div className="rounded-xl bg-sky-500/10 border border-sky-500/40 px-4 py-3 flex items-center gap-2.5 text-xs text-sky-200">
          <MakeupIcon className="w-4 h-4 shrink-0" />
          <span>
            Chế độ <strong>tập trước</strong> cho buổi ngày{' '}
            <strong>{formatDayMonth(targetDateKey)}</strong> ({dayPlan.dayName}). Hoàn
            thành xong sẽ được tính công vào đúng ngày đó, không làm sai lệch ngày
            hôm nay.
          </span>
        </div>
      )}

      {/* Main Hands-Free Workout HUD */}
      {engine.phase === 'complete' ? (
        <div className="rounded-2xl bg-[#111827] border border-emerald-500/40 p-6 sm:p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
              Hoàn thành {session.title}
            </h2>
            <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
              {isMakeupSession && targetDateKey
                ? `Buổi tập bù cho ngày ${formatDayMonth(targetDateKey)} đã được ghi nhận vào lịch. `
                : isAdvanceSession && targetDateKey
                ? `Buổi tập trước cho ngày ${formatDayMonth(targetDateKey)} đã được ghi nhận vào lịch. `
                : 'Buổi tập đã được lưu vào lịch sử tiến độ và chuỗi ngày tập (Streak). '}
              Uống thêm nước lọc và giữ tư thế cổ thẳng.
            </p>
            <p className="text-xs sm:text-sm text-amber-200/90 max-w-lg mx-auto leading-relaxed">
              {COMPLETE_SPEECH}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 py-4 border-y border-[#1F2937] text-sm">
            <div>
              <p className="text-xs text-slate-400">Tổng số hiệp</p>
              <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums mt-0.5">
                {engine.segments.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Thời gian hoạt động</p>
              <p className="font-mono text-2xl font-bold text-slate-100 tabular-nums mt-0.5">
                {formatTimerMmSs(engine.elapsedWorkoutSeconds)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Mức tăng tiến</p>
              <p className="font-mono text-2xl font-bold text-amber-400 tabular-nums mt-0.5">
                +{appState.overloadBonusSeconds}s
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToToday}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm transition-colors cursor-pointer"
            >
              Về trang Hôm nay
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tập lại từ đầu</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`rounded-2xl bg-[#111827] border ${phaseMeta.borderClass} p-4 sm:p-7 space-y-5 sm:space-y-6`}
          data-testid="workout-hud"
          data-phase={engine.phase}
          data-preview-next={isPreviewingNext ? 'true' : 'false'}
        >
          {/* Session header + overall progress */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-200 truncate max-w-[60%]">
                {dayPlan.dayName} · {session.title}
              </span>
              <span className="flex items-center gap-3 shrink-0 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Còn ~{Math.max(1, Math.ceil(remainingSessionSeconds / 60))} phút
                </span>
                <span className="font-mono">
                  Hiệp {Math.min(engine.currentSegmentIndex + 1, engine.segments.length)}/{engine.segments.length}
                </span>
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#090D16] overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${overallProgressRatio})` }}
              />
            </div>
          </div>

          {focusSegment && currentSegment && focusExercise && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 lg:items-start">
              {/* Giant Floor-Readable Countdown Column */}
              <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3 sm:space-y-4">
                <p
                  className={`text-xs sm:text-sm font-bold tracking-wider ${phaseMeta.colorClass}`}
                >
                  {phaseMeta.label}
                </p>

                {/* Oversized Timer */}
                <div
                  className={`font-display text-[clamp(4.5rem,24vw,8rem)] leading-none font-bold tabular-nums tracking-tight ${
                    engine.phase === 'work'
                      ? 'text-emerald-400'
                      : engine.phase === 'rest' || engine.phase === 'prepare'
                      ? 'text-amber-400'
                      : 'text-slate-100'
                  }`}
                  data-testid="player-timer"
                >
                  {engine.phase === 'idle'
                    ? formatTimerMmSs(focusSegment.holdSeconds)
                    : formatTimerMmSs(engine.remainingSeconds)}
                </div>

                {/* Phase Bar */}
                <div className="w-full max-w-sm h-2 rounded-full bg-[#090D16] overflow-hidden border border-[#1F2937]">
                  <div
                    className={`h-full ${phaseMeta.barClass} transition-transform duration-500 origin-left`}
                    style={{
                      transform: `scaleX(${engine.phase === 'idle' ? 1 : phaseProgressRatio})`,
                    }}
                  />
                </div>

                {/* Current (or upcoming, during rest) Exercise Title & Set Info */}
                <div className="space-y-1.5 w-full" data-testid="focus-exercise">
                  {isPreviewingNext && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/40 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-300">
                        BÀI TIẾP THEO · XEM TRƯỚC
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Vừa xong: {currentSegment.exercise.nameVi}
                      </span>
                    </div>
                  )}
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 text-balance">
                    {focusExercise.nameVi}
                    {focusSegment.side
                      ? ` — ${formatSideLabel(focusExercise, focusSegment.side)}`
                      : ''}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {focusExercise.nameEn} · Hiệp {focusSegment.setNumber}/
                    {focusSegment.totalSets}
                    {isPreviewingNext
                      ? ` · bắt đầu sau khi hết nhịp nghỉ ${formatTimerMmSs(engine.remainingSeconds)}`
                      : ''}
                  </p>
                  {focusExercise.prescription && (
                    <p className="text-xs sm:text-sm font-semibold text-amber-300 leading-relaxed max-w-md mx-auto">
                      {focusExercise.prescription}
                    </p>
                  )}
                </div>

                {/* Idle: session overview + warm-up */}
                {engine.phase === 'idle' && (
                  <div className="w-full rounded-xl bg-[#090D16] border border-[#1F2937] p-4 text-left space-y-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span className="text-emerald-400 font-semibold">
                        {dayPlan.dayName} · {session.timeWindow}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">~{estMinutes} phút</span>
                      <span aria-hidden="true">·</span>
                      <span>{session.exercises.length} bài</span>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5" />
                        <span>Khởi động trước khi bấm bắt đầu</span>
                      </p>
                      <ul className="space-y-1 text-xs text-slate-300 leading-relaxed">
                        {session.warmup.map((step, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="text-slate-500" aria-hidden="true">•</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Hands-Free Primary & Quick Controls */}
                <div className="w-full pt-1 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  {engine.phase === 'idle' ? (
                    <button
                      type="button"
                      onClick={handleStart}
                      className="w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-base inline-flex items-center justify-center gap-2.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-current shrink-0" />
                      <span>Bắt đầu tập tự động</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={handleTogglePause}
                        data-testid="pause-resume-button"
                        className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {engine.isPaused ? (
                          <>
                            <Play className="w-4 h-4 fill-current" />
                            <span>Tiếp tục</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-4 h-4 fill-current" />
                            <span>Tạm dừng</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleAddTen}
                        className="min-h-[48px] px-4 py-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-sm inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                      >
                        <Plus className="w-4 h-4" />
                        <span>+10 giây</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSkip}
                        className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-200 font-semibold text-sm inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <SkipForward className="w-4 h-4" />
                        <span>Bỏ qua</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleRestart}
                        aria-label="Đặt lại buổi tập"
                        className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl bg-[#090D16] hover:bg-slate-800 border border-[#1F2937] text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Right Column: 3D posture viewer, body guide, coach voice, details */}
              <div className="lg:col-span-7 space-y-4 lg:border-l lg:border-[#1F2937] lg:pl-7">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-200">
                      {isPreviewingNext
                        ? 'Tư thế bài tiếp theo — Ảnh PT người thật từng bước'
                        : 'Minh họa tư thế chuẩn — Ảnh PT người thật'}
                    </p>
                  </div>
                  <ExercisePoseViewer
                    key={`${focusExercise.poseKey}-${activeSide ?? 'both'}`}
                    poseKey={focusExercise.poseKey}
                    side={activeSide}
                    defaultMode="overview"
                    allowModeToggle
                    className="w-full h-80 sm:h-[22rem]"
                  />
                </div>

                {/* Body-part posture guide */}
                <div
                  className="rounded-xl bg-[#090D16] border border-emerald-500/20 p-3.5 space-y-2.5"
                  data-testid="body-guide"
                >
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

                {/* Sweet coach voice line */}
                <div
                  className="rounded-xl bg-amber-500/[0.07] border border-amber-500/30 p-4 space-y-2"
                  data-testid="coach-line"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>PT dễ thương nhắn anh</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        primeAudioEngine();
                        playExerciseGuideAudio(focusExercise.id, focusSegment.side);
                      }}
                      data-testid="play-guide-audio-button"
                      className="min-h-[32px] px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-rose-100 text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe em hướng dẫn</span>
                    </button>
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">{coachLine}</p>
                  {focusExercise.breathingCue && (
                    <p className="text-xs text-sky-300/90 leading-relaxed">
                      Nhịp thở: {focusExercise.breathingCue}
                    </p>
                  )}
                </div>

                {/* Hack Cue */}
                <div className="rounded-xl bg-[#090D16] border border-amber-500/25 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-amber-400">
                    Mẹo &ldquo;Tà đạo&rdquo; (Điểm cần gồng)
                  </p>
                  <p className="text-sm text-slate-100 leading-relaxed">
                    {focusExercise.hackCue}
                  </p>
                </div>

                {/* Benefit & breathing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {focusExercise.benefit && (
                    <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-3.5 space-y-1">
                      <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5" />
                        <span>Vì sao hiệu quả</span>
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {focusExercise.benefit}
                      </p>
                    </div>
                  )}
                  {focusExercise.breathingCue && (
                    <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-3.5 space-y-1">
                      <p className="text-[11px] font-bold text-sky-400 flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5" />
                        <span>Nhịp thở</span>
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {focusExercise.breathingCue}
                      </p>
                    </div>
                  )}
                </div>

                {/* Mistakes */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    <span>Lỗi sai cần tránh</span>
                  </p>
                  <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4 leading-relaxed">
                    {focusExercise.mistakes.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>

                {/* Steps toggle */}
                {focusExercise.steps.length > 0 && (
                  <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        setStepsOpenFor(stepsOpen ? null : focusSegment.id)
                      }
                      aria-expanded={stepsOpen}
                      className="w-full min-h-[32px] flex items-center justify-between gap-2 text-xs font-semibold text-emerald-400 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ListChecks className="w-3.5 h-3.5" />
                        Hướng dẫn tư thế từng bước ({focusExercise.steps.length} bước)
                      </span>
                      {stepsOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {stepsOpen && (
                      <ol className="mt-2.5 space-y-1.5 text-xs text-slate-300 list-decimal pl-4 leading-relaxed">
                        {focusExercise.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}

                {/* Video Button (Auto-pauses workout) */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1F2937]">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenVideoWhileTraining(focusExercise)
                    }
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-emerald-400" />
                    <span>Xem Video Chuẩn Động Tác</span>
                  </button>

                  {!isPreviewingNext && nextSegment && (
                    <p className="text-xs text-slate-400 truncate max-w-full">
                      Tiếp theo:{' '}
                      <span className="text-slate-200 font-medium">
                        {nextSegment.exercise.nameVi}
                        {nextSegment.side
                          ? ` (${formatSideLabel(nextSegment.exercise, nextSegment.side)})`
                          : ''}
                      </span>
                    </p>
                  )}
                </div>

                {/* Cool-down reminder when complete */}
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Hạ nhiệt sau buổi: {session.cooldown[0]}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
