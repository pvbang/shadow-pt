import type {
  CompletedSessionLog,
  DayId,
  DayPlan,
  ExerciseItem,
  FacialTightSide,
  ScheduleMode,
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
  const incomingCombined = incoming.scheduleMode === 'single';

  // A merged session already covers both slots; replaying a split slot must not
  // erase the combined credit (and adds no new information).
  if (
    !incomingCombined &&
    logs.some(
      (log) =>
        getEffectiveSessionDateKey(log) === effectiveDate &&
        log.scheduleMode === 'single'
    )
  ) {
    return logs;
  }

  const remaining = logs.filter((log) => {
    if (getEffectiveSessionDateKey(log) !== effectiveDate) return true;
    // A combined log supersedes every split-slot log for that effective date.
    if (incomingCombined) return false;
    return !(
      log.sessionType === incoming.sessionType &&
      log.scheduleMode !== 'single'
    );
  });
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

/** Session slots required by the selected schedule mode. */
export function getScheduledSessionTypes(
  scheduleMode: ScheduleMode = 'single'
): SessionType[] {
  return scheduleMode === 'single' ? ['evening'] : ['morning', 'evening'];
}

/** Display label: "Ca Sáng", "Ca Tối" or "Buổi tối tổng hợp" in single mode. */
export function formatSessionLabel(
  sessionType: SessionType,
  scheduleMode: ScheduleMode = 'single'
): string {
  if (scheduleMode === 'single' && sessionType === 'evening') {
    return 'Buổi tối tổng hợp';
  }
  return sessionType === 'morning' ? 'Ca Sáng' : 'Ca Tối';
}

function exerciseDoseVolume(ex: ExerciseItem): number {
  return ex.holdSeconds * ex.sets * (ex.perSide ? 2 : 1);
}

/**
 * Derives the single evening session from the canonical morning + evening plans:
 * keeps every exercise once (duplicates use the higher-dose version) and orders
 * evening strength/core → morning core → daily face/posture block → evening
 * facial/mobility wind-down. No duplicated exercise data is stored.
 */
export function buildMergedSessionPlan(dayPlan: DayPlan): SessionPlan {
  const combined = [...dayPlan.morning.exercises, ...dayPlan.evening.exercises];
  const bestById = new Map<string, ExerciseItem>();
  for (const ex of combined) {
    const prev = bestById.get(ex.id);
    if (!prev || exerciseDoseVolume(ex) > exerciseDoseVolume(prev)) {
      bestById.set(ex.id, ex);
    }
  }

  const seen = new Set<string>();
  const ordered: ExerciseItem[] = [];
  const append = (list: ExerciseItem[]) => {
    for (const ex of list) {
      if (seen.has(ex.id)) continue;
      seen.add(ex.id);
      ordered.push(bestById.get(ex.id) ?? ex);
    }
  };
  const isFacePosture = (ex: ExerciseItem) =>
    Boolean(ex.isFacial || ex.facePostureBlock);
  const isWindDown = (ex: ExerciseItem) =>
    isFacePosture(ex) || ex.method === 'mobility';

  append(dayPlan.evening.exercises.filter((ex) => !isWindDown(ex)));
  append(dayPlan.morning.exercises.filter((ex) => !isWindDown(ex)));
  append(dayPlan.morning.exercises.filter(isFacePosture));
  append(dayPlan.evening.exercises.filter(isWindDown));
  // Future-proof: any exercise not matching the phase filters is still included.
  append(dayPlan.morning.exercises);
  append(dayPlan.evening.exercises);

  const base: SessionPlan = {
    type: 'evening',
    title: 'Buổi Tối Tổng Hợp — Thân Trên, Bụng Phẳng & Mặt – Dáng',
    timeWindow: '18:00 – 20:00',
    durationLabel: '',
    focusTag: 'Một buổi tối · Gộp Sáng + Tối',
    summary: `Trọn bộ trong một buổi tối: ${dayPlan.evening.summary} Kèm đầy đủ khối Mặt – Cổ – Dáng và bài bụng phẳng của Ca Sáng.`,
    warmup: dayPlan.evening.warmup,
    cooldown: dayPlan.evening.cooldown,
    exercises: ordered,
    optionalRest: dayPlan.evening.optionalRest,
  };

  return {
    ...base,
    durationLabel: `${estimateSessionMinutes(base, 0)} phút`,
  };
}

/** Returns the active session plan for a day under the chosen schedule mode. */
export function getSessionPlan(
  dayId: DayId,
  sessionType: SessionType,
  scheduleMode: ScheduleMode = 'single'
): SessionPlan {
  const dayPlan = getDayPlan(dayId);
  // Single mode has exactly one session; callers pass 'evening' (the stored slot).
  if (scheduleMode === 'single') return buildMergedSessionPlan(dayPlan);
  return sessionType === 'morning' ? dayPlan.morning : dayPlan.evening;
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
function getSingleSessionTimeContext(nowSeconds: number): TimeAwareContext {
  const morningStart = 6 * 3600;
  const eveningStart = 18 * 3600;
  const eveningEnd = 20 * 3600;

  if (nowSeconds >= eveningStart && nowSeconds < eveningEnd) {
    return {
      highlightedSession: 'evening',
      isInsideIdealWindow: true,
      statusLabel: 'Đang trong khung giờ vàng buổi tối',
      headline: 'Giờ vàng buổi tối — một buổi tổng hợp đủ thân trên, bụng phẳng & mặt – dáng',
      countdownLabel: 'Còn lại trong khung 18:00 – 20:00',
      secondsToTarget: eveningEnd - nowSeconds,
      targetWindowLabel: '18:00 – 20:00',
    };
  }

  if (nowSeconds < eveningStart) {
    return {
      highlightedSession: 'evening',
      isInsideIdealWindow: false,
      statusLabel: 'Chuẩn bị cho buổi tối tổng hợp',
      headline:
        nowSeconds < morningStart
          ? 'Hôm nay chỉ 1 buổi tối tổng hợp — giữ sức, tối tập trọn gói'
          : 'Hôm nay chỉ 1 buổi tối tổng hợp — sẵn sàng từ 18:00',
      countdownLabel: 'Đếm ngược tới khung giờ vàng buổi tối (18:00)',
      secondsToTarget: eveningStart - nowSeconds,
      targetWindowLabel: '18:00 – 20:00',
    };
  }

  return {
    highlightedSession: 'evening',
    isInsideIdealWindow: false,
    statusLabel: 'Buổi tối tổng hợp đã qua khung giờ vàng',
    headline: 'Vẫn có thể tập buổi tối tổng hợp — hoặc thả lỏng nhẹ trước khi ngủ',
    countdownLabel: 'Đếm ngược tới buổi tối ngày mai (18:00)',
    secondsToTarget: 24 * 3600 - nowSeconds + eveningStart,
    targetWindowLabel: '18:00 – 20:00',
  };
}

export function getTimeAwareContext(
  date: Date = new Date(),
  scheduleMode: ScheduleMode = 'single'
): TimeAwareContext {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const nowSeconds = hours * 3600 + minutes * 60 + seconds;

  if (scheduleMode === 'single') {
    return getSingleSessionTimeContext(nowSeconds);
  }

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
      headline: 'Chưa tập sáng? Tranh thủ ~22 phút gọn bụng ngay trước bữa trưa',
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
        'Massage nhả cơ cắn bên PHẢI 60s + xoa thái dương bên PHẢI, nhai đều ~60/40 ưu tiên bên TRÁI.',
      detailedRule:
        'Cơ hàm & cổ SCM bên PHẢI đang căng/to hơn -> Giãn sâu SCM bên PHẢI 35s (bên trái 15s), day nhả sâu cơ cắn + thái dương bên PHẢI 60s, và tập nâng gò má + nhai kích hoạt ưu tiên bên TRÁI (~60/40).',
    };
  }

  if (tightSide === 'left') {
    return {
      tightLabel: 'BÊN TRÁI',
      weakLabel: 'BÊN PHẢI',
      shortSummary:
        'Massage nhả cơ cắn bên TRÁI 60s + xoa thái dương bên TRÁI, nhai đều ~60/40 ưu tiên bên PHẢI.',
      detailedRule:
        'Bạn quen nhai bên TRÁI nên cơ cắn – thái dương bên TRÁI dày/căng hơn: nhả cơ cắn + thái dương bên TRÁI 60s, giãn SCM bên TRÁI 35s (bên phải 15s), tập nâng gò má và nhai đều ~60/40 ưu tiên bên PHẢI trong vài tuần, nằm ngửa khi ngủ và không chống cằm.',
    };
  }

  return {
    tightLabel: 'CHƯA XÁC ĐỊNH',
    weakLabel: 'HAI BÊN ĐỀU',
    shortSummary:
      'Tập cân bằng đều 2 bên. Hãy vào Tiến độ & Cài đặt để chọn bên cơ hàm cứng hơn (bạn hay nhai bên nào).',
    detailedRule:
      'Đặt 2 đầu ngón tay lên góc hàm và cắn nhẹ răng hàm: bên nào phồng cứng mạnh hơn hoặc bạn hay nhai nhiều hơn là bên cần nhả sâu 60s. Nếu bạn quen nhai bên trái, hãy chọn "Bên Trái" trong Tiến độ & Cài đặt.',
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

  const tight = directive.tightLabel === 'BÊN TRÁI' ? 'TRÁI' : 'PHẢI';
  const weak = directive.tightLabel === 'BÊN TRÁI' ? 'PHẢI' : 'TRÁI';

  let personalizedSteps = exercise.steps;
  if (exercise.facialVariant === 'morning') {
    personalizedSteps = [
      `Hiệp 1 — Giãn cơ cổ SCM & thang trên: nghiêng đầu sang bên đối diện, hạ vai; giữ bên ${tight} 35s rồi bên ${weak} 15s.`,
      `Hiệp 2 — Nhả cơ cắn & nhai lại: day tròn chậm cơ cắn bên ${tight} 35s kết hợp há hờ hàm; sau đó nhai hờ đều 60/40 ưu tiên bên ${weak} trong 15s.`,
      `Hiệp 3 — Nhả cơ thái dương: day tròn nhẹ vùng thái dương bên ${tight} 35s, bên ${weak} 15s, thở ra dài.`,
      `Hiệp 4 — Nâng gò má & tư thế lưỡi: nâng nhẹ gò má bên ${weak} 6–8 nhịp giữ 4–5s (không nheo mắt), áp cả lưỡi lên vòm miệng.`,
    ];
  } else if (exercise.facialVariant === 'temporalis') {
    personalizedSteps = [
      'Hiệp 1 — Xoa ấm: chà nóng 2 lòng bàn tay, áp nhẹ lên hai bên thái dương 10s, thở ra dài.',
      `Hiệp 2 — Nhả cơ: day tròn chậm cơ thái dương bên ${tight} 25s rồi bên ${weak} 5s, lực vừa phải không gây đau.`,
      `Hiệp 3 — Kích hoạt nhẹ: đặt 2 ngón tay lên cơ thái dương, mở – ngậm miệng chậm 6–8 nhịp đều 2 bên với lực 20–30%, ưu tiên biên độ thoải mái bên ${weak}.`,
      `Hiệp 4 — Vuốt thả lỏng từ thái dương xuống góc hàm 10 lần (bên ${tight} chậm hơn), lưỡi áp vòm miệng, hàm hở hờ 2mm.`,
    ];
  } else if (exercise.facialVariant === 'evening') {
    personalizedSteps = [
      `Hiệp 1 — Nhả cơ cắn sâu: day vuốt chậm từ xương gò má xuống góc hàm bên ${tight} 40s, bên ${weak} 20s để xả căng tích tụ cả ngày.`,
      `Hiệp 2 — Cơ thái dương: xoa ấm rồi day tròn vùng thái dương bên ${tight} 40s, bên ${weak} 20s giúp giảm nghiến răng khi ngủ.`,
      `Hiệp 3 — Chốt trục cổ & tư thế ngủ: 3 nhịp chin tuck nhẹ trên giường, đặt lưỡi vòm miệng, môi khép và nằm ngửa (không đè nghiêng sang ${tight}).`,
    ];
  } else if (exercise.facialVariant === 'deep') {
    personalizedSteps = [
      `Hiệp 1 — Giãn sâu cơ cổ SCM & cơ thang trên bên ${tight} 35s, bên ${weak} 20s, thở ra dài hạ vai.`,
      `Hiệp 2 — Nhả cơ cắn & cơ thái dương bên ${tight} 40s, bên ${weak} 15s bằng 2 đốt ngón tay day tròn chậm, há hờ hàm.`,
      'Hiệp 3 — Chin Tuck tựa tường + mở ngực: trượt cằm lùi ngang, ép nhẹ xương bả vai về sau, giữ 45s, thở đều.',
      'Hiệp 4 — Mắt – mũi – miệng: úp lòng bàn tay ấm lên mắt 15s, hít thở mũi sâu 15s, khép môi – lưỡi vòm miệng 15s.',
      `Hiệp 5 — Nâng gò má bên ${weak} 6–8 nhịp giữ 4s (không nheo mắt); kiểm tra tư thế đứng tai – vai – hông – mắt cá thẳng hàng.`,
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

/** Side unit for a per-side exercise, defaulting to neutral "bên". */
export function getSideUnit(exercise: ExerciseItem): 'tay' | 'chân' | 'bên' {
  return exercise.sideUnit ?? 'bên';
}

/** Display label such as "Tay Trái", "Chân Phải", "Bên Trái". */
export function formatSideLabel(
  exercise: ExerciseItem,
  side: 'Trái' | 'Phải'
): string {
  const unit = getSideUnit(exercise);
  return `${unit.charAt(0).toUpperCase()}${unit.slice(1)} ${side}`;
}

/** Dose label: rep-based prescription for dynamic moves, sets × seconds otherwise. */
export function formatExerciseDose(exercise: ExerciseItem): string {
  if (exercise.prescription) {
    return `${exercise.prescription} · Nghỉ ${exercise.restSeconds}s`;
  }
  return `${exercise.sets} hiệp × ${exercise.holdSeconds}s${
    exercise.perSide ? ` / mỗi ${getSideUnit(exercise)}` : ''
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
