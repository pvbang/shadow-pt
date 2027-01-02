'use client';

import React, { useMemo } from 'react';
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
  BookOpen,
  Salad,
  Footprints,
  BedDouble,
  AlertTriangle,
  RotateCcw,
  Lightbulb,
  Database,
} from 'lucide-react';
import type {
  DayId,
  ExerciseItem,
  SessionPlan,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import { getDailyHabits } from '@/lib/workoutData';
import {
  calculateBmi,
  calculateStreak,
  estimateSessionMinutes,
  formatCountdownHms,
  formatExerciseDose,
  getDateKey,
  getDayPlan,
  getEffectiveSessionDateKey,
  getFacialDynamicDirective,
  getPersonalizedExercise,
  getProteinTargetGrams,
  formatSideLabel,
  formatTimerMmSs,
  getSessionPlan,
  getTimeAwareContext,
  getTodayDayId,
} from '@/lib/scheduleLogic';
import { restoreActiveWorkout } from '@/lib/workoutEngine';
import {
  formatDayMonth,
  getTodayMakeupBanner,
  logSatisfiesSession,
} from '@/lib/progressCalendar';
import { DAILY_TIPS } from '@/lib/knowledgeData';
import { getLastBackupAt, shouldRemindBackup } from '@/lib/storage';
import { useClientNowMs } from '@/lib/useClientNow';

interface TodayDashboardProps {
  appState: ShadowPtState;
  onStartSession: (dayId: DayId, sessionType: SessionType, forDateKey?: string) => void;
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onOpenVideo: (exercise: ExerciseItem) => void;
  onGoToSchedule: () => void;
  onGoToKnowledge: () => void;
  onGoToProgress: () => void;
  onDiscardActiveWorkout: () => void;
}

export function TodayDashboard({
  appState,
  onStartSession,
  onToggleHabit,
  onOpenVideo,
  onGoToSchedule,
  onGoToKnowledge,
  onGoToProgress,
  onDiscardActiveWorkout,
}: TodayDashboardProps) {
  const nowMs = useClientNowMs();
  const now = nowMs !== null ? new Date(nowMs) : null;

  const effectiveNow = now ?? new Date(2026, 0, 1, 7, 0, 0);
  const todayDayId = getTodayDayId(effectiveNow);
  const todayKey = getDateKey(effectiveNow);
  const todayPlan = getDayPlan(todayDayId);
  const scheduleMode = appState.scheduleMode;
  const singleMode = scheduleMode === 'single';
  const timeCtx = getTimeAwareContext(effectiveNow, scheduleMode);

  const primaryType: SessionType = singleMode
    ? 'evening'
    : timeCtx.highlightedSession;
  const secondaryType: SessionType = primaryType === 'morning' ? 'evening' : 'morning';
  const primarySession: SessionPlan = getSessionPlan(
    todayDayId,
    primaryType,
    scheduleMode
  );
  const secondarySession: SessionPlan = getSessionPlan(
    todayDayId,
    secondaryType,
    scheduleMode
  );

  const isCompletedToday = (type: SessionType) =>
    now !== null &&
    appState.completedSessions.some(
      (s) =>
        getEffectiveSessionDateKey(s) === todayKey &&
        logSatisfiesSession(s, type, scheduleMode)
    );

  const completedHabits = now ? appState.habitsByDate[todayKey] ?? [] : [];
  const habitCount = completedHabits.length;
  const streak = now ? calculateStreak(appState.completedSessions, todayKey) : 0;
  const totalCompleted = appState.completedSessions.length;
  const totalMorning = appState.completedSessions.filter((s) =>
    logSatisfiesSession(s, 'morning', 'split')
  ).length;
  const totalEvening = appState.completedSessions.filter((s) =>
    logSatisfiesSession(s, 'evening', 'split')
  ).length;

  const primaryEstMin = estimateSessionMinutes(
    primarySession,
    appState.overloadBonusSeconds
  );
  const secondaryEstMin = estimateSessionMinutes(
    secondarySession,
    appState.overloadBonusSeconds
  );

  const facialDirective = getFacialDynamicDirective(appState.facialTightSide);
  const dailyHabits = getDailyHabits(appState.facialTightSide, appState.scheduleMode);
  const lastBackupAt = nowMs !== null ? getLastBackupAt() : null;
  const backupReminder = nowMs !== null && shouldRemindBackup(lastBackupAt, nowMs);

  const sortedMetrics = [...appState.bodyMetrics].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const currentWeightKg = sortedMetrics.length
    ? sortedMetrics[sortedMetrics.length - 1].weightKg
    : appState.startWeightKg;
  const heightCm = appState.heightCm;
  const bmi = calculateBmi(heightCm, currentWeightKg);
  const proteinTarget = getProteinTargetGrams(currentWeightKg);

  const makeupBanner = now
    ? getTodayMakeupBanner(
        appState.programStartDate || todayKey,
        todayKey,
        appState.completedSessions,
        scheduleMode
      )
    : null;

  const resumeWorkout = useMemo(
    () =>
      appState.activeWorkout
        ? restoreActiveWorkout(appState.activeWorkout)
        : null,
    [appState.activeWorkout]
  );
  const resumeCheckpoint = resumeWorkout ? appState.activeWorkout : null;

  const tipIndex = (() => {
    const start = new Date(effectiveNow.getFullYear(), 0, 0);
    const dayOfYear = Math.floor(
      (effectiveNow.getTime() - start.getTime()) / 86400000
    );
    return Math.abs(dayOfYear) % DAILY_TIPS.length;
  })();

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
    <div className="space-y-6 sm:space-y-8">
      {/* Top Context Greeting & Clock */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#1F2937] pb-5">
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

      {/* In-progress workout resume card */}
      {resumeWorkout && resumeCheckpoint && (
        <section
          aria-label="Tiếp tục buổi tập đang dở"
          data-testid="resume-workout-card"
          className="rounded-2xl bg-emerald-500/10 border border-emerald-500/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-emerald-200">
                Buổi tập đang dở — tiếp tục đúng chỗ anh đang dừng
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong>{getDayPlan(resumeCheckpoint.dayId).dayName}</strong> ·{' '}
                <strong>{resumeWorkout.segment.exercise.nameVi}</strong>
                {resumeWorkout.segment.side
                  ? ` — ${formatSideLabel(
                      resumeWorkout.segment.exercise,
                      resumeWorkout.segment.side
                    )}`
                  : ''}{' '}
                · Hiệp {resumeWorkout.segment.setNumber}/
                {resumeWorkout.segment.totalSets} ·{' '}
                {resumeCheckpoint.phase === 'rest'
                  ? 'đang nghỉ'
                  : resumeCheckpoint.phase === 'prepare'
                  ? 'đang chuẩn bị'
                  : 'đang giữ'}
                , còn{' '}
                <strong className="tabular-nums">
                  {formatTimerMmSs(resumeCheckpoint.remainingSeconds)}
                </strong>
                {resumeCheckpoint.targetDateKey
                  ? ` · cho ngày ${formatDayMonth(resumeCheckpoint.targetDateKey)}`
                  : ''}
              </p>
              <p className="text-[11px] text-slate-400">
                Tiến độ trong buổi được lưu tự động khi anh chuyển tab hoặc khóa máy.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onStartSession(
                  resumeCheckpoint.dayId,
                  resumeCheckpoint.sessionType,
                  resumeCheckpoint.targetDateKey
                )
              }
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Tiếp tục buổi tập</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  typeof window === 'undefined' ||
                  window.confirm('Bỏ tiến độ buổi tập đang dở và bắt đầu lại từ đầu?')
                ) {
                  onDiscardActiveWorkout();
                }
              }}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-transparent hover:bg-slate-800/70 border border-[#1F2937] text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Bỏ buổi đang dở
            </button>
          </div>
        </section>
      )}

      {/* Backup reminder: localStorage is device-local; changing phones requires a backup code/file */}
      {backupReminder && (
        <section
          aria-label="Nhắc sao lưu tiến độ"
          className="rounded-2xl bg-sky-500/10 border border-sky-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-300 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-sky-100">
                Sao lưu tiến độ để đổi điện thoại không mất dữ liệu
              </p>
              <p className="text-xs text-sky-100/75 leading-relaxed">
                {lastBackupAt
                  ? 'Lần sao lưu gần nhất đã quá 7 ngày. Tạo mã sao lưu mới hoặc lưu tệp JSON vào Google Drive / Ghi chú.'
                  : 'Tiến độ đang lưu trên máy này. Hãy tạo mã sao lưu (SPT1...) hoặc tệp JSON và cất vào Google Drive / Ghi chú / Zalo để khôi phục khi đổi máy.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToProgress}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
          >
            <span>Sao lưu ngay</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Makeup reminder banner (missed recent session or soft reset) */}
      {makeupBanner && makeupBanner.kind === 'makeup' && (
        <section
          aria-label="Nhắc tập bù"
          className="rounded-2xl bg-amber-500/10 border border-amber-500/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-amber-200">
                Bạn lỡ{' '}
                {scheduleMode === 'single'
                  ? 'buổi tối tổng hợp'
                  : makeupBanner.item.sessionType === 'morning'
                  ? 'Ca Sáng'
                  : 'Ca Tối'}{' '}
                {makeupBanner.item.dayName} ({makeupBanner.item.daysLate} ngày trước)
                {makeupBanner.pendingCount > 1
                  ? ` · còn ${makeupBanner.pendingCount} buổi chờ bù`
                  : ''}
              </p>
              <p className="text-xs text-amber-100/80 leading-relaxed">
                {makeupBanner.item.ruleText}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onStartSession(
                makeupBanner.item.dayId,
                makeupBanner.item.sessionType,
                makeupBanner.item.dateKey
              )
            }
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Tập bù buổi này</span>
          </button>
        </section>
      )}

      {makeupBanner && makeupBanner.kind === 'soft_reset' && (
        <section
          aria-label="Đề xuất reset mềm"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/30 p-4 sm:p-5 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-rose-200">
              Đã lỡ {makeupBanner.consecutiveMissedDays} ngày liên tiếp — không cần tập bù dồn
            </p>
            <p className="text-xs text-rose-100/80 leading-relaxed">
              Quy tắc: bỏ phần buổi cũ, quay lại đúng lịch hôm nay. Vào Cài đặt
              đặt Tăng tiến về +0s trong 2 tuần đầu để cơ làm quen lại, sau đó
              mới nâng +5s.
            </p>
          </div>
        </section>
      )}

      {/* Primary Focal Anchor: Time-Aware Highlighted Session */}
      <section aria-label="Buổi tập ưu tiên hiện tại">
        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 sm:p-6 lg:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Info & Action */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium">
                <span
                  className={
                    primaryType === 'morning'
                      ? 'text-emerald-400 font-semibold'
                      : 'text-amber-400 font-semibold'
                  }
                >
                  {singleMode
                    ? 'BUỔI TỐI TỔNG HỢP'
                    : primaryType === 'morning'
                    ? 'CA SÁNG NỔI BẬT'
                    : 'CA TỐI NỔI BẬT'}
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
                  ~{primaryEstMin} phút (gồm khởi động + hạ nhiệt)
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
                  <span>Lịch 30 ngày &amp; chi tiết</span>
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
                        <p className="text-xs text-slate-400 tabular-nums mt-0.5 leading-relaxed">
                          {formatExerciseDose(ex)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenVideo(ex)}
                        aria-label={`Xem video hướng dẫn ${ex.nameVi}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 transition-colors shrink-0 cursor-pointer"
                      >
                        <Video className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Mỗi bài đều có sẵn video hướng dẫn đã chọn lọc — bấm biểu tượng
                video để xem ngay trong app.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Row: Key Metrics + Other Session */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Compact Key Stats */}
        <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-[#1F2937] p-5 flex flex-col justify-between gap-4">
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
              {singleMode ? (
                <>
                  <p className="text-xs text-slate-400">Tổng buổi tập</p>
                  <p className="font-display text-3xl font-bold text-slate-100 tabular-nums mt-1">
                    {totalCompleted}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-400">Sáng / Tối</p>
                  <p className="font-display text-3xl font-bold text-slate-100 tabular-nums mt-1">
                    {totalMorning}
                    <span className="text-slate-600 mx-1">/</span>
                    {totalEvening}
                  </p>
                </>
              )}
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
              <span>Chiến thuật mặt – dáng đang áp dụng</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {facialDirective.shortSummary}
            </p>
          </div>
        </div>

        {/* Other session (split mode) or single-session mode info card */}
        {singleMode ? (
          <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-[#1F2937] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
                <Moon className="w-3.5 h-3.5 text-amber-400" />
                <span>Chế độ 1 buổi/ngày — buổi tối tổng hợp</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-100 text-balance">
                Đã gộp trọn Ca Sáng + Ca Tối vào một buổi tối
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Toàn bộ bài bụng phẳng, khối Mặt – Cổ – Dáng, thân trên – core –
                chân và giãn cơ nằm trong một buổi duy nhất. Muốn quay lại 2 ca
                Sáng + Tối? Đổi trong Cài đặt — tiến độ cũ vẫn được giữ nguyên.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToProgress}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Đổi chế độ lịch tập</span>
              <ChevronRight className="w-4 h-4 text-emerald-400" />
            </button>
          </div>
        ) : (
          <div className="lg:col-span-7 rounded-2xl bg-[#111827] border border-[#1F2937] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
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
        )}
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
              Thực hiện đủ {dailyHabits.length} nguyên tắc để giảm mỡ bụng tối đa, cân mặt và giữ dáng đứng thẳng.
            </p>
          </div>
          <div className="text-sm font-mono font-bold tabular-nums text-emerald-400">
            {habitCount}/{dailyHabits.length} hoàn thành
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="h-1.5 w-full rounded-full bg-[#111827] overflow-hidden border border-[#1F2937]">
          <div
            className="h-full bg-emerald-500 transition-transform duration-300 origin-left"
            style={{
              transform: `scaleX(${habitCount / dailyHabits.length})`,
            }}
          />
        </div>

        <div className="rounded-2xl bg-[#111827] border border-[#1F2937] divide-y divide-[#1F2937]">
          {dailyHabits.map((habit) => {
            const checked = completedHabits.includes(habit.id);
            return (
              <button
                key={habit.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleHabit(todayKey, habit.id)}
                className="w-full min-h-[56px] px-4 sm:px-5 py-3.5 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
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

      {/* Quick Knowledge, Nutrition & Movement Card */}
      <section
        aria-labelledby="quick-knowledge-heading"
        className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2
            id="quick-knowledge-heading"
            className="font-display text-2xl font-bold text-slate-50 flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <span>Ăn Uống – Vận Động – Kiến Thức Hôm Nay</span>
          </h2>
          <button
            type="button"
            onClick={onGoToKnowledge}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Mở cẩm nang kiến thức</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Personal profile strip */}
        <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <p className="text-[11px] text-slate-400">Chiều cao</p>
            <p className="font-mono text-lg font-bold text-slate-100 tabular-nums">
              {heightCm} <span className="text-xs font-normal text-slate-400">cm</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Cân nặng hiện tại</p>
            <p className="font-mono text-lg font-bold text-slate-100 tabular-nums">
              {currentWeightKg.toFixed(1)}{' '}
              <span className="text-xs font-normal text-slate-400">kg</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">BMI</p>
            <p className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
              {bmi.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Đạm mục tiêu/ngày</p>
            <p className="font-mono text-lg font-bold text-amber-300 tabular-nums">
              {proteinTarget.min}–{proteinTarget.max}{' '}
              <span className="text-xs font-normal text-slate-400">g</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Đi bộ mục tiêu</p>
            <p className="font-mono text-lg font-bold text-sky-300 tabular-nums">
              8–10k <span className="text-xs font-normal text-slate-400">bước</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 space-y-1.5">
            <p className="text-xs font-bold text-lime-400 flex items-center gap-1.5">
              <Salad className="w-3.5 h-3.5" />
              <span>Ăn uống nhanh</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              1/2 đĩa rau – 1/4 đạm nạc – 1/4 tinh bột chậm; đạm{' '}
              {proteinTarget.min}–{proteinTarget.max}g/ngày (1,6–2,2 g/kg);
              uống 2–2,5 lít nước; cắt đường lỏng.
            </p>
          </div>
          <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 space-y-1.5">
            <p className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
              <Footprints className="w-3.5 h-3.5" />
              <span>Vận động cả ngày</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Đi bộ nhanh 20–30 phút/ngày (8.000–10.000 bước); đi bộ 10 phút
              sau bữa ăn; cứ 45–60 phút ngồi thì đứng lên vươn vai 1–2 phút +
              10 chin tuck, đưa điện thoại ngang tầm mắt.
            </p>
          </div>
          <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 space-y-1.5">
            <p className="text-xs font-bold text-violet-400 flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5" />
              <span>Phục hồi &amp; giấc ngủ</span>
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ngủ đủ 7–8 tiếng, nằm ngửa, không cắn chặt răng. Chủ Nhật phục hồi
              chủ động. Lộ trình 12 tháng tới 6 múi + mặt – dáng: xem trong Cẩm nang.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#090D16] border border-amber-500/25 p-4 flex items-start gap-3">
          <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wide">
              Tip tà đạo hôm nay
            </p>
            <p className="text-xs text-slate-200 leading-relaxed mt-0.5">
              {DAILY_TIPS[tipIndex]}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
