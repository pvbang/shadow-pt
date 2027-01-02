'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Timer,
  CalendarDays,
  BarChart3,
  Dumbbell,
  BookOpen,
} from 'lucide-react';
import type {
  ActiveWorkoutCheckpoint,
  BodyMetricEntry,
  DayId,
  ExerciseItem,
  FacialTightSide,
  NavTab,
  PoseKey,
  ScheduleMode,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import { restoreActiveWorkout } from '@/lib/workoutEngine';
import {
  getDefaultShadowPtState,
  loadShadowPtState,
  saveShadowPtState,
} from '@/lib/storage';
import {
  getDateKey,
  getTimeAwareContext,
  getTodayDayId,
  upsertCompletedSession,
} from '@/lib/scheduleLogic';
import { logSatisfiesSession } from '@/lib/progressCalendar';
import { TodayDashboard } from './TodayDashboard';
import { WorkoutPlayer } from './WorkoutPlayer';
import { ScheduleRoadmap } from './ScheduleRoadmap';
import { ProgressSettings } from './ProgressSettings';
import { KnowledgeHub } from './KnowledgeHub';
import { VideoGuideModal } from './VideoGuideModal';
import { Pose3DCanvas } from './Pose3DCanvas';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: typeof Flame;
}[] = [
  { id: 'today', label: 'Hôm nay', shortLabel: 'Hôm nay', icon: Flame },
  { id: 'workout', label: 'Tập ngay', shortLabel: 'Tập', icon: Timer },
  { id: 'schedule', label: 'Lộ trình', shortLabel: 'Lộ trình', icon: CalendarDays },
  { id: 'knowledge', label: 'Kiến thức', shortLabel: 'Cẩm nang', icon: BookOpen },
  { id: 'progress', label: 'Tiến độ & Cài đặt', shortLabel: 'Tiến độ', icon: BarChart3 },
];

export function ShadowPtApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [appState, setAppState] = useState<ShadowPtState>(() =>
    getDefaultShadowPtState()
  );
  const [hydrated, setHydrated] = useState(false);

  const [playerDayId, setPlayerDayId] = useState<DayId>(1);
  const [playerSessionType, setPlayerSessionType] = useState<SessionType>('morning');
  const [playerTargetDate, setPlayerTargetDate] = useState<string | null>(null);

  const [videoModalExercise, setVideoModalExercise] =
    useState<ExerciseItem | null>(null);
  const handleCloseVideo = useCallback(() => setVideoModalExercise(null), []);

  // Optional clean 3D studio snapshot hook (?capturePose=<key>&phase=0&yaw=...&pitch=...)
  const [captureSpec, setCaptureSpec] = useState<{
    poseKey: PoseKey;
    phase: number;
    yaw?: number;
    pitch?: number;
  } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const poseKey = params.get('capturePose') as PoseKey | null;
    if (!poseKey) return;
    const phase = Number(params.get('phase') ?? '0');
    const yawRaw = params.get('yaw');
    const pitchRaw = params.get('pitch');
    queueMicrotask(() => {
      setCaptureSpec({
        poseKey,
        phase: Number.isFinite(phase) ? phase : 0,
        yaw: yawRaw !== null && Number.isFinite(Number(yawRaw)) ? Number(yawRaw) : undefined,
        pitch: pitchRaw !== null && Number.isFinite(Number(pitchRaw)) ? Number(pitchRaw) : undefined,
      });
    });
  }, []);

  // Hydrate persistent state and client time defaults asynchronously after mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const loaded = loadShadowPtState();
      const todayKey = getDateKey(new Date());
      const restored = loaded.activeWorkout
        ? restoreActiveWorkout(loaded.activeWorkout)
        : null;
      const normalized: ShadowPtState = {
        ...(loaded.programStartDate
          ? loaded
          : { ...loaded, programStartDate: todayKey }),
        // Drop stale checkpoints whose segment no longer exists in the plan.
        activeWorkout: restored ? loaded.activeWorkout : null,
      };
      setAppState(normalized);
      if (restored && normalized.activeWorkout) {
        const cp = normalized.activeWorkout;
        setPlayerDayId(cp.dayId);
        setPlayerSessionType(cp.sessionType);
        setPlayerTargetDate(cp.targetDateKey ?? null);
      } else {
        setPlayerDayId(getTodayDayId());
        setPlayerSessionType(
          getTimeAwareContext(new Date(), loaded.scheduleMode).highlightedSession
        );
        setPlayerTargetDate(null);
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist every update to localStorage (+ backup copy) once hydrated
  useEffect(() => {
    if (!hydrated) return;
    saveShadowPtState(appState);
  }, [appState, hydrated]);

  // Register offline service worker (production builds only)
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
    const register = () => {
      navigator.serviceWorker
        .register(`${basePath}/sw.js`, { scope: `${basePath}/` })
        .catch(() => undefined);
    };
    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register);
      return () => window.removeEventListener('load', register);
    }
  }, []);

  const handleStartSession = useCallback(
    (dayId: DayId, sessionType: SessionType, forDateKey?: string) => {
      setPlayerDayId(dayId);
      setPlayerSessionType(sessionType);
      setPlayerTargetDate(forDateKey ?? null);
      setActiveTab('workout');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const handleSelectPlayerSession = useCallback(
    (dayId: DayId, sessionType: SessionType) => {
      setPlayerDayId(dayId);
      setPlayerSessionType(sessionType);
      setPlayerTargetDate(null);
      // Browsing another day/slot keeps any saved workout; it is only replaced
      // after an explicit start confirmation, discard, reset or completion.
    },
    []
  );

  const handleWorkoutCheckpointChange = useCallback(
    (checkpoint: ActiveWorkoutCheckpoint | null) => {
      setAppState((prev) => {
        const cur = prev.activeWorkout;
        if (!checkpoint) {
          return cur === null ? prev : { ...prev, activeWorkout: null };
        }
        if (
          cur &&
          cur.dayId === checkpoint.dayId &&
          cur.sessionType === checkpoint.sessionType &&
          (cur.targetDateKey ?? null) === (checkpoint.targetDateKey ?? null) &&
          cur.scheduleMode === checkpoint.scheduleMode &&
          cur.facialTightSide === checkpoint.facialTightSide &&
          cur.overloadBonusSeconds === checkpoint.overloadBonusSeconds &&
          cur.segmentId === checkpoint.segmentId &&
          cur.currentSegmentIndex === checkpoint.currentSegmentIndex &&
          cur.phase === checkpoint.phase &&
          cur.remainingSeconds === checkpoint.remainingSeconds &&
          cur.phaseTotalSeconds === checkpoint.phaseTotalSeconds &&
          cur.elapsedWorkoutSeconds === checkpoint.elapsedWorkoutSeconds
        ) {
          return prev;
        }
        return { ...prev, activeWorkout: checkpoint };
      });
    },
    []
  );

  const handleDiscardActiveWorkout = useCallback(() => {
    setAppState((prev) =>
      prev.activeWorkout ? { ...prev, activeWorkout: null } : prev
    );
    setPlayerTargetDate(null);
  }, []);

  const handleToggleHabit = useCallback((dateKey: string, habitId: string) => {
    setAppState((prev) => {
      const current = prev.habitsByDate[dateKey] ?? [];
      const exists = current.includes(habitId);
      const nextList = exists
        ? current.filter((id) => id !== habitId)
        : [...current, habitId];
      return {
        ...prev,
        habitsByDate: {
          ...prev.habitsByDate,
          [dateKey]: nextList,
        },
      };
    });
  }, []);

  const handleSaveCustomYoutubeUrl = useCallback(
    (exerciseId: string, rawUrl: string) => {
      setAppState((prev) => ({
        ...prev,
        customYoutubeUrls: {
          ...prev.customYoutubeUrls,
          [exerciseId]: rawUrl,
        },
      }));
    },
    []
  );

  const handleRemoveCustomYoutubeUrl = useCallback((exerciseId: string) => {
    setAppState((prev) => {
      const nextMap = { ...prev.customYoutubeUrls };
      delete nextMap[exerciseId];
      return { ...prev, customYoutubeUrls: nextMap };
    });
  }, []);

  const handleUpdateFacialSide = useCallback((side: FacialTightSide) => {
    // Changing body-side personalization rebuilds segments, so old coordinates are stale.
    setAppState((prev) =>
      prev.facialTightSide === side
        ? prev
        : {
            ...prev,
            facialTightSide: side,
            activeWorkout: null,
          }
    );
  }, []);

  const handleUpdateScheduleMode = useCallback((mode: ScheduleMode) => {
    setAppState((prev) =>
      prev.scheduleMode === mode
        ? prev
        : {
            ...prev,
            scheduleMode: mode,
            activeWorkout: null,
          }
    );
    setPlayerDayId(getTodayDayId());
    setPlayerSessionType(
      getTimeAwareContext(new Date(), mode).highlightedSession
    );
    setPlayerTargetDate(null);
  }, []);

  const handleUpdateOverload = useCallback((bonusSeconds: number) => {
    // Overload changes hold durations inside segments; discard stale checkpoint.
    const clamped = Math.max(0, Math.min(30, bonusSeconds));
    setAppState((prev) =>
      prev.overloadBonusSeconds === clamped
        ? prev
        : {
            ...prev,
            overloadBonusSeconds: clamped,
            activeWorkout: null,
          }
    );
  }, []);

  const handleAddBodyMetric = useCallback(
    (entry: Omit<BodyMetricEntry, 'id'>) => {
      const newEntry: BodyMetricEntry = {
        ...entry,
        id: `m-${Date.now()}`,
      };
      setAppState((prev) => ({
        ...prev,
        bodyMetrics: [...prev.bodyMetrics, newEntry],
      }));
    },
    []
  );

  const handleDeleteBodyMetric = useCallback((id: string) => {
    setAppState((prev) => ({
      ...prev,
      bodyMetrics: prev.bodyMetrics.filter((m) => m.id !== id),
    }));
  }, []);

  const handleUpdateRkcRecord = useCallback((seconds: number) => {
    setAppState((prev) => ({ ...prev, rkcMaxHoldBestSeconds: seconds }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setAppState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleToggleVoice = useCallback(() => {
    setAppState((prev) => ({ ...prev, voiceEnabled: !prev.voiceEnabled }));
  }, []);

  const handleImportState = useCallback((imported: ShadowPtState) => {
    const restored = imported.activeWorkout
      ? restoreActiveWorkout(imported.activeWorkout)
      : null;
    const next: ShadowPtState = {
      ...imported,
      activeWorkout: restored ? imported.activeWorkout : null,
    };
    setAppState(next);
    setPlayerSessionType(
      getTimeAwareContext(new Date(), imported.scheduleMode).highlightedSession
    );
    if (restored && next.activeWorkout) {
      setPlayerDayId(next.activeWorkout.dayId);
      setPlayerSessionType(next.activeWorkout.sessionType);
      setPlayerTargetDate(next.activeWorkout.targetDateKey ?? null);
    } else {
      setPlayerTargetDate(null);
    }
  }, []);

  const handleUpdateProfile = useCallback(
    (profile: {
      heightCm: number;
      startWeightKg: number;
      programStartDate: string;
    }) => {
      setAppState((prev) => ({ ...prev, ...profile }));
    },
    []
  );

  const handleSessionCompleted = useCallback(
    (
      dayId: DayId,
      sessionType: SessionType,
      totalSeconds: number,
      forDateKey?: string
    ) => {
      const todayKey = getDateKey(new Date());
      // Past target => makeup credited to the missed date. Future target => advance
      // session credited to that future date (isMakeup stays false, explicitly).
      const isPastTarget = Boolean(forDateKey && forDateKey < todayKey);
      const isTargeted = Boolean(forDateKey && forDateKey !== todayKey);
      const effectiveDate = forDateKey ?? todayKey;
      setAppState((prev) => {
        const existing = prev.completedSessions.find(
          (s) =>
            (s.forDate ?? s.date) === effectiveDate &&
            logSatisfiesSession(s, sessionType, prev.scheduleMode)
        );
        return {
          ...prev,
          activeWorkout: null,
          completedSessions: upsertCompletedSession(prev.completedSessions, {
            id: `sess-${Date.now()}`,
            date: todayKey,
            ...(isTargeted
              ? {
                  forDate: forDateKey as string,
                  // Replaying an already credited day keeps its original nature.
                  isMakeup: existing ? existing.isMakeup === true : isPastTarget,
                }
              : {}),
            dayId,
            sessionType,
            scheduleMode: prev.scheduleMode,
            completedAt: new Date().toISOString(),
            totalSeconds,
            overloadBonus: prev.overloadBonusSeconds,
          }),
        };
      });
    },
    []
  );

  const navTo = useCallback(
    (tab: NavTab) => {
      if (
        activeTab === 'workout' &&
        tab !== 'workout' &&
        !appState.activeWorkout
      ) {
        // Leaving after completion/idle resets any finished makeup context.
        // An in-progress session keeps its makeup/advance target for resume.
        setPlayerTargetDate(null);
      }
      setActiveTab(tab);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeTab, appState.activeWorkout]
  );

  if (captureSpec) {
    return (
      <div className="w-screen h-screen bg-[#09101C] overflow-hidden">
        <Pose3DCanvas
          key={`${captureSpec.poseKey}-${captureSpec.phase}-${captureSpec.yaw ?? 'd'}-${captureSpec.pitch ?? 'd'}`}
          poseKey={captureSpec.poseKey}
          initialPhaseIndex={captureSpec.phase}
          initialYaw={captureSpec.yaw}
          initialPitch={captureSpec.pitch}
          autoPlay={false}
          hideControls
          className="w-full h-full rounded-none border-0"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#0B101D] border-r border-[#1F2937] z-30">
        <div className="px-6 py-6 border-b border-[#1F2937]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold tracking-wide text-slate-50 leading-none">
                SHADOW PT
              </p>
              <p className="text-[11px] text-slate-400 mt-1 truncate">
                Isometric Calisthenics
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-[#090D16]'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-6 py-5 border-t border-[#1F2937] space-y-1 text-xs text-slate-400">
          <p className="font-semibold text-slate-300">Khung giờ rảnh mỗi ngày</p>
          {appState.scheduleMode === 'single' ? (
            <>
              <p className="tabular-nums">Buổi tối tổng hợp: 18:00 – 20:00</p>
              <p className="text-slate-500">1 buổi/ngày (Sáng + Tối gộp)</p>
            </>
          ) : (
            <>
              <p className="tabular-nums">Ca Sáng: 06:00 – 08:00</p>
              <p className="tabular-nums">Ca Tối: 18:00 – 20:00</p>
            </>
          )}
        </div>
      </aside>

      {/* Mobile Non-Sticky Compact Brand Header */}
      <header className="lg:hidden px-4 py-3 border-b border-[#1F2937] bg-[#0B101D] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Dumbbell className="w-4 h-4" />
          </div>
          <span className="font-display text-2xl font-bold tracking-wide text-slate-50 whitespace-nowrap">
            SHADOW PT
          </span>
        </div>
        <span className="text-xs font-mono text-emerald-400 tabular-nums whitespace-nowrap shrink-0">
          Tăng tiến +{appState.overloadBonusSeconds}s
        </span>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-12">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'today' && (
                <TodayDashboard
                  appState={appState}
                  onStartSession={handleStartSession}
                  onToggleHabit={handleToggleHabit}
                  onOpenVideo={setVideoModalExercise}
                  onGoToSchedule={() => navTo('schedule')}
                  onGoToKnowledge={() => navTo('knowledge')}
                  onGoToProgress={() => navTo('progress')}
                  onDiscardActiveWorkout={handleDiscardActiveWorkout}
                />
              )}

              {activeTab === 'workout' && (
                <WorkoutPlayer
                  key={`${playerDayId}-${playerSessionType}-${playerTargetDate ?? 'today'}-${appState.scheduleMode}-${appState.facialTightSide}-${appState.overloadBonusSeconds}`}
                  selectedDayId={playerDayId}
                  selectedSessionType={playerSessionType}
                  targetDateKey={playerTargetDate}
                  appState={appState}
                  onSelectSession={handleSelectPlayerSession}
                  onToggleSound={handleToggleSound}
                  onToggleVoice={handleToggleVoice}
                  onOpenVideo={setVideoModalExercise}
                  onSessionCompleted={handleSessionCompleted}
                  onCheckpointChange={handleWorkoutCheckpointChange}
                  onBackToToday={() => {
                    setPlayerTargetDate(null);
                    navTo('today');
                  }}
                />
              )}

              {activeTab === 'schedule' && (
                <ScheduleRoadmap
                  appState={appState}
                  onStartSession={handleStartSession}
                  onOpenVideo={setVideoModalExercise}
                />
              )}

              {activeTab === 'knowledge' && <KnowledgeHub />}

              {activeTab === 'progress' && (
                <ProgressSettings
                  appState={appState}
                  onUpdateScheduleMode={handleUpdateScheduleMode}
                  onUpdateFacialSide={handleUpdateFacialSide}
                  onUpdateOverload={handleUpdateOverload}
                  onAddBodyMetric={handleAddBodyMetric}
                  onDeleteBodyMetric={handleDeleteBodyMetric}
                  onUpdateRkcRecord={handleUpdateRkcRecord}
                  onImportState={handleImportState}
                  onToggleSound={handleToggleSound}
                  onToggleVoice={handleToggleVoice}
                  onUpdateProfile={handleUpdateProfile}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (5 tabs, safe-area aware) */}
      <nav
        aria-label="Điều hướng di động"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B101D]/95 backdrop-blur-md border-t border-[#1F2937] grid grid-cols-5 items-stretch"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navTo(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`h-16 min-h-[56px] min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap leading-tight">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Smart Video Guide Modal */}
      <VideoGuideModal
        key={videoModalExercise?.id ?? 'closed'}
        exercise={videoModalExercise}
        savedCustomUrl={
          videoModalExercise
            ? appState.customYoutubeUrls[videoModalExercise.id] ?? ''
            : ''
        }
        onSaveCustomUrl={handleSaveCustomYoutubeUrl}
        onRemoveCustomUrl={handleRemoveCustomYoutubeUrl}
        onClose={handleCloseVideo}
      />
    </div>
  );
}
