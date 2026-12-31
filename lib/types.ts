export type DayId = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Thứ 2 ... 7 = Chủ Nhật
export type SessionType = 'morning' | 'evening';
export type FacialTightSide = 'left' | 'right' | 'unknown';
export type ExerciseMethod = 'yielding' | 'overcoming' | 'facial' | 'mobility';
export type NavTab = 'today' | 'workout' | 'schedule' | 'progress';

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
  | 'full-stretch';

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
  isFacial?: boolean;
  facialVariant?: 'morning' | 'evening' | 'deep';
  isMaxHold?: boolean;
  hackCue: string;
  mistakes: string[];
  steps: string[];
  poseKey: PoseKey;
  youtubeQueryEn: string;
  youtubeQueryVi: string;
  defaultVideoId?: string;
}

export interface SessionPlan {
  type: SessionType;
  title: string;
  timeWindow: string;
  durationLabel: string;
  focusTag: string;
  summary: string;
  exercises: ExerciseItem[];
}

export interface DayPlan {
  dayId: DayId;
  dayName: string;
  shortName: string;
  theme: string;
  morning: SessionPlan;
  evening: SessionPlan;
}

export interface HabitDefinition {
  id: string;
  title: string;
  detail: string;
  category: 'Bụng phẳng' | 'Lệch mặt' | 'Dinh dưỡng';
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
  date: string; // YYYY-MM-DD
  dayId: DayId;
  sessionType: SessionType;
  completedAt: string; // ISO string
  totalSeconds: number;
  overloadBonus: number;
}

export interface ShadowPtState {
  habitsByDate: Record<string, string[]>;
  completedSessions: CompletedSessionLog[];
  customYoutubeUrls: Record<string, string>; // exercise.id -> raw URL or videoId
  facialTightSide: FacialTightSide;
  overloadBonusSeconds: number; // 0, 5, 10, 15, 20
  bodyMetrics: BodyMetricEntry[];
  voiceEnabled: boolean;
  soundEnabled: boolean;
  rkcMaxHoldBestSeconds: number;
}
