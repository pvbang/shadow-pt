'use client';

import React, { useState } from 'react';
import {
  Play,
  Sun,
  Moon,
  Video,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  DayId,
  ExerciseItem,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import { WEEKLY_SCHEDULE } from '@/lib/workoutData';
import {
  estimateSessionDurationSeconds,
  getDayPlan,
  getPersonalizedExercise,
  getTodayDayId,
} from '@/lib/scheduleLogic';
import { extractYoutubeVideoId } from '@/lib/youtube';
import { useClientNowMs } from '@/lib/useClientNow';
import { ExercisePoseSvg } from './ExercisePoseSvg';

interface ScheduleRoadmapProps {
  appState: ShadowPtState;
  onStartSession: (dayId: DayId, sessionType: SessionType) => void;
  onOpenVideo: (exercise: ExerciseItem) => void;
}

export function ScheduleRoadmap({
  appState,
  onStartSession,
  onOpenVideo,
}: ScheduleRoadmapProps) {
  const nowMs = useClientNowMs();
  const todayId: DayId = nowMs !== null ? getTodayDayId(new Date(nowMs)) : 1;
  const [selectedDayOverride, setSelectedDayOverride] = useState<DayId | null>(null);
  const activeDayId = selectedDayOverride ?? todayId;
  const setActiveDayId = (day: DayId) => setSelectedDayOverride(day);

  const [activeSessionType, setActiveSessionType] =
    useState<SessionType>('morning');
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});

  const dayPlan = getDayPlan(activeDayId);
  const session =
    activeSessionType === 'morning' ? dayPlan.morning : dayPlan.evening;

  const estMinutes = Math.max(
    1,
    Math.round(
      estimateSessionDurationSeconds(
        session.exercises,
        appState.overloadBonusSeconds
      ) / 60
    )
  );

  const toggleSteps = (key: string) => {
    setExpandedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-1.5 border-b border-[#1F2937] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
          Lộ Trình 7 Ngày Không Dụng Cụ
        </h1>
        <p className="text-sm text-slate-400">
          Mỗi ngày gồm Ca Sáng (06:00–08:00) tập bụng đói + cân lệch mặt và Ca Tối (18:00–20:00) gồng tĩnh phát triển thân trên.
        </p>
      </header>

      {/* 7-Day Selector Bar */}
      <div
        className="grid grid-cols-7 gap-1.5 sm:gap-2"
        role="tablist"
        aria-label="Chọn ngày trong tuần"
      >
        {WEEKLY_SCHEDULE.map((day) => {
          const isSelected = day.dayId === activeDayId;
          const isToday = day.dayId === todayId;
          return (
            <button
              key={day.dayId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveDayId(day.dayId)}
              className={`min-h-[54px] px-1.5 py-2 rounded-xl border text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-emerald-500 border-emerald-500 text-[#090D16] font-bold'
                  : 'bg-[#111827] border-[#1F2937] text-slate-300 hover:border-slate-600'
              }`}
            >
              <span className="text-xs sm:text-sm font-bold whitespace-nowrap">
                {day.shortName}
              </span>
              <span
                className={`text-[10px] mt-0.5 whitespace-nowrap ${
                  isSelected
                    ? 'text-[#090D16]/80 font-semibold'
                    : isToday
                    ? 'text-emerald-400 font-medium'
                    : 'text-slate-500'
                }`}
              >
                {isToday ? 'Hôm nay' : day.dayName.replace('Thứ ', 'Ngày ')}
              </span>
            </button>
          );
        })}
      </div>

      {/* Day Summary + Morning/Evening Switcher */}
      <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-emerald-400">
              {dayPlan.dayName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{session.timeWindow}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">~{estMinutes} phút</span>
            <span aria-hidden="true">·</span>
            <span>{session.focusTag}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
            {session.title}
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl">{session.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            className="inline-flex p-1 rounded-xl bg-[#090D16] border border-[#1F2937]"
            role="group"
            aria-label="Chọn ca tập trong ngày"
          >
            <button
              type="button"
              onClick={() => setActiveSessionType('morning')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeSessionType === 'morning'
                  ? 'bg-emerald-500 text-[#090D16]'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Ca Sáng</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSessionType('evening')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                activeSessionType === 'evening'
                  ? 'bg-amber-500 text-[#090D16]'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Ca Tối</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onStartSession(activeDayId, activeSessionType)}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Tập buổi này</span>
          </button>
        </div>
      </div>

      {/* Exercise Breakdown List */}
      <div className="space-y-4">
        {session.exercises.map((rawEx, idx) => {
          const ex = getPersonalizedExercise(
            rawEx,
            appState.facialTightSide,
            appState.overloadBonusSeconds
          );
          const cardKey = `${activeDayId}-${activeSessionType}-${ex.id}-${idx}`;
          const isExpanded = expandedSteps[cardKey] ?? idx === 0;
          const hasPinnedVideo = Boolean(
            extractYoutubeVideoId(appState.customYoutubeUrls[ex.id] ?? '')
          );

          return (
            <article
              key={cardKey}
              className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
                {/* Minimalist SVG Pose Illustration */}
                <div className="lg:col-span-4 space-y-3">
                  <ExercisePoseSvg poseKey={ex.poseKey} className="w-full h-36" />
                  <button
                    type="button"
                    onClick={() => onOpenVideo(ex)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#090D16] hover:bg-slate-800 border border-[#1F2937] text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-emerald-400" />
                    <span>
                      {hasPinnedVideo
                        ? 'Phát Video Đã Ghim'
                        : 'Xem Video Chuẩn Động Tác'}
                    </span>
                  </button>
                </div>

                {/* Details */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                      <span className="font-mono font-bold text-emerald-400">
                        0{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-300">{ex.priorityLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ex.muscleGroup}</span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-slate-50 leading-tight">
                      {ex.nameVi}{' '}
                      <span className="font-sans text-sm font-normal text-slate-400">
                        ({ex.nameEn})
                      </span>
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-mono text-slate-200 tabular-nums pt-0.5">
                      <span className="text-emerald-400 font-bold">
                        {ex.sets} hiệp × {ex.holdSeconds}s
                        {ex.perSide ? ' / mỗi tay' : ''}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-400">
                        Nghỉ {ex.restSeconds}s
                      </span>
                      {appState.overloadBonusSeconds > 0 &&
                        (ex.method === 'yielding' || ex.method === 'overcoming') && (
                          <>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-amber-400 text-xs">
                              Đã cộng +{appState.overloadBonusSeconds}s tăng tiến
                            </span>
                          </>
                        )}
                    </div>
                  </div>

                  {/* Hack Cue */}
                  <div className="pt-3 border-t border-[#1F2937] space-y-1">
                    <p className="text-xs font-bold text-amber-400">
                      Mẹo &ldquo;Tà đạo&rdquo; (Hack Cue)
                    </p>
                    <p className="text-sm text-slate-100 leading-relaxed">
                      {ex.hackCue}
                    </p>
                  </div>

                  {/* Mistakes */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      <span>Lỗi sai cần tránh</span>
                    </p>
                    <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4 leading-relaxed">
                      {ex.mistakes.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Step-by-Step Guide Toggle */}
                  <div className="pt-2 border-t border-[#1F2937]">
                    <button
                      type="button"
                      onClick={() => toggleSteps(cardKey)}
                      aria-expanded={isExpanded}
                      className="min-h-[40px] inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      <span>Hướng dẫn tư thế từng bước ({ex.steps.length} bước)</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {isExpanded && (
                      <ol className="mt-2.5 space-y-2 text-xs text-slate-300 list-decimal pl-5 leading-relaxed">
                        {ex.steps.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
