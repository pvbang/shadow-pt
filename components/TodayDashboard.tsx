'use client';

import React from 'react';
import {
  Play,
  Sun,
  Moon,
  Clock,
  Check,
  Flame,
  TrendingUp,
  ChevronRight,
  Video,
} from 'lucide-react';
import type {
  DayId,
  ExerciseItem,
  SessionPlan,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import { DAILY_HABITS } from '@/lib/workoutData';
import {
  calculateStreak,
  estimateSessionDurationSeconds,
  formatCountdownHms,
  getDateKey,
  getDayPlan,
  getFacialDynamicDirective,
  getPersonalizedExercise,
  getTimeAwareContext,
  getTodayDayId,
} from '@/lib/scheduleLogic';
import { useClientNowMs } from '@/lib/useClientNow';

interface TodayDashboardProps {
  appState: ShadowPtState;
  onStartSession: (dayId: DayId, sessionType: SessionType) => void;
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onOpenVideo: (exercise: ExerciseItem) => void;
  onGoToSchedule: () => void;
}

export function TodayDashboard({
  appState,
  onStartSession,
  onToggleHabit,
  onOpenVideo,
  onGoToSchedule,
}: TodayDashboardProps) {
  const nowMs = useClientNowMs();
  const now = nowMs !== null ? new Date(nowMs) : null;

  const effectiveNow = now ?? new Date(2026, 0, 1, 7, 0, 0);
  const todayDayId = getTodayDayId(effectiveNow);
  const todayKey = getDateKey(effectiveNow);
  const todayPlan = getDayPlan(todayDayId);
  const timeCtx = getTimeAwareContext(effectiveNow);

  const primaryType: SessionType = timeCtx.highlightedSession;
  const secondaryType: SessionType = primaryType === 'morning' ? 'evening' : 'morning';
  const primarySession: SessionPlan =
    primaryType === 'morning' ? todayPlan.morning : todayPlan.evening;
  const secondarySession: SessionPlan =
    secondaryType === 'morning' ? todayPlan.morning : todayPlan.evening;

  const isCompletedToday = (type: SessionType) =>
    now !== null &&
    appState.completedSessions.some(
      (s) => s.date === todayKey && s.sessionType === type
    );

  const completedHabits = now ? appState.habitsByDate[todayKey] ?? [] : [];
  const habitCount = completedHabits.length;
  const streak = now ? calculateStreak(appState.completedSessions, todayKey) : 0;
  const totalMorning = appState.completedSessions.filter(
    (s) => s.sessionType === 'morning'
  ).length;
  const totalEvening = appState.completedSessions.filter(
    (s) => s.sessionType === 'evening'
  ).length;

  const primaryEstMin = Math.max(
    1,
    Math.round(
      estimateSessionDurationSeconds(
        primarySession.exercises,
        appState.overloadBonusSeconds
      ) / 60
    )
  );
  const secondaryEstMin = Math.max(
    1,
    Math.round(
      estimateSessionDurationSeconds(
        secondarySession.exercises,
        appState.overloadBonusSeconds
      ) / 60
    )
  );

  const facialDirective = getFacialDynamicDirective(appState.facialTightSide);

  const formattedClock = now
    ? now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '--:--';

  const formattedDate = now
    ? now.toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'Hôm nay';

  return (
    <div className="space-y-8">
      {/* Top Context Greeting & Clock */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1F2937] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-400">
            <span className="capitalize">{formattedDate}</span>
            <span className="mx-1.5 text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>{todayPlan.theme}</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 text-balance">
            {timeCtx.headline}
          </h1>
        </div>
        <div className="flex items-baseline gap-3 shrink-0">
          <span className="text-xs text-slate-400">Giờ hiện tại</span>
          <span className="font-mono text-2xl font-bold text-slate-100 tabular-nums">
            {formattedClock}
          </span>
        </div>
      </header>

      {/* Primary Focal Anchor: Time-Aware Highlighted Session */}
      <section aria-label="Buổi tập ưu tiên hiện tại">
        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-6 lg:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Info & Action */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium">
                <span
                  className={
                    primaryType === 'morning'
                      ? 'text-emerald-400 font-semibold'
                      : 'text-amber-400 font-semibold'
                  }
                >
                  {primaryType === 'morning' ? 'CA SÁNG NỔI BẬT' : 'CA TỐI NỔI BẬT'}
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-300 tabular-nums">
                  Khung giờ {primarySession.timeWindow}
                </span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-400 tabular-nums">
                  ~{primaryEstMin} phút
                </span>
                {appState.overloadBonusSeconds > 0 && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-emerald-400 font-mono tabular-nums">
                      Tăng tiến +{appState.overloadBonusSeconds}s
                    </span>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  {primaryType === 'morning' ? (
                    <Sun className="w-6 h-6 text-emerald-400 shrink-0" />
                  ) : (
                    <Moon className="w-6 h-6 text-amber-400 shrink-0" />
                  )}
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 text-balance">
                    {primarySession.title}
                  </h2>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                  {primarySession.summary}
                </p>
              </div>

              {/* Countdown Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 px-4 rounded-xl bg-[#090D16] border border-[#1F2937]">
                <div className="flex items-center gap-2.5 text-sm">
                  <Clock
                    className={`w-4 h-4 shrink-0 ${
                      timeCtx.isInsideIdealWindow
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  />
                  <span className="text-slate-300">{timeCtx.countdownLabel}</span>
                </div>
                <span
                  className={`font-mono text-lg font-bold tabular-nums ${
                    timeCtx.isInsideIdealWindow
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {now ? formatCountdownHms(timeCtx.secondsToTarget) : '--:--:--'}
                </span>
              </div>

              {/* Primary CTA */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartSession(todayDayId, primaryType)}
                  className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isCompletedToday(primaryType)
                      ? 'Tập lại buổi này'
                      : 'Bắt đầu tập ngay'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onGoToSchedule}
                  className="w-full sm:w-auto min-h-[48px] px-4 py-3 rounded-xl bg-transparent hover:bg-slate-800/70 border border-[#1F2937] text-slate-300 font-medium text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Xem chi tiết lộ trình</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                {isCompletedToday(primaryType) && (
                  <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    Đã hoàn thành hôm nay
                  </span>
                )}
              </div>
            </div>

            {/* Right Exercise Quick Queue */}
            <div className="lg:col-span-5 lg:border-l lg:border-[#1F2937] lg:pl-7 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-400">
                  Danh sách bài tập ({primarySession.exercises.length} bài)
                </h3>
                <span className="text-xs text-slate-500">Không dụng cụ</span>
              </div>
              <ul className="divide-y divide-[#1F2937]">
                {primarySession.exercises.map((rawEx, idx) => {
                  const ex = getPersonalizedExercise(
                    rawEx,
                    appState.facialTightSide,
                    appState.overloadBonusSeconds
                  );
                  return (
                    <li
                      key={`${ex.id}-${idx}`}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-100 truncate">
                          {idx + 1}. {ex.nameVi}
                        </p>
                        <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                          {ex.sets} hiệp × {ex.holdSeconds}s
                          {ex.perSide ? '/tay' : ''} · Nghỉ {ex.restSeconds}s
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenVideo(ex)}
                        aria-label={`Xem video hướng dẫn ${ex.nameVi}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 transition-colors shrink-0 cursor-pointer"
                      >
                        <Video className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Row: 3 Key Metrics + Other Session Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Compact Key Stats */}
        <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-[#1F2937] p-5 flex flex-col justify-between gap-5">
          <div className="grid grid-cols-3 gap-4 divide-x divide-[#1F2937]">
            <div>
              <p className="text-xs text-slate-400">Chuỗi ngày</p>
              <p className="font-display text-3xl font-bold text-emerald-400 tabular-nums mt-1 inline-flex items-baseline gap-1">
                {streak}
                <span className="text-xs font-sans font-normal text-slate-400">
                  ngày
                </span>
              </p>
            </div>
            <div className="pl-4">
              <p className="text-xs text-slate-400">Sáng / Tối</p>
              <p className="font-display text-3xl font-bold text-slate-100 tabular-nums mt-1">
                {totalMorning}
                <span className="text-slate-600 mx-1">/</span>
                {totalEvening}
              </p>
            </div>
            <div className="pl-4">
              <p className="text-xs text-slate-400">Tăng tiến</p>
              <p className="font-display text-3xl font-bold text-amber-400 tabular-nums mt-1">
                +{appState.overloadBonusSeconds}s
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1F2937] space-y-1">
            <p className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Chiến thuật lệch mặt đang áp dụng</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {facialDirective.shortSummary}
            </p>
          </div>
        </div>

        {/* Other Session of Today */}
        <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-[#1F2937] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {secondaryType === 'morning' ? (
                <Sun className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>
                {secondaryType === 'morning' ? 'Ca Sáng hôm nay' : 'Ca Tối hôm nay'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{secondarySession.timeWindow}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">~{secondaryEstMin} phút</span>
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-100 text-balance">
              {secondarySession.title}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {secondarySession.summary}
            </p>
            {isCompletedToday(secondaryType) && (
              <p className="text-xs font-medium text-emerald-400 pt-1">
                Đã hoàn thành buổi này hôm nay
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onStartSession(todayDayId, secondaryType)}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 text-emerald-400" />
            <span>Tập ca này</span>
          </button>
        </div>
      </section>

      {/* Daily Shadow Habits Checklist */}
      <section aria-labelledby="habits-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="habits-heading"
              className="font-display text-2xl font-bold text-slate-50 flex items-center gap-2"
            >
              <Flame className="w-5 h-5 text-amber-400" />
              <span>Checklist Thói Quen Tà Đạo Hằng Ngày</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Thực hiện đủ 6 nguyên tắc để giảm mỡ bụng tối đa và ngăn lệch mặt quay lại.
            </p>
          </div>
          <div className="text-sm font-mono font-bold tabular-nums text-emerald-400">
            {habitCount}/{DAILY_HABITS.length} hoàn thành
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="h-1.5 w-full rounded-full bg-[#111827] overflow-hidden border border-[#1F2937]">
          <div
            className="h-full bg-emerald-500 transition-transform duration-300 origin-left"
            style={{
              transform: `scaleX(${habitCount / DAILY_HABITS.length})`,
            }}
          />
        </div>

        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] divide-y divide-[#1F2937]">
          {DAILY_HABITS.map((habit) => {
            const checked = completedHabits.includes(habit.id);
            return (
              <button
                key={habit.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleHabit(todayKey, habit.id)}
                className="w-full min-h-[56px] px-5 py-3.5 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-emerald-500 border-emerald-500 text-[#090D16]'
                        : 'bg-[#090D16] border-slate-600 text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold transition-colors ${
                        checked ? 'text-slate-400 line-through' : 'text-slate-100'
                      }`}
                    >
                      {habit.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {habit.detail}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap shrink-0 hidden sm:inline">
                  {habit.category}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
