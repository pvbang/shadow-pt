'use client';

import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  AlertTriangle,
  Play,
  Clock,
  Moon,
  Sun,
  Info,
  RotateCcw,
} from 'lucide-react';
import type {
  DayId,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import {
  CHECKLIST_DAYS,
  buildThirtyDayChecklist,
  diffDaysKeys,
  formatDayMonth,
  getConsecutiveMissedDays,
  getMakeupRuleText,
  getMissedSessionsNeedingMakeup,
  getProgramStats,
  type ChecklistDay,
  type ChecklistSession,
} from '@/lib/progressCalendar';
import {
  estimateSessionMinutes,
  formatSessionLabel,
  getDayPlan,
  getSessionPlan,
} from '@/lib/scheduleLogic';

interface ProgramCalendarProps {
  appState: ShadowPtState;
  todayKey: string;
  onStartSession: (
    dayId: DayId,
    sessionType: SessionType,
    forDateKey?: string
  ) => void;
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function getMakeupRules(singleMode: boolean): string[] {
  if (singleMode) {
    return [
      'Chủ Nhật là ngày phục hồi chủ động — buổi tối tổng hợp có thể nghỉ hoàn toàn, không tính bỏ lỡ.',
      'Mỗi ngày chỉ cần 1 buổi tối tổng hợp (Sáng + Tối gộp). Lỡ buổi: tập bù trong vòng 48 giờ, không dồn 2 buổi nặng liền nhau.',
      'Lỡ từ 3 ngày liên tiếp: bỏ phần cũ, quay lại lịch hôm nay và giảm tăng tiến về +0s trong 2 tuần.',
      'Có thể đổi sang 2 ca Sáng + Tối bất cứ lúc nào trong Tiến độ & Cài đặt; lịch sử đã tập vẫn được giữ.',
    ];
  }
  return [
    'Chủ Nhật là ngày phục hồi chủ động — Ca Tối có thể nghỉ hoàn toàn, không tính bỏ lỡ.',
    'Lỡ 1 buổi (Sáng hoặc Tối): tập bù trong vòng 48 giờ, không dồn 2 buổi nặng liền nhau.',
    'Lỡ từ 3 ngày liên tiếp: bỏ phần cũ, quay lại lịch hôm nay và giảm tăng tiến về +0s trong 2 tuần.',
    'Lỡ 2 buổi tối liên tiếp: bỏ buổi cũ, chỉ tập đúng buổi của ngày hôm nay.',
  ];
}

function statusDotClass(status: ChecklistSession['status']): string {
  switch (status) {
    case 'completed':
      return 'bg-emerald-500 border-emerald-400';
    case 'completed_makeup':
      return 'bg-amber-400 border-amber-300';
    case 'missed_makeup':
      return 'bg-rose-500/80 border-rose-400';
    case 'missed_expired':
      return 'bg-slate-600 border-slate-500';
    case 'optional_rest':
      return 'bg-slate-800 border-slate-600';
    case 'not_scheduled':
      return 'bg-transparent border-transparent';
    default:
      return 'bg-[#090D16] border-slate-600';
  }
}

function statusBadge(status: ChecklistSession['status']): string {
  switch (status) {
    case 'completed':
      return 'text-emerald-400';
    case 'completed_makeup':
      return 'text-amber-300';
    case 'missed_makeup':
      return 'text-rose-400';
    case 'missed_expired':
      return 'text-slate-500';
    case 'optional_rest':
      return 'text-slate-400';
    default:
      return 'text-slate-400';
  }
}

export function ProgramCalendar({
  appState,
  todayKey,
  onStartSession,
}: ProgramCalendarProps) {
  const scheduleMode = appState.scheduleMode;
  const singleMode = scheduleMode === 'single';
  const makeupRules = getMakeupRules(singleMode);
  const detailSessionTypes: SessionType[] = singleMode
    ? ['evening']
    : ['morning', 'evening'];

  const checklist = useMemo(
    () =>
      buildThirtyDayChecklist(
        appState.programStartDate || todayKey,
        todayKey,
        appState.completedSessions,
        CHECKLIST_DAYS,
        scheduleMode
      ),
    [appState.programStartDate, appState.completedSessions, todayKey, scheduleMode]
  );

  const stats = useMemo(() => getProgramStats(checklist), [checklist]);
  const consecutiveMissedDays = useMemo(
    () =>
      getConsecutiveMissedDays(
        appState.programStartDate || todayKey,
        todayKey,
        appState.completedSessions,
        90,
        scheduleMode
      ),
    [appState.programStartDate, appState.completedSessions, todayKey, scheduleMode]
  );
  const pendingMakeups = useMemo(
    () =>
      getMissedSessionsNeedingMakeup(
        appState.programStartDate || todayKey,
        todayKey,
        appState.completedSessions,
        scheduleMode
      ),
    [appState.programStartDate, appState.completedSessions, todayKey, scheduleMode]
  );

  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const selectedDay: ChecklistDay =
    checklist.find((d) => d.dateKey === selectedDateKey) ??
    checklist.find((d) => d.isToday) ??
    checklist[0];

  const startDayId = checklist[0]?.dayId ?? 1;
  const leadingBlanks = startDayId - 1;

  const selectedPlan = selectedDay ? getDayPlan(selectedDay.dayId) : null;

  return (
    <section
      aria-labelledby="program-calendar-heading"
      className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="program-calendar-heading"
            className="font-display text-2xl font-bold text-slate-50 flex items-center gap-2"
          >
            <CalendarCheck className="w-5 h-5 text-emerald-400" />
            <span>Lịch 30 Ngày — Checklist Từng Ngày</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Chu kỳ 30 ngày hiện tại: {formatDayMonth(checklist[0]?.dateKey ?? todayKey)}{' '}
            → {formatDayMonth(checklist[checklist.length - 1]?.dateKey ?? todayKey)}{' '}
            (bắt đầu từ ngày tập đầu tiên{' '}
            {appState.programStartDate || todayKey}, tự động sang chu kỳ kế tiếp
            sau 30 ngày).{' '}
            {singleMode
              ? 'Chấm xanh = buổi tối tổng hợp đã tập; chấm đỏ = bỏ lỡ cần bù trong 48 giờ.'
              : 'Chấm xanh = Ca Sáng / Ca Tối đã tập; chấm đỏ = bỏ lỡ cần bù trong 48 giờ.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-semibold tabular-nums">
            Đã tập {stats.completed + stats.completedMakeup}/{stats.totalRequiredSoFar}
          </span>
          {stats.completedMakeup > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-semibold tabular-nums">
              Tập bù {stats.completedMakeup}
            </span>
          )}
          {stats.makeupPending > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 font-semibold tabular-nums">
              Cần bù {stats.makeupPending}
            </span>
          )}
          {stats.expiredMissed > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-[#1F2937] text-slate-400 font-semibold tabular-nums">
              Đã bỏ qua {stats.expiredMissed}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-lg bg-[#090D16] border border-[#1F2937] text-slate-300 font-mono font-semibold tabular-nums">
            {stats.completionRate}%
          </span>
        </div>
      </div>

      {/* Makeup policy summary */}
      <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 space-y-2">
        <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Quy tắc nghỉ &amp; tập bù đang áp dụng</span>
        </p>
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-300 leading-relaxed">
          {makeupRules.map((rule, idx) => (
            <li key={idx} className="flex gap-2">
              <span className="text-amber-400/80 shrink-0" aria-hidden="true">
                •
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>

      {consecutiveMissedDays >= 3 && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-rose-200">
              Bạn đã lỡ {consecutiveMissedDays} ngày liên tiếp — hãy
              &ldquo;reset mềm&rdquo;
            </p>
            <p className="text-xs text-rose-100/80 leading-relaxed">
              Không cần tập bù dồn. Quay lại đúng lịch hôm nay, đặt Tăng tiến về
              +0s trong 2 tuần đầu để cơ làm quen lại, rồi mới nâng +5s.
            </p>
          </div>
        </div>
      )}

      {/* Pending makeups quick actions */}
      {pendingMakeups.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-300">
            Buổi đang chờ tập bù ({pendingMakeups.length})
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {pendingMakeups.map((item) => (
              <div
                key={`${item.dateKey}-${item.sessionType}`}
                className="rounded-xl bg-[#090D16] border border-rose-500/30 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-100">
                    {item.dayName} {formatDayMonth(item.dateKey)} ·{' '}
                    {formatSessionLabel(item.sessionType, scheduleMode)}
                  </p>
                  <span className="text-[11px] font-semibold text-rose-300 whitespace-nowrap">
                    Lỡ {item.daysLate} ngày
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.ruleText}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onStartSession(item.dayId, item.sessionType, item.dateKey)
                  }
                  className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Tập bù buổi này</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 30-day grid */}
      <div>
        <div className="grid grid-cols-7 gap-1.5 mb-1.5">
          {WEEKDAY_HEADERS.map((label) => (
            <div
              key={label}
              className="text-center text-[10px] sm:text-xs font-semibold text-slate-500 py-1"
            >
              {label}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: leadingBlanks }).map((_, idx) => (
            <div key={`blank-${idx}`} aria-hidden="true" />
          ))}
          {checklist.map((day) => {
            const isSelected = selectedDay?.dateKey === day.dateKey;
            const isToday = day.isToday;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(day.dateKey)}
                aria-label={
                  singleMode
                    ? `${day.dayName} ${formatDayMonth(day.dateKey)} — ${day.evening.label}`
                    : `${day.dayName} ${formatDayMonth(day.dateKey)} — ${day.morning.label}; ${day.evening.label}`
                }
                aria-pressed={isSelected}
                className={`min-h-[58px] sm:min-h-[64px] rounded-xl border p-1.5 flex flex-col items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-500'
                    : isToday
                    ? 'bg-[#090D16] border-amber-500/60'
                    : 'bg-[#090D16] border-[#1F2937] hover:border-slate-600'
                }`}
              >
                <span
                  className={`text-sm sm:text-base font-bold tabular-nums leading-none ${
                    isSelected
                      ? 'text-emerald-300'
                      : isToday
                      ? 'text-amber-300'
                      : day.isPast
                      ? 'text-slate-400'
                      : 'text-slate-200'
                  }`}
                >
                  {day.dayNumber}
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-500 leading-none">
                  T{day.monthNumber}
                </span>
                <span className="flex items-center gap-1.5">
                  {singleMode ? (
                    <span
                      title={`Buổi tổng hợp: ${day.evening.label}`}
                      className={`w-2.5 h-2.5 rounded-full border ${statusDotClass(
                        day.evening.status
                      )}`}
                    />
                  ) : (
                    <>
                      <span
                        title={`Sáng: ${day.morning.label}`}
                        className={`w-2.5 h-2.5 rounded-full border ${statusDotClass(
                          day.morning.status
                        )}`}
                      />
                      <span
                        title={`Tối: ${day.evening.label}`}
                        className={`w-2.5 h-2.5 rounded-full border ${statusDotClass(
                          day.evening.status
                        )}`}
                      />
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-emerald-400" />
            Đã tập
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-300" />
            Tập bù
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 border border-rose-400" />
            Cần bù
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-600" />
            Nghỉ chủ động
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#090D16] border border-amber-500/60" />
            Hôm nay
          </span>
        </div>
      </div>

      {/* Selected day detail */}
      {selectedDay && selectedPlan && (
        <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-emerald-400">
                {selectedDay.isToday ? 'HÔM NAY · ' : ''}
                {selectedDay.dayName}, {formatDayMonth(selectedDay.dateKey)}
              </p>
              <h3 className="font-display text-xl font-bold text-slate-50 mt-0.5">
                {selectedPlan.theme}
              </h3>
            </div>
            {selectedDay.isRecoveryDay && (
              <span className="self-start text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-300">
                Ngày phục hồi chủ động
              </span>
            )}
          </div>

          <div
            className={`grid grid-cols-1 ${
              singleMode ? '' : 'md:grid-cols-2'
            } gap-3`}
          >
            {detailSessionTypes.map((sessionType) => {
              const plan = getSessionPlan(
                selectedDay.dayId,
                sessionType,
                scheduleMode
              );
              const status =
                sessionType === 'morning' ? selectedDay.morning : selectedDay.evening;
              const minutes = estimateSessionMinutes(
                plan,
                appState.overloadBonusSeconds
              );
              const isMissedEligible = status.status === 'missed_makeup';
              const isDone =
                status.status === 'completed' || status.status === 'completed_makeup';

              return (
                <div
                  key={sessionType}
                  className="rounded-lg bg-[#111827] border border-[#1F2937] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                      {sessionType === 'morning' ? (
                        <Sun className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Moon className="w-4 h-4 text-amber-400" />
                      )}
                      <span>{plan.title}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                    <span className="tabular-nums">{plan.timeWindow}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />~{minutes} phút
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{plan.exercises.length} bài</span>
                  </div>
                  <p className={`text-xs font-semibold ${statusBadge(status.status)}`}>
                    {isDone && <Check className="w-3.5 h-3.5 inline mr-1" />}
                    {status.label}
                  </p>

                  {status.status === 'optional_rest' && (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Buổi phục hồi chủ động: nếu mệt có thể nghỉ hoàn toàn mà
                      không cần tập bù. Nếu khỏe, tập giãn cơ + thử thách kỷ lục
                      RKC sẽ giúp tuần sau tốt hơn.
                    </p>
                  )}

                  {status.status === 'missed_expired' && (
                    <p className="text-xs text-slate-400 leading-relaxed flex gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      Đã quá 48 giờ nên bỏ qua buổi này, không tập dồn — quay
                      lại đúng lịch hôm nay.
                    </p>
                  )}

                  {isMissedEligible && (
                    <p className="text-xs text-amber-200/90 leading-relaxed">
                      {
                        getMakeupRuleText(
                          sessionType,
                          selectedDay.dateKey,
                          diffDaysKeys(todayKey, selectedDay.dateKey),
                          scheduleMode
                        ).ruleText
                      }
                    </p>
                  )}

                  {isMissedEligible ? (
                    <button
                      type="button"
                      onClick={() =>
                        onStartSession(selectedDay.dayId, sessionType, selectedDay.dateKey)
                      }
                      className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#090D16] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Tập bù buổi này</span>
                    </button>
                  ) : status.status === 'optional_rest' ||
                    status.status === 'missed_expired' ? null : (
                    <button
                      type="button"
                      onClick={() =>
                        onStartSession(
                          selectedDay.dayId,
                          sessionType,
                          selectedDay.isToday ? undefined : selectedDay.dateKey
                        )
                      }
                      className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-[#1F2937] text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-emerald-400" />
                      <span>
                        {isDone
                          ? selectedDay.isToday
                            ? 'Tập lại buổi này'
                            : `Tập lại & tính cho ngày ${formatDayMonth(selectedDay.dateKey)}`
                          : selectedDay.isFuture
                          ? `Tập trước cho ngày ${formatDayMonth(selectedDay.dateKey)}`
                          : 'Bắt đầu buổi này'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
