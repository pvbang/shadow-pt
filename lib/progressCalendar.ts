import type {
  CompletedSessionLog,
  DayId,
  ScheduleMode,
  SessionType,
} from './types';
import {
  getDateKey,
  getDayPlan,
  getEffectiveSessionDateKey,
  getScheduledSessionTypes,
  getSessionPlan,
  getTodayDayId,
} from './scheduleLogic';

export const CHECKLIST_DAYS = 30;
/** A missed session can be made up within 2 days (48 hours). */
export const MAKEUP_WINDOW_DAYS = 2;

export const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isValidDateKey(key: string): boolean {
  if (!DATE_KEY_REGEX.test(key)) return false;
  const date = parseDateKey(key);
  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === Number(key.slice(0, 4)) &&
    date.getMonth() + 1 === Number(key.slice(5, 7)) &&
    date.getDate() === Number(key.slice(8, 10))
  );
}

export function addDaysToKey(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return getDateKey(date);
}

/** Whole calendar days between `laterKey` and `earlierKey` (later - earlier). */
export function diffDaysKeys(laterKey: string, earlierKey: string): number {
  const later = parseDateKey(laterKey);
  const earlier = parseDateKey(earlierKey);
  const laterUtc = Date.UTC(later.getFullYear(), later.getMonth(), later.getDate());
  const earlierUtc = Date.UTC(earlier.getFullYear(), earlier.getMonth(), earlier.getDate());
  return Math.round((laterUtc - earlierUtc) / 86400000);
}

export function formatDayMonth(key: string): string {
  return `${key.slice(8, 10)}/${key.slice(5, 7)}`;
}

export type ChecklistStatus =
  | 'completed'
  | 'completed_makeup'
  | 'pending'
  | 'missed_makeup'
  | 'missed_expired'
  | 'optional_rest'
  | 'not_scheduled';

export interface ChecklistSession {
  sessionType: SessionType;
  status: ChecklistStatus;
  label: string;
  isRestOptional: boolean;
  /** False for the morning slot in single-session mode (only evening runs). */
  isScheduled: boolean;
}

export interface ChecklistDay {
  dateKey: string;
  dayId: DayId;
  dayName: string;
  shortName: string;
  theme: string;
  dayNumber: number;
  monthNumber: number;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
  isRecoveryDay: boolean;
  morning: ChecklistSession;
  evening: ChecklistSession;
  hasMakeupPending: boolean;
  hasExpiredMiss: boolean;
}

function isRecoveryDay(dateKey: string): boolean {
  return getTodayDayId(parseDateKey(dateKey)) === 7;
}

/**
 * Whether a completion log satisfies a scheduled slot under the current mode.
 * - Single mode uses the evening slot; legacy split evening logs still count.
 * - Split mode lets a merged single-mode log (combined Sáng + Tối) satisfy both slots.
 */
export function logSatisfiesSession(
  log: Pick<CompletedSessionLog, 'sessionType' | 'scheduleMode'>,
  sessionType: SessionType,
  scheduleMode: ScheduleMode = 'single'
): boolean {
  if (scheduleMode === 'single') {
    return log.sessionType === 'evening';
  }
  if (log.sessionType === sessionType) return true;
  return sessionType === 'morning' && log.scheduleMode === 'single';
}

export function getChecklistSessionStatus(
  dateKey: string,
  todayKey: string,
  sessionType: SessionType,
  logs: CompletedSessionLog[],
  scheduleMode: ScheduleMode = 'single'
): ChecklistSession {
  const isScheduled = scheduleMode === 'split' || sessionType === 'evening';
  if (!isScheduled) {
    return {
      sessionType,
      status: 'not_scheduled',
      label: 'Không áp dụng ở chế độ 1 buổi/ngày',
      isRestOptional: false,
      isScheduled: false,
    };
  }

  const isRestOptional = sessionType === 'evening' && isRecoveryDay(dateKey);
  const matching = logs.filter(
    (log) =>
      getEffectiveSessionDateKey(log) === dateKey &&
      logSatisfiesSession(log, sessionType, scheduleMode)
  );

  if (matching.length > 0) {
    const viaMakeup = matching.some((log) => log.isMakeup === true);
    if (viaMakeup) {
      return {
        sessionType,
        status: 'completed_makeup',
        label: 'Đã tập bù',
        isRestOptional,
        isScheduled: true,
      };
    }
    const isAdvance = matching.some(
      (log) => log.forDate && log.forDate > log.date
    );
    return {
      sessionType,
      status: 'completed',
      label: isAdvance ? 'Đã tập trước' : 'Đã hoàn thành',
      isRestOptional,
      isScheduled: true,
    };
  }

  if (dateKey > todayKey) {
    return {
      sessionType,
      status: 'pending',
      label: 'Chưa tới ngày',
      isRestOptional,
      isScheduled: true,
    };
  }

  if (dateKey === todayKey) {
    return {
      sessionType,
      status: 'pending',
      label: isRestOptional ? 'Hôm nay · Tùy chọn nghỉ' : 'Hôm nay · Chưa tập',
      isRestOptional,
      isScheduled: true,
    };
  }

  if (isRestOptional) {
    return {
      sessionType,
      status: 'optional_rest',
      label: 'Nghỉ phục hồi (không cần bù)',
      isRestOptional,
      isScheduled: true,
    };
  }

  const daysLate = diffDaysKeys(todayKey, dateKey);
  if (daysLate <= MAKEUP_WINDOW_DAYS) {
    const remaining = MAKEUP_WINDOW_DAYS - daysLate + 1;
    return {
      sessionType,
      status: 'missed_makeup',
      label: `Bỏ lỡ — còn trong hạn bù (${remaining} ngày)`,
      isRestOptional,
      isScheduled: true,
    };
  }

  return {
    sessionType,
    status: 'missed_expired',
    label: 'Bỏ lỡ — đã quá hạn bù, bỏ qua',
    isRestOptional,
    isScheduled: true,
  };
}

/**
 * Resolves the 30-day cycle containing `todayKey`. The first cycle starts on
 * `programStartDate`; once it is over, the checklist rolls to the next 30-day
 * block so the calendar never gets stuck in the past.
 */
export function resolveChecklistAnchor(
  programStartDate: string,
  todayKey: string,
  days: number = CHECKLIST_DAYS
): string {
  if (!isValidDateKey(programStartDate) || programStartDate > todayKey) {
    return todayKey;
  }
  const elapsed = diffDaysKeys(todayKey, programStartDate);
  if (elapsed < days) return programStartDate;
  return addDaysToKey(programStartDate, Math.floor(elapsed / days) * days);
}

export function buildThirtyDayChecklist(
  programStartDate: string,
  todayKey: string,
  logs: CompletedSessionLog[],
  days: number = CHECKLIST_DAYS,
  scheduleMode: ScheduleMode = 'single'
): ChecklistDay[] {
  const anchor = resolveChecklistAnchor(programStartDate, todayKey, days);

  const result: ChecklistDay[] = [];

  for (let i = 0; i < days; i += 1) {
    const dateKey = addDaysToKey(anchor, i);
    const dateObj = parseDateKey(dateKey);
    const dayId = getTodayDayId(dateObj) as DayId;
    const plan = getDayPlan(dayId);
    const morning = getChecklistSessionStatus(
      dateKey,
      todayKey,
      'morning',
      logs,
      scheduleMode
    );
    const evening = getChecklistSessionStatus(
      dateKey,
      todayKey,
      'evening',
      logs,
      scheduleMode
    );

    result.push({
      dateKey,
      dayId,
      dayName: plan.dayName,
      shortName: plan.shortName,
      theme: plan.theme,
      dayNumber: dateObj.getDate(),
      monthNumber: dateObj.getMonth() + 1,
      isToday: dateKey === todayKey,
      isPast: dateKey < todayKey,
      isFuture: dateKey > todayKey,
      isRecoveryDay: dayId === 7,
      morning,
      evening,
      hasMakeupPending:
        morning.status === 'missed_makeup' || evening.status === 'missed_makeup',
      hasExpiredMiss:
        morning.status === 'missed_expired' || evening.status === 'missed_expired',
    });
  }

  return result;
}

export interface MissedSessionItem {
  dateKey: string;
  dayId: DayId;
  sessionType: SessionType;
  daysLate: number;
  dayName: string;
  sessionTitle: string;
  ruleTitle: string;
  ruleText: string;
}

export function getMakeupRuleText(
  sessionType: SessionType,
  dateKey: string,
  daysLate: number,
  scheduleMode: ScheduleMode = 'single'
): { ruleTitle: string; ruleText: string } {
  const dayLabel = formatDayMonth(dateKey);
  if (scheduleMode === 'single') {
    return {
      ruleTitle: `Buổi tối tổng hợp ${dayLabel} — tập bù trong 48 giờ`,
      ruleText:
        'Chạy bù vào đầu buổi tối tổng hợp hôm nay (nếu bạn thấy khỏe) hoặc buổi tối hôm sau; quá 48 giờ thì bỏ qua, không dồn tập. Nếu lỡ 2 buổi liên tiếp thì bỏ buổi cũ để tập đúng lịch hôm nay.',
    };
  }
  if (sessionType === 'morning') {
    return {
      ruleTitle: `Ca Sáng ${dayLabel} — tập bù trong 48 giờ`,
      ruleText:
        'Tập bù ngay hôm nay (trước 12:00 nếu được) hoặc gộp vào đầu Ca Tối hôm nay: chạy Ca Sáng rút gọn trước, nghỉ 5 phút rồi mới vào Ca Tối. Quá 48 giờ thì bỏ qua, không dồn tập.',
    };
  }
  return {
    ruleTitle: `Ca Tối ${dayLabel} — tập bù trong 48 giờ (còn ${Math.max(1, MAKEUP_WINDOW_DAYS - daysLate + 1)} ngày)`,
    ruleText:
      'Chạy bù vào Ca Tối hôm nay (trước buổi chính) hoặc sáng hôm sau nếu rảnh. Nếu lỡ 2 buổi tối liên tiếp thì bỏ buổi cũ để tập đúng lịch hôm nay. Tuyệt đối không tập dồn 2 buổi nặng liền nhau.',
  };
}

export function getMissedSessionsNeedingMakeup(
  programStartDate: string,
  todayKey: string,
  logs: CompletedSessionLog[],
  scheduleMode: ScheduleMode = 'single'
): MissedSessionItem[] {
  const items: MissedSessionItem[] = [];
  const earliestAllowed =
    isValidDateKey(programStartDate) && programStartDate <= todayKey
      ? programStartDate
      : todayKey;
  const sessionTypes = getScheduledSessionTypes(scheduleMode);

  // Makeup eligibility spans the last MAKEUP_WINDOW_DAYS days, independent of
  // which 30-day checklist cycle they belong to (handles cycle boundaries).
  for (let daysLate = MAKEUP_WINDOW_DAYS; daysLate >= 1; daysLate -= 1) {
    const dateKey = addDaysToKey(todayKey, -daysLate);
    if (dateKey < earliestAllowed) continue;
    const dayId = getTodayDayId(parseDateKey(dateKey)) as DayId;
    const plan = getDayPlan(dayId);

    for (const sessionType of sessionTypes) {
      const status = getChecklistSessionStatus(
        dateKey,
        todayKey,
        sessionType,
        logs,
        scheduleMode
      );
      if (status.status !== 'missed_makeup') continue;
      const rule = getMakeupRuleText(sessionType, dateKey, daysLate, scheduleMode);
      items.push({
        dateKey,
        dayId,
        sessionType,
        daysLate,
        dayName: plan.dayName,
        sessionTitle: getSessionPlan(dayId, sessionType, scheduleMode).title,
        ...rule,
      });
    }
  }

  // Most recent missed sessions first.
  return items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}

export interface ProgramStats {
  completed: number;
  completedMakeup: number;
  makeupPending: number;
  expiredMissed: number;
  pendingToday: number;
  restOptional: number;
  totalRequiredSoFar: number;
  completionRate: number;
  consecutiveMissedDays: number;
}

export function getProgramStats(checklist: ChecklistDay[]): ProgramStats {
  let completed = 0;
  let completedMakeup = 0;
  let makeupPending = 0;
  let expiredMissed = 0;
  let pendingToday = 0;
  let restOptional = 0;
  let totalRequiredSoFar = 0;

  for (const day of checklist) {
    const isDue = day.isToday || day.isPast;
    for (const s of [day.morning, day.evening]) {
      if (!s.isScheduled) continue;
      // Completed sessions only count once their planned day has arrived; optional
      // recovery sessions are excluded so the rate can never exceed 100%.
      if (isDue && !s.isRestOptional) {
        if (s.status === 'completed') completed += 1;
        if (s.status === 'completed_makeup') completedMakeup += 1;
        totalRequiredSoFar += 1;
      }
      if (isDue && s.status === 'pending' && day.isToday && !s.isRestOptional) {
        pendingToday += 1;
      }
      if (s.status === 'missed_makeup') makeupPending += 1;
      if (s.status === 'missed_expired') expiredMissed += 1;
      if (s.status === 'optional_rest') restOptional += 1;
    }
  }

  const done = completed + completedMakeup;
  const completionRate =
    totalRequiredSoFar > 0 ? Math.round((done / totalRequiredSoFar) * 100) : 0;

  // Count consecutive fully-missed past days immediately before today.
  let consecutiveMissedDays = 0;
  const pastDays = [...checklist]
    .filter((d) => d.isPast)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  for (const day of pastDays) {
    // Optional-only days (Sunday in single mode) are skipped, not treated as a break.
    if (!checklistDayHasRequiredSession(day)) continue;
    // Only a full day off (every required session missed/expired, no completion)
    // breaks the chain.
    if (!isChecklistDayFullyMissed(day)) break;
    consecutiveMissedDays += 1;
  }

  return {
    completed,
    completedMakeup,
    makeupPending,
    expiredMissed,
    pendingToday,
    restOptional,
    totalRequiredSoFar,
    completionRate,
    consecutiveMissedDays,
  };
}

/**
 * Counts consecutive fully-missed days ending yesterday. Independent of the
 * 30-day checklist cycle, so the soft-reset rule still works on day 31/61/...
 */
function checklistDayHasRequiredSession(
  day: Pick<ChecklistDay, 'morning' | 'evening'>
): boolean {
  return [day.morning, day.evening].some(
    (s) => s.isScheduled && !s.isRestOptional
  );
}

export function isChecklistDayFullyMissed(
  day: Pick<ChecklistDay, 'morning' | 'evening'>
): boolean {
  const scheduled = [day.morning, day.evening].filter((s) => s.isScheduled);
  if (scheduled.length === 0) return false;
  // A day with only optional sessions (Sunday in single mode) is never "missed".
  if (!checklistDayHasRequiredSession(day)) return false;
  return scheduled.every(
    (s) =>
      s.status === 'missed_makeup' ||
      s.status === 'missed_expired' ||
      s.status === 'optional_rest'
  );
}

export function getConsecutiveMissedDays(
  programStartDate: string,
  todayKey: string,
  logs: CompletedSessionLog[],
  maxLookback = 90,
  scheduleMode: ScheduleMode = 'single'
): number {
  if (!isValidDateKey(programStartDate) || programStartDate > todayKey) {
    return 0;
  }
  let count = 0;
  for (let i = 1; i <= maxLookback; i += 1) {
    const dateKey = addDaysToKey(todayKey, -i);
    if (dateKey < programStartDate) break;
    const morning = getChecklistSessionStatus(
      dateKey,
      todayKey,
      'morning',
      logs,
      scheduleMode
    );
    const evening = getChecklistSessionStatus(
      dateKey,
      todayKey,
      'evening',
      logs,
      scheduleMode
    );
    const day = { morning, evening };
    if (!checklistDayHasRequiredSession(day)) continue;
    if (!isChecklistDayFullyMissed(day)) break;
    count += 1;
  }
  return count;
}

export function getTodayMakeupBanner(
  programStartDate: string,
  todayKey: string,
  logs: CompletedSessionLog[],
  scheduleMode: ScheduleMode = 'single'
):
  | {
      kind: 'makeup';
      item: MissedSessionItem;
      pendingCount: number;
    }
  | {
      kind: 'soft_reset';
      consecutiveMissedDays: number;
    }
  | null {
  const consecutiveMissedDays = getConsecutiveMissedDays(
    programStartDate,
    todayKey,
    logs,
    90,
    scheduleMode
  );
  if (consecutiveMissedDays >= 3) {
    return { kind: 'soft_reset', consecutiveMissedDays };
  }
  const pending = getMissedSessionsNeedingMakeup(
    programStartDate,
    todayKey,
    logs,
    scheduleMode
  );
  if (pending.length > 0) {
    return { kind: 'makeup', item: pending[0], pendingCount: pending.length };
  }
  return null;
}
