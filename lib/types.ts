export type DayId = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Thứ 2 ... 7 = Chủ Nhật
export type SessionType = 'morning' | 'evening';
/** 'single' = one merged evening session/day (default); 'split' = morning + evening. */
export type ScheduleMode = 'single' | 'split';
export type FacialTightSide = 'left' | 'right' | 'unknown';
export type ExerciseMethod =
  | 'yielding'
  | 'overcoming'
  | 'dynamic'
  | 'facial'
  | 'mobility'
  | 'pelvic';
export type NavTab =
  | 'today'
  | 'workout'
  | 'schedule'
  | 'knowledge'
  | 'progress';

export type PoseKey =
  | 'stomach-vacuum'
  | 'rkc-plank'
  | 'leg-hold-45'
  | 'facial-combo'
  | 'bottom-pushup'
  | 'prayer-press'
  | 'supine-elbow-press'
  | 'bicep-self-resist'
  | 'hollow-body'
  | 'pseudo-planche'
  | 'pike-hold'
  | 'prone-ytw'
  | 'hammer-self-resist'
  | 'v-sit'
  | 'wall-sit'
  | 'slow-climber'
  | 'mid-pushup'
  | 'bicep-tricep-superset'
  | 'reverse-plank'
  | 'leg-flutter'
  | 'tmj-relax'
  | 'full-stretch'
  | 'kegel-hold'
  | 'reverse-kegel'
  | 'glute-bridge'
  | 'towel-row'
  | 'side-plank'
  | 'dead-bug'
  | 'split-squat'
  | 'lateral-raise'
  | 'posture-wall'
  | 'neck-stretch'
  | 'temple-massage'
  | 'eye-relax';

export interface ExerciseItem {
  id: string;
  nameVi: string;
  nameEn: string;
  muscleGroup: string;
  priority: 1 | 2 | 3 | 4 | 5;
  priorityLabel: string;
  method: ExerciseMethod;
  holdSeconds: number;
  sets: number;
  restSeconds: number;
  perSide?: boolean;
  /** Unit used for per-side labels ("mỗi tay", "mỗi chân", "mỗi bên"). Defaults to 'bên'. */
  sideUnit?: 'tay' | 'chân' | 'bên';
  isFacial?: boolean;
  /** Belongs to the daily face & posture block (kept together when merging sessions). */
  facePostureBlock?: boolean;
  facialVariant?: 'morning' | 'evening' | 'deep' | 'temporalis';
  isMaxHold?: boolean;
  hackCue: string;
  mistakes: string[];
  steps: string[];
  poseKey: PoseKey;
  youtubeQueryEn: string;
  youtubeQueryVi: string;
  /** Verified, embeddable YouTube video picked for this exercise. */
  defaultVideoId?: string;
  /** Human-readable label of the preset video (author + title). */
  videoTitle?: string;
  /** Verified Vietnamese-language tutorial; played first when present. */
  videoViId?: string;
  videoViTitle?: string;
  /** Why this exercise earns its place in the plan. */
  benefit?: string;
  /** How to breathe while holding. */
  breathingCue?: string;
  /**
   * Rep-based / tempo prescription (e.g. "3 hiệp × 6–10 nhịp · 3s xuống").
   * For dynamic exercises `holdSeconds` is the work window per set on the timer.
   */
  prescription?: string;
}

export interface SessionPlan {
  type: SessionType;
  title: string;
  timeWindow: string;
  durationLabel: string;
  focusTag: string;
  summary: string;
  /** Short movement prep done before the timed exercises. */
  warmup: string[];
  /** Short down-regulation routine after the session. */
  cooldown: string[];
  exercises: ExerciseItem[];
  /** Recovery session the user may skip without needing a makeup. */
  optionalRest?: boolean;
}

export interface DayPlan {
  dayId: DayId;
  dayName: string;
  shortName: string;
  theme: string;
  morning: SessionPlan;
  evening: SessionPlan;
}

export type HabitCategory =
  | 'Bụng phẳng'
  | 'Mặt & Tư thế'
  | 'Dinh dưỡng'
  | 'Vận động'
  | 'Phục hồi';

export interface HabitDefinition {
  id: string;
  title: string;
  detail: string;
  category: HabitCategory;
}

export interface BodyMetricEntry {
  id: string;
  date: string; // YYYY-MM-DD
  waistCm: number;
  weightKg: number;
  note?: string;
}

export interface CompletedSessionLog {
  id: string;
  /** Date the session was actually completed (YYYY-MM-DD). */
  date: string;
  /** Planned date this session belongs to; equals `date` unless it is a makeup. */
  forDate?: string;
  isMakeup?: boolean;
  dayId: DayId;
  sessionType: SessionType;
  /** Schedule mode active when completed; combined logs satisfy both slots in split mode. */
  scheduleMode?: ScheduleMode;
  completedAt: string; // ISO string
  totalSeconds: number;
  overloadBonus: number;
}

export interface ShadowPtState {
  habitsByDate: Record<string, string[]>;
  completedSessions: CompletedSessionLog[];
  customYoutubeUrls: Record<string, string>; // exercise.id -> raw URL or videoId
  scheduleMode: ScheduleMode;
  facialTightSide: FacialTightSide;
  overloadBonusSeconds: number; // 0, 5, 10, 15, 20, 25, 30
  bodyMetrics: BodyMetricEntry[];
  voiceEnabled: boolean;
  soundEnabled: boolean;
  rkcMaxHoldBestSeconds: number;
  /** First day of the 30-day checklist (YYYY-MM-DD); set on first run. */
  programStartDate: string;
  /** Personal profile used for BMI / protein targets. */
  heightCm: number;
  startWeightKg: number;
}

export type KnowledgeCategory =
  | 'Nguyên lý tập'
  | 'Dinh dưỡng'
  | 'Vận động hằng ngày'
  | 'Mặt & Tư thế'
  | 'Core kiểm soát'
  | 'Quy tắc lịch & tập bù'
  | 'Phục hồi & An toàn'
  | 'Lộ trình 12 tháng';

export interface KnowledgeSection {
  heading: string;
  body?: string;
  bullets?: string[];
}

export interface KnowledgeArticle {
  id: string;
  category: KnowledgeCategory;
  title: string;
  summary: string;
  readMinutes: number;
  quickRules: string[];
  sections: KnowledgeSection[];
}

export interface MealPlanDay {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
  note: string;
}
