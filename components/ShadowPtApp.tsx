'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Timer,
  CalendarDays,
  BarChart3,
  Dumbbell,
} from 'lucide-react';
import type {
  BodyMetricEntry,
  DayId,
  ExerciseItem,
  FacialTightSide,
  NavTab,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import {
  getDefaultShadowPtState,
  loadShadowPtState,
  saveShadowPtState,
} from '@/lib/storage';
import {
  getDateKey,
  getTimeAwareContext,
  getTodayDayId,
} from '@/lib/scheduleLogic';
import { TodayDashboard } from './TodayDashboard';
import { WorkoutPlayer } from './WorkoutPlayer';
import { ScheduleRoadmap } from './ScheduleRoadmap';
import { ProgressSettings } from './ProgressSettings';
import { VideoGuideModal } from './VideoGuideModal';

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: typeof Flame }[] = [
  { id: 'today', label: 'Hôm nay', shortLabel: 'Hôm nay', icon: Flame },
  { id: 'workout', label: 'Tập ngay', shortLabel: 'Tập ngay', icon: Timer },
  { id: 'schedule', label: 'Lộ trình', shortLabel: 'Lộ trình', icon: CalendarDays },
  { id: 'progress', label: 'Tiến độ & Cài đặt', shortLabel: 'Tiến độ', icon: BarChart3 },
];

export function ShadowPtApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [appState, setAppState] = useState<ShadowPtState>(getDefaultShadowPtState);
  const [hydrated, setHydrated] = useState(false);

  const [playerDayId, setPlayerDayId] = useState<DayId>(1);
  const [playerSessionType, setPlayerSessionType] = useState<SessionType>('morning');

  const [videoModalExercise, setVideoModalExercise] =
    useState<ExerciseItem | null>(null);

  // Hydrate persistent state and client time defaults asynchronously after mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const loaded = loadShadowPtState();
      setAppState(loaded);
      setPlayerDayId(getTodayDayId());
      setPlayerSessionType(getTimeAwareContext().highlightedSession);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist every update to localStorage once hydrated
  useEffect(() => {
    if (!hydrated) return;
    saveShadowPtState(appState);
  }, [appState, hydrated]);

  const handleStartSession = useCallback(
    (dayId: DayId, sessionType: SessionType) => {
      setPlayerDayId(dayId);
      setPlayerSessionType(sessionType);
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
    },
    []
  );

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
    setAppState((prev) => ({ ...prev, facialTightSide: side }));
  }, []);

  const handleUpdateOverload = useCallback((bonusSeconds: number) => {
    setAppState((prev) => ({
      ...prev,
      overloadBonusSeconds: Math.max(0, Math.min(30, bonusSeconds)),
    }));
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

  const handleSessionCompleted = useCallback(
    (dayId: DayId, sessionType: SessionType, totalSeconds: number) => {
      const dateKey = getDateKey(new Date());
      setAppState((prev) => ({
        ...prev,
        completedSessions: [
          ...prev.completedSessions,
          {
            id: `sess-${Date.now()}`,
            date: dateKey,
            dayId,
            sessionType,
            completedAt: new Date().toISOString(),
            totalSeconds,
            overloadBonus: prev.overloadBonusSeconds,
          },
        ],
      }));
    },
    []
  );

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
                onClick={() => setActiveTab(item.id)}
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
          <p className="tabular-nums">Ca Sáng: 06:00 – 08:00</p>
          <p className="tabular-nums">Ca Tối: 18:00 – 20:00</p>
        </div>
      </aside>

      {/* Mobile Non-Sticky Compact Brand Header (keeps fixed surface under 15% cap) */}
      <header className="lg:hidden px-4 py-3.5 border-b border-[#1F2937] bg-[#0B101D] flex items-center justify-between gap-4">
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
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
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
                  onGoToSchedule={() => setActiveTab('schedule')}
                />
              )}

              {activeTab === 'workout' && (
                <WorkoutPlayer
                  key={`${playerDayId}-${playerSessionType}-${appState.facialTightSide}-${appState.overloadBonusSeconds}`}
                  selectedDayId={playerDayId}
                  selectedSessionType={playerSessionType}
                  appState={appState}
                  onSelectSession={handleSelectPlayerSession}
                  onToggleSound={handleToggleSound}
                  onToggleVoice={handleToggleVoice}
                  onOpenVideo={setVideoModalExercise}
                  onSessionCompleted={handleSessionCompleted}
                  onBackToToday={() => setActiveTab('today')}
                />
              )}

              {activeTab === 'schedule' && (
                <ScheduleRoadmap
                  appState={appState}
                  onStartSession={handleStartSession}
                  onOpenVideo={setVideoModalExercise}
                />
              )}

              {activeTab === 'progress' && (
                <ProgressSettings
                  appState={appState}
                  onUpdateFacialSide={handleUpdateFacialSide}
                  onUpdateOverload={handleUpdateOverload}
                  onAddBodyMetric={handleAddBodyMetric}
                  onDeleteBodyMetric={handleDeleteBodyMetric}
                  onUpdateRkcRecord={handleUpdateRkcRecord}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (64px = 7.6% of 844px mobile viewport) */}
      <nav
        aria-label="Điều hướng di động"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#0B101D]/95 backdrop-blur-md border-t border-[#1F2937] grid grid-cols-4 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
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
        onClose={() => setVideoModalExercise(null)}
      />
    </div>
  );
}
