'use client';

import React, { useCallback, useState } from 'react';
import {
  Play,
  Sun,
  Moon,
  Video,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  Wind,
  Target,
  ShieldCheck,
  CalendarCheck,
  Eye,
} from 'lucide-react';
import type {
  DayId,
  ExerciseItem,
  SessionType,
  ShadowPtState,
} from '@/lib/types';
import { WEEKLY_SCHEDULE } from '@/lib/workoutData';
import {
  estimateExerciseSeconds,
  estimateSessionMinutes,
  formatExerciseDose,
  getDateKey,
  getDayPlan,
  getPersonalizedExercise,
  getSessionPlan,
  getTimeAwareContext,
  getTodayDayId,
} from '@/lib/scheduleLogic';
import { extractYoutubeVideoId } from '@/lib/youtube';
import { useClientNowMs } from '@/lib/useClientNow';
import { getPoseMedia } from '@/lib/poseMedia';
import { getExerciseCoaching } from '@/lib/exerciseCoaching';
import { ProgramCalendar } from './ProgramCalendar';
import { Pose3DModal } from './Pose3DModal';

interface ScheduleRoadmapProps {
  appState: ShadowPtState;
  onStartSession: (
    dayId: DayId,
    sessionType: SessionType,
    forDateKey?: string
  ) => void;
  onOpenVideo: (exercise: ExerciseItem) => void;
}

export function ScheduleRoadmap({
  appState,
  onStartSession,
  onOpenVideo,
}: ScheduleRoadmapProps) {
  const nowMs = useClientNowMs();
  const today = nowMs !== null ? new Date(nowMs) : new Date();
  const todayId: DayId = getTodayDayId(today);
  const todayKey = getDateKey(today);
  const [selectedDayOverride, setSelectedDayOverride] = useState<DayId | null>(null);
  const activeDayId = selectedDayOverride ?? todayId;
  const setActiveDayId = (day: DayId) => setSelectedDayOverride(day);

  const scheduleMode = appState.scheduleMode;
  const singleMode = scheduleMode === 'single';
  const [activeSessionOverride, setActiveSessionOverride] =
    useState<SessionType | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});
  const [modal3dExercise, setModal3dExercise] = useState<ExerciseItem | null>(null);
  const handleCloseModal3d = useCallback(() => setModal3dExercise(null), []);

  const timeHighlighted: SessionType =
    nowMs !== null
      ? getTimeAwareContext(new Date(nowMs), 'split').highlightedSession
      : 'morning';
  const effectiveSessionType: SessionType = singleMode
    ? 'evening'
    : activeSessionOverride ?? timeHighlighted;
  const dayPlan = getDayPlan(activeDayId);
  const session = getSessionPlan(activeDayId, effectiveSessionType, scheduleMode);

  const estMinutes = estimateSessionMinutes(
    session,
    appState.overloadBonusSeconds
  );

  const toggleSteps = (key: string) => {
    setExpandedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="space-y-1.5 border-b border-[#1F2937] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
          Lộ Trình 7 Ngày &amp; Lịch 30 Ngày
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed max-w-3xl">
          {singleMode ? (
            <>
              Mặc định <strong className="text-slate-200">1 buổi/ngày vào buổi tối</strong>{' '}
              (18:00–20:00): gộp trọn Ca Sáng (bụng phẳng + core + khối Mặt – Cổ –
              Dáng) và Ca Tối (gồng tĩnh + bài động tempo, core kiểm soát, chân –
              mông, giãn ngực / giãn cơ gập hông) thành một buổi duy nhất (~51–56
              phút; Chủ Nhật phục hồi chủ động ~37 phút). Muốn tách 2 ca Sáng + Tối?
              Đổi trong Tiến độ &amp; Cài đặt.
            </>
          ) : (
            <>
              Đang dùng chế độ 2 ca/ngày: Ca Sáng (06:00–08:00, ~22–24 phút) tập
              bụng đói + core + khối Mặt – Cổ – Dáng (cân hàm – thái dương, chin
              tuck chữa cổ rùa, wall angel, thư giãn mắt – thở mũi – khép môi) và
              Ca Tối (18:00–20:00, ~30–35 phút; Chủ Nhật phục hồi ~19 phút) kết
              hợp gồng tĩnh với bài động có tempo (chống đẩy chậm, kéo khăn trượt
              sàn, split squat) + core kiểm soát + giãn ngực / giãn cơ gập hông.
              Chủ Nhật là ngày phục hồi chủ động. Mặc định app gộp 1 buổi tối tổng
              hợp — đổi trong Tiến độ &amp; Cài đặt.
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Không dụng cụ · Không bật nhảy · Không ồn (chỉ cần 1 khăn + sàn nhẵn)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarCheck className="w-3.5 h-3.5 text-amber-400" />
            Lỡ buổi: bù trong 48 giờ, không dồn 2 buổi nặng
          </span>
        </div>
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
              className={`min-h-[54px] px-1 py-2 rounded-xl border text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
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
                {isToday ? 'Hôm nay' : day.dayId === 7 ? 'Phục hồi' : day.dayName.replace('Thứ ', 'Ngày ')}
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
            <span className="tabular-nums">{session.timeWindow}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />~{estMinutes} phút
            </span>
            <span aria-hidden="true">·</span>
            <span>{session.focusTag}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 text-balance">
            {session.title}
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            {session.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {singleMode ? (
            <div className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/35 text-amber-200 text-xs font-semibold whitespace-nowrap">
              <Moon className="w-4 h-4" />
              <span>Buổi tối tổng hợp (Sáng + Tối)</span>
            </div>
          ) : (
            <div
              className="inline-flex p-1 rounded-xl bg-[#090D16] border border-[#1F2937]"
              role="group"
              aria-label="Chọn ca tập trong ngày"
            >
              <button
                type="button"
                onClick={() => setActiveSessionOverride('morning')}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  effectiveSessionType === 'morning'
                    ? 'bg-emerald-500 text-[#090D16]'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Ca Sáng</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSessionOverride('evening')}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  effectiveSessionType === 'evening'
                    ? 'bg-amber-500 text-[#090D16]'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Ca Tối</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onStartSession(activeDayId, effectiveSessionType)}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#090D16] font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Tập buổi này</span>
          </button>
        </div>
      </div>

      {session.optionalRest && (
        <div className="rounded-xl bg-sky-500/10 border border-sky-500/30 p-4 flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p className="text-xs text-sky-100/90 leading-relaxed">
            <strong className="text-sky-200">Buổi phục hồi chủ động:</strong> nếu
            cơ thể mệt, bạn có thể nghỉ hoàn toàn buổi này mà không cần tập bù.
            Nếu khỏe, thử thách kỷ lục RKC Plank và giãn cơ sẽ giúp tuần sau tiến
            bộ nhanh hơn.
          </p>
        </div>
      )}

      {/* Time budget: Warm-up & Cool-down */}
      <div className="rounded-2xl bg-[#111827] border border-[#1F2937] p-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="space-y-2">
          <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5" />
            <span>Khởi động ({session.type === 'morning' ? '~90 giây' : '~2 phút'}) — làm trước khi bấm tập</span>
          </p>
          <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
            {session.warmup.map((item, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-slate-500 shrink-0" aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5" />
            <span>Hạ nhiệt ({session.type === 'morning' ? '~60 giây' : '~2 phút'}) — sau buổi tập</span>
          </p>
          <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
            {session.cooldown.map((item, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-slate-500 shrink-0" aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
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
          const cardKey = `${activeDayId}-${effectiveSessionType}-${ex.id}-${idx}`;
          const isExpanded = expandedSteps[cardKey] ?? idx === 0;
          const customVideoId = extractYoutubeVideoId(
            appState.customYoutubeUrls[ex.id] ?? ''
          );
          // Prefer the Vietnamese tutorial the modal opens by default.
          const presetVideoId = ex.videoViId
            ? extractYoutubeVideoId(ex.videoViId)
            : ex.defaultVideoId
            ? extractYoutubeVideoId(ex.defaultVideoId)
            : null;
          const hasVideo = Boolean(customVideoId || presetVideoId);
          const presetVideoLabel = ex.videoViId
            ? `Có sẵn (tiếng Việt): ${ex.videoViTitle ?? ex.videoTitle ?? ''}`
            : ex.videoTitle
            ? `Có sẵn: ${ex.videoTitle}`
            : '';
          // Use the raw plan item: `ex` already includes the overload bonus.
          const exSeconds = estimateExerciseSeconds(
            rawEx,
            appState.overloadBonusSeconds
          );
          const exMinutes = Math.max(1, Math.round(exSeconds / 60));

          return (
            <article
              key={cardKey}
              className="rounded-2xl bg-[#111827] border border-[#1F2937] p-4 sm:p-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
                {/* Static Real-PT Studio Guide Card */}
                <div className="lg:col-span-4 space-y-2.5">
                  {(() => {
                    const media = getPoseMedia(ex.poseKey);
                    return (
                      <button
                        type="button"
                        onClick={() => setModal3dExercise(ex)}
                        aria-label={`Xem ảnh PT chi tiết: ${ex.nameVi}`}
                        className="relative block w-full aspect-[16/9] rounded-xl bg-[#0B1220] border border-[#1F2937] hover:border-emerald-500/50 overflow-hidden transition-colors cursor-pointer text-left"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={media.imageUrl}
                          alt={media.altVi}
                          loading="lazy"
                          className="w-full h-full object-contain bg-[#0B1220]"
                        />
                        {media.panelLabels.length > 0 && (
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B12]/95 via-[#070B12]/65 to-transparent px-2 pb-1.5 pt-5">
                            <div
                              className="grid gap-1 text-center"
                              style={{
                                gridTemplateColumns: `repeat(${media.panelLabels.length}, minmax(0, 1fr))`,
                              }}
                            >
                              {media.panelLabels.map((lbl, pIdx) => (
                                <span
                                  key={pIdx}
                                  className="rounded bg-[#090D16]/85 border border-emerald-500/25 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200 truncate"
                                >
                                  {lbl}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })()}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setModal3dExercise(ex)}
                      data-testid={`open-3d-${ex.id}`}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Xem chi tiết PT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenVideo(ex)}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-[#090D16] hover:bg-slate-800 border border-[#1F2937] text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{customVideoId ? 'Video Đã Ghim' : hasVideo ? 'Xem Video' : 'Tìm Video'}</span>
                    </button>
                  </div>
                  {hasVideo && presetVideoLabel && !customVideoId && (
                    <p className="text-[11px] text-slate-500 leading-relaxed text-center">
                      {presetVideoLabel}
                    </p>
                  )}
                </div>

                {/* Details */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                      <span className="font-mono font-bold text-emerald-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-300">{ex.priorityLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ex.muscleGroup}</span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-50 leading-tight">
                      {ex.nameVi}{' '}
                      <span className="font-sans text-sm font-normal text-slate-400">
                        ({ex.nameEn})
                      </span>
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono text-slate-200 tabular-nums pt-0.5">
                      <span
                        className={
                          ex.method === 'dynamic'
                            ? 'text-amber-300 font-bold'
                            : 'text-emerald-400 font-bold'
                        }
                      >
                        {formatExerciseDose(ex)}
                      </span>
                      {ex.method === 'dynamic' && (
                        <span className="text-[11px] font-sans font-medium px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300">
                          Bài động · đếm nhịp trong khung giờ
                        </span>
                      )}
                      <span className="text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-400">~{exMinutes} phút</span>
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

                  {/* Body-part posture guide */}
                  {(() => {
                    const guide = getExerciseCoaching(ex.id).bodyGuide;
                    return (
                      <div className="rounded-xl bg-[#090D16] border border-emerald-500/20 p-3.5 space-y-2">
                        <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5" />
                          <span>Tư thế chuẩn từng bộ phận</span>
                        </p>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                          <div>
                            <dt className="font-bold text-slate-300">Đầu &amp; cổ</dt>
                            <dd className="text-slate-400 leading-relaxed">{guide.head}</dd>
                          </div>
                          <div>
                            <dt className="font-bold text-slate-300">Thân &amp; hông</dt>
                            <dd className="text-slate-400 leading-relaxed">{guide.torso}</dd>
                          </div>
                          <div>
                            <dt className="font-bold text-slate-300">Tay</dt>
                            <dd className="text-slate-400 leading-relaxed">{guide.arms}</dd>
                          </div>
                          <div>
                            <dt className="font-bold text-slate-300">Chân</dt>
                            <dd className="text-slate-400 leading-relaxed">{guide.legs}</dd>
                          </div>
                        </dl>
                      </div>
                    );
                  })()}

                  {ex.benefit && (
                    <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-3.5 space-y-1">
                      <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5" />
                        <span>Vì sao bài này hiệu quả</span>
                      </p>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {ex.benefit}
                      </p>
                    </div>
                  )}

                  {/* Hack Cue */}
                  <div className="pt-3 border-t border-[#1F2937] space-y-1">
                    <p className="text-xs font-bold text-amber-400">
                      Mẹo &ldquo;Tà đạo&rdquo; (Hack Cue)
                    </p>
                    <p className="text-sm text-slate-100 leading-relaxed">
                      {ex.hackCue}
                    </p>
                  </div>

                  {ex.breathingCue && (
                    <div className="rounded-xl bg-[#090D16] border border-[#1F2937] p-3.5 space-y-1">
                      <p className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5" />
                        <span>Nhịp thở</span>
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ex.breathingCue}
                      </p>
                    </div>
                  )}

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

      {/* 30-day checklist from first-run date */}
      <ProgramCalendar
        appState={appState}
        todayKey={todayKey}
        onStartSession={onStartSession}
      />

      {/* Single shared 3D studio modal (max 1 WebGL context) */}
      <Pose3DModal
        exercise={modal3dExercise}
        onClose={handleCloseModal3d}
      />
    </div>
  );
}
