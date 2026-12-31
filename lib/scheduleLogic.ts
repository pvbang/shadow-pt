import type {
  CompletedSessionLog,
  DayId,
  DayPlan,
  ExerciseItem,
  FacialTightSide,
  SessionPlan,
  SessionType,
} from './types';
import { WARMUP_COOLDOWN_SECONDS, WEEKLY_SCHEDULE } from './workoutData';

/** A makeup or advance session is credited to its planned date (`forDate`), not completion date. */
export function getEffectiveSessionDateKey(log: Pick<CompletedSessionLog, 'date' | 'forDate'>): string {
  return log.forDate ?? log.date;
}

/**
 * Inserts a completed session, replacing any earlier log for the same
 * effective date + session type so replaying/making up never double-counts.
 */
export function upsertCompletedSession(
  logs: CompletedSessionLog[],
  incoming: CompletedSessionLog
): CompletedSessionLog[] {
  const effectiveDate = getEffectiveSessionDateKey(incoming);
  const remaining = logs.filter(
    (log) =>
      !(
        getEffectiveSessionDateKey(log) === effectiveDate &&
        log.sessionType === incoming.sessionType
      )
  );
  return [...remaining, incoming];
}

export interface TimeAwareContext {
  highlightedSession: SessionType;
  isInsideIdealWindow: boolean;
  statusLabel: string;
  headline: string;
  countdownLabel: string;
  secondsToTarget: number;
  targetWindowLabel: string;
}

export function getTodayDayId(date: Date = new Date()): DayId {
  const jsDay = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  return (jsDay === 0 ? 7 : jsDay) as DayId;
}

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayPlan(dayId: DayId): DayPlan {
  return WEEKLY_SCHEDULE.find((d) => d.dayId === dayId) ?? WEEKLY_SCHEDULE[0];
}

export function formatCountdownHms(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatTimerMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  if (minutes === 0) return String(seconds).padStart(2, '0');
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Time-aware logic per specification:
 * - 06:00–08:00 or before 12:00 -> highlight MORNING session
 * - 18:00–20:00 or >= 12:00 -> highlight EVENING session with countdown to ideal window
 */
export function getTimeAwareContext(date: Date = new Date()): TimeAwareContext {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const nowSeconds = hours * 3600 + minutes * 60 + seconds;

  const morningStart = 6 * 3600;
  const morningEnd = 8 * 3600;
  const noon = 12 * 3600;
  const eveningStart = 18 * 3600;
  const eveningEnd = 20 * 3600;

  // 06:00 - 07:59 -> Inside Morning golden window
  if (nowSeconds >= morningStart && nowSeconds < morningEnd) {
    const remaining = morningEnd - nowSeconds;
    return {
      highlightedSession: 'morning',
      isInsideIdealWindow: true,
      statusLabel: 'Đang trong khung giờ vàng Ca Sáng',
      headline: 'Bụng đang rỗng — Kích hoạt đốt mỡ & Cân mặt ngay',
      countdownLabel: 'Còn lại trong khung 06:00 – 08:00',
      secondsToTarget: remaining,
      targetWindowLabel: '06:00 – 08:00',
    };
  }

  // 00:00 - 05:59 -> Before morning window
  if (nowSeconds < morningStart) {
    const untilMorning = morningStart - nowSeconds;
    return {
      highlightedSession: 'morning',
      isInsideIdealWindow: false,
      statusLabel: 'Chuẩn bị cho Ca Sáng',
      headline: 'Sẵn sàng uống 300ml nước ấm & tập bụng đói',
      countdownLabel: 'Đếm ngược tới khung giờ vàng Ca Sáng (06:00)',
      secondsToTarget: untilMorning,
      targetWindowLabel: '06:00 – 08:00',
    };
  }

  // 08:00 - 11:59 -> Still before 12:00 -> highlight Morning
  if (nowSeconds < noon) {
    const untilEvening = eveningStart - nowSeconds;
    return {
      highlightedSession: 'morning',
      isInsideIdealWindow: false,
      statusLabel: 'Ưu tiên hoàn thành Ca Sáng',
      headline: 'Chưa tập sáng? Tranh thủ 16 phút gọn bụng ngay trước bữa trưa',
      countdownLabel: 'Đếm ngược tới Ca Tối (18:00)',
      secondsToTarget: untilEvening,
      targetWindowLabel: '06:00 – 08:00',
    };
  }

  // 18:00 - 19:59 -> Inside Evening golden window
  if (nowSeconds >= eveningStart && nowSeconds < eveningEnd) {
    const remaining = eveningEnd - nowSeconds;
    return {
      highlightedSession: 'evening',
      isInsideIdealWindow: true,
      statusLabel: 'Đang trong khung giờ vàng Ca Tối',
      headline: 'Giờ tăng cơ thân trên & siết bụng sâu tối đa',
      countdownLabel: 'Còn lại trong khung 18:00 – 20:00',
      secondsToTarget: remaining,
      targetWindowLabel: '18:00 – 20:00',
    };
  }

  // 12:00 - 17:59 -> Afternoon leading up to Evening session
  if (nowSeconds >= noon && nowSeconds < eveningStart) {
    const untilEvening = eveningStart - nowSeconds;
    return {
      highlightedSession: 'evening',
      isInsideIdealWindow: false,
      statusLabel: 'Sắp tới Ca Tối',
      headline: 'Chuẩn bị tâm thế cho buổi gồng tĩnh thân trên không tạ',
      countdownLabel: 'Đếm ngược tới giờ tập lý tưởng (18:00)',
      secondsToTarget: untilEvening,
      targetWindowLabel: '18:00 – 20:00',
    };
  }

  // 20:00 - 23:59 -> Late evening
  const untilNextMorning = 24 * 3600 - nowSeconds + morningStart;
  return {
    highlightedSession: 'evening',
    isInsideIdealWindow: false,
    statusLabel: 'Hoàn tất Ca Tối hoặc Nhả cơ hàm trước ngủ',
    headline: 'Tập bù Ca Tối không tiếng động hoặc thư giãn khớp hàm trước khi ngủ',
    countdownLabel: 'Đếm ngược tới Ca Sáng ngày mai (06:00)',
    secondsToTarget: untilNextMorning,
    targetWindowLabel: '18:00 – 20:00',
  };
}

/**
 * Progressive Overload only boosts isometric hold exercises (yielding/overcoming),
 * keeping facial/mobility routines balanced.
 */
export function getEffectiveHoldSeconds(
  exercise: ExerciseItem,
  overloadBonusSeconds: number
): number {
  const safeBonus = Math.max(0, Math.min(30, Math.floor(overloadBonusSeconds)));
  if (exercise.method === 'yielding' || exercise.method === 'overcoming') {
    return exercise.holdSeconds + safeBonus;
  }
  return exercise.holdSeconds;
}

export function getFacialDynamicDirective(tightSide: FacialTightSide): {
  shortSummary: string;
  detailedRule: string;
  tightLabel: string;
  weakLabel: string;
} {
  if (tightSide === 'right') {
    return {
      tightLabel: 'BÊN PHẢI',
      weakLabel: 'BÊN TRÁI',
      shortSummary:
        'Massage nhả cơ cắn bên PHẢI 60s, tập nhai và nâng cơ má ưu tiên bên TRÁI.',
      detailedRule:
        'Cơ hàm & cổ SCM bên PHẢI đang căng/to hơn -> Giãn sâu SCM bên PHẢI 45s (bên trái 25s), day nhả sâu cơ cắn bên PHẢI 60s, và tập nâng gò má + nhai kích hoạt ưu tiên bên TRÁI.',
    };
  }

  if (tightSide === 'left') {
    return {
      tightLabel: 'BÊN TRÁI',
      weakLabel: 'BÊN PHẢI',
      shortSummary:
        'Massage nhả cơ cắn bên TRÁI 60s, tập nhai và nâng cơ má ưu tiên bên PHẢI.',
      detailedRule:
        'Cơ hàm & cổ SCM bên TRÁI đang căng/to hơn -> Giãn sâu SCM bên TRÁI 45s (bên phải 25s), day nhả sâu cơ cắn bên TRÁI 60s, và tập nâng gò má + nhai kích hoạt ưu tiên bên PHẢI.',
    };
  }

  return {
    tightLabel: 'CHƯA XÁC ĐỊNH',
    weakLabel: 'HAI BÊN ĐỀU',
    shortSummary:
      'Tập cân bằng đều 2 bên. Hãy vào Tiến độ & Cài đặt để làm bài tự kiểm tra bên cơ hàm cứng hơn.',
    detailedRule:
      'Đặt 2 đầu ngón tay lên góc hàm và cắn nhẹ răng hàm: bên nào phồng cứng mạnh hơn hoặc bạn hay nhai nhiều hơn là bên cần nhả sâu 60s.',
  };
}

export function getPersonalizedExercise(
  exercise: ExerciseItem,
  facialTightSide: FacialTightSide,
  overloadBonusSeconds: number
): ExerciseItem {
  const effectiveHold = getEffectiveHoldSeconds(exercise, overloadBonusSeconds);

  if (!exercise.isFacial) {
    return {
      ...exercise,
      holdSeconds: effectiveHold,
    };
  }

  const directive = getFacialDynamicDirective(facialTightSide);

  if (facialTightSide === 'unknown') {
    return {
      ...exercise,
      holdSeconds: effectiveHold,
      hackCue: `${exercise.hackCue} (${directive.shortSummary})`,
    };
  }

  const tight = directive.tightLabel;
  const weak = directive.weakLabel;

  let personalizedSteps = exercise.steps;
  if (exercise.facialVariant === 'morning') {
    personalizedSteps = [
      `Hiệp 1 (SCM Neck Stretch): Nghiêng đầu kéo giãn sâu cơ ức-đòn-chũm ${tight} trong 45s, ${weak} trong 30s.`,
      'Hiệp 2 (Chin Tucks): Tựa lưng sát tường, trượt ngang cằm lùi về sau tạo nọng nhẹ giữ 5s/nhịp để chỉnh thẳng trục cổ.',
      `Hiệp 3 (Masseter Release): Massage day tròn chậm nhả cơ cắn ${tight} trong 60s kết hợp há nhẹ hàm (nhả thêm 15s ${weak}).`,
      `Hiệp 4 (Cheek Lifter & Lưỡi chuẩn): Tập nâng gò má ưu tiên ${weak} (12 nhịp giữ 3s), sau đó áp toàn bộ lưỡi lên vòm miệng.`,
    ];
  } else if (exercise.facialVariant === 'evening') {
    personalizedSteps = [
      `Hiệp 1 (Masseter Release sâu): Day vuốt chậm từ xương gò má xuống góc hàm ${tight} suốt 60s để xả hoàn toàn độ căng tích tụ cả ngày.`,
      `Hiệp 2 (Cơ thái dương & hàm nhẹ): Xoa dịu cơ thái dương 2 bên (ưu tiên ${tight} 40s, ${weak} 20s) giúp chống nghiến răng khi ngủ.`,
      `Hiệp 3 (Chốt trục cổ & Tư thế ngủ): 3 nhịp Chin Tuck nhẹ trên giường, đặt lưỡi vòm miệng và nằm ngửa (tuyệt đối không nằm đè nghiêng sang ${tight}).`,
    ];
  } else if (exercise.facialVariant === 'deep') {
    personalizedSteps = [
      `Hiệp 1: Giãn sâu cơ cổ SCM và cơ thang trên ${tight} giữ liên tục 60s, thở dài hạ vai.`,
      `Hiệp 2: Giãn cân bằng cơ cổ SCM ${weak} trong 35s và xoay thả lỏng khớp vai 25s.`,
      `Hiệp 3: Massage nhả cơ cắn ${tight} 60s bằng lực vừa sâu kết hợp mở khép hàm chậm rãi.`,
      'Hiệp 4: Chin Tuck đứng sát tường giữ tĩnh chỉnh thẳng trục cột sống cổ & mở lồng ngực.',
      `Hiệp 5: Tập nâng cơ má & kiểm soát lực cười tập trung vào ${weak} kèm đặt lưỡi chuẩn lên vòm miệng.`,
    ];
  }

  return {
    ...exercise,
    holdSeconds: effectiveHold,
    hackCue: `${directive.shortSummary} ${exercise.hackCue}`,
    steps: personalizedSteps,
  };
}

export function estimateSessionDurationSeconds(
  exercises: ExerciseItem[],
  overloadBonusSeconds: number
): number {
  let total = 0;
  for (const ex of exercises) {
    const hold = getEffectiveHoldSeconds(ex, overloadBonusSeconds);
    const segmentsPerSet = ex.perSide ? 2 : 1;
    // 5s prepare per exercise + each set holds `segmentsPerSet` times + 5s side-switch + rest.
    const sideSwitchSeconds = ex.perSide ? 5 : 0;
    total += 5 + ex.sets * (hold * segmentsPerSet + sideSwitchSeconds + ex.restSeconds);
  }
  return total;
}

/** Exercise time + warm-up + cool-down, rounded to whole minutes (min 1). */
export function estimateSessionMinutes(
  session: SessionPlan,
  overloadBonusSeconds: number
): number {
  const exerciseSeconds = estimateSessionDurationSeconds(
    session.exercises,
    overloadBonusSeconds
  );
  const bufferSeconds = WARMUP_COOLDOWN_SECONDS[session.type] ?? 0;
  return Math.max(1, Math.round((exerciseSeconds + bufferSeconds) / 60));
}

/** Estimated time for one exercise card (used to show "tập trong bao lâu"). */
export function estimateExerciseSeconds(
  exercise: ExerciseItem,
  overloadBonusSeconds: number
): number {
  return estimateSessionDurationSeconds([exercise], overloadBonusSeconds);
}

/** Dose label: rep-based prescription for dynamic moves, sets × seconds otherwise. */
export function formatExerciseDose(exercise: ExerciseItem): string {
  if (exercise.prescription) {
    return `${exercise.prescription} · Nghỉ ${exercise.restSeconds}s`;
  }
  return `${exercise.sets} hiệp × ${exercise.holdSeconds}s${
    exercise.perSide ? ' / mỗi tay' : ''
  } · Nghỉ ${exercise.restSeconds}s`;
}

export function calculateBmi(heightCm: number, weightKg: number): number {
  if (heightCm <= 0 || weightKg <= 0) return 0;
  const meters = heightCm / 100;
  return Math.round((weightKg / (meters * meters)) * 10) / 10;
}

export function getProteinTargetGrams(weightKg: number): {
  min: number;
  max: number;
} {
  return {
    min: Math.round(weightKg * 1.6),
    max: Math.round(weightKg * 2.2),
  };
}

export function calculateStreak(
  completedSessions: CompletedSessionLog[],
  todayDateKey: string
): number {
  if (completedSessions.length === 0) return 0;

  const uniqueDates = new Set(completedSessions.map((s) => getEffectiveSessionDateKey(s)));

  const parseKey = (key: string): Date => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };

  const stepBack = (d: Date): Date => {
    const prev = new Date(d);
    prev.setDate(prev.getDate() - 1);
    return prev;
  };

  let cursor = parseKey(todayDateKey);
  if (!uniqueDates.has(getDateKey(cursor))) {
    // Allow streak to remain alive if user trained yesterday and hasn't finished today yet
    cursor = stepBack(cursor);
    if (!uniqueDates.has(getDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (uniqueDates.has(getDateKey(cursor))) {
    streak += 1;
    cursor = stepBack(cursor);
  }

  return streak;
}
