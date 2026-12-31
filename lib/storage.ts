import type {
  BodyMetricEntry,
  CompletedSessionLog,
  DayId,
  FacialTightSide,
  SessionType,
  ShadowPtState,
} from './types';
import { DEFAULT_SEED_METRICS } from './workoutData';
import { getDateKey } from './scheduleLogic';
import { isValidDateKey } from './progressCalendar';

export const STORAGE_KEY = 'shadow_pt_state_v1';
export const BACKUP_STORAGE_KEY = 'shadow_pt_state_v1_backup';
export const EXPORT_FORMAT = 'shadow-pt-backup';
export const EXPORT_VERSION = 1;

export function getDefaultShadowPtState(startDate = ''): ShadowPtState {
  return {
    habitsByDate: {},
    completedSessions: [],
    customYoutubeUrls: {},
    facialTightSide: 'unknown',
    overloadBonusSeconds: 0,
    bodyMetrics: DEFAULT_SEED_METRICS,
    voiceEnabled: true,
    soundEnabled: true,
    rkcMaxHoldBestSeconds: 45,
    programStartDate: startDate,
    heightCm: 169,
    startWeightKg: 63,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeHabits(raw: unknown): Record<string, string[]> {
  if (!isRecord(raw)) return {};
  const out: Record<string, string[]> = {};
  for (const [dateKey, list] of Object.entries(raw)) {
    if (!isValidDateKey(dateKey) || !Array.isArray(list)) continue;
    const ids = list.filter((item): item is string => typeof item === 'string');
    if (ids.length > 0) out[dateKey] = ids;
  }
  return out;
}

function sanitizeSessions(raw: unknown): CompletedSessionLog[] {
  if (!Array.isArray(raw)) return [];
  const out: CompletedSessionLog[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const date = typeof item.date === 'string' ? item.date : '';
    if (!isValidDateKey(date)) continue;
    const dayId = Number(item.dayId);
    if (!Number.isInteger(dayId) || dayId < 1 || dayId > 7) continue;
    const sessionType: SessionType | null =
      item.sessionType === 'morning' || item.sessionType === 'evening'
        ? item.sessionType
        : null;
    if (!sessionType) continue;

    const forDate =
      typeof item.forDate === 'string' && isValidDateKey(item.forDate)
        ? item.forDate
        : undefined;
    const totalSeconds = Number(item.totalSeconds);
    const overloadBonus = Number(item.overloadBonus);

    out.push({
      id:
        typeof item.id === 'string' && item.id.length > 0
          ? item.id
          : `sess-${date}-${sessionType}-${out.length}`,
      date,
      ...(forDate && forDate !== date ? { forDate } : {}),
      ...(forDate && forDate !== date
        ? { isMakeup: item.isMakeup !== false }
        : {}),
      dayId: dayId as DayId,
      sessionType,
      completedAt:
        typeof item.completedAt === 'string' ? item.completedAt : new Date(0).toISOString(),
      totalSeconds: Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0,
      overloadBonus: Number.isFinite(overloadBonus) ? overloadBonus : 0,
    });
  }
  return out;
}

function sanitizeMetrics(raw: unknown): BodyMetricEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: BodyMetricEntry[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const date = typeof item.date === 'string' ? item.date : '';
    const waistCm = Number(item.waistCm);
    const weightKg = Number(item.weightKg);
    if (!isValidDateKey(date)) continue;
    if (!Number.isFinite(waistCm) || waistCm < 30 || waistCm > 250) continue;
    if (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 400) continue;
    out.push({
      id: typeof item.id === 'string' && item.id ? item.id : `m-${date}-${out.length}`,
      date,
      waistCm: Math.round(waistCm * 10) / 10,
      weightKg: Math.round(weightKg * 10) / 10,
      ...(typeof item.note === 'string' && item.note.trim()
        ? { note: item.note.trim() }
        : {}),
    });
  }
  return out;
}

/**
 * Pure normalizer shared by localStorage load and backup import. Missing or
 * malformed fields fall back to safe defaults (backward compatible with v1 data).
 */
export function normalizeShadowPtState(
  raw: unknown,
  fallbackStartDate: string
): ShadowPtState {
  const defaults = getDefaultShadowPtState(fallbackStartDate);
  if (!isRecord(raw)) return defaults;

  const tightSide: FacialTightSide =
    raw.facialTightSide === 'left' ||
    raw.facialTightSide === 'right' ||
    raw.facialTightSide === 'unknown'
      ? raw.facialTightSide
      : defaults.facialTightSide;

  const overload = Number(raw.overloadBonusSeconds);
  const rkc = Number(raw.rkcMaxHoldBestSeconds);
  const heightCm = Number(raw.heightCm);
  const startWeightKg = Number(raw.startWeightKg);
  const customYoutubeUrls: Record<string, string> = {};
  if (isRecord(raw.customYoutubeUrls)) {
    for (const [key, value] of Object.entries(raw.customYoutubeUrls)) {
      if (typeof value === 'string' && value.trim()) {
        customYoutubeUrls[key] = value.trim();
      }
    }
  }

  return {
    habitsByDate: sanitizeHabits(raw.habitsByDate),
    completedSessions: sanitizeSessions(raw.completedSessions),
    customYoutubeUrls,
    facialTightSide: tightSide,
    overloadBonusSeconds: Number.isFinite(overload)
      ? Math.max(0, Math.min(30, Math.round(overload)))
      : defaults.overloadBonusSeconds,
    bodyMetrics: Array.isArray(raw.bodyMetrics)
      ? sanitizeMetrics(raw.bodyMetrics)
      : defaults.bodyMetrics,
    voiceEnabled:
      typeof raw.voiceEnabled === 'boolean' ? raw.voiceEnabled : defaults.voiceEnabled,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : defaults.soundEnabled,
    rkcMaxHoldBestSeconds: Number.isFinite(rkc)
      ? Math.max(5, Math.min(600, Math.round(rkc)))
      : defaults.rkcMaxHoldBestSeconds,
    programStartDate:
      typeof raw.programStartDate === 'string' && isValidDateKey(raw.programStartDate)
        ? raw.programStartDate
        : fallbackStartDate,
    heightCm:
      Number.isFinite(heightCm) && heightCm >= 120 && heightCm <= 230
        ? Math.round(heightCm)
        : defaults.heightCm,
    startWeightKg:
      Number.isFinite(startWeightKg) && startWeightKg >= 30 && startWeightKg <= 200
        ? Math.round(startWeightKg * 10) / 10
        : defaults.startWeightKg,
  };
}

export function loadShadowPtState(): ShadowPtState {
  if (typeof window === 'undefined') {
    return getDefaultShadowPtState();
  }

  const todayKey = getDateKey(new Date());

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultShadowPtState(todayKey);
    try {
      return normalizeShadowPtState(JSON.parse(raw), todayKey);
    } catch {
      // Main entry corrupted: fall back to the rolling backup copy if valid.
      const backup = window.localStorage.getItem(BACKUP_STORAGE_KEY);
      if (backup) {
        try {
          return normalizeShadowPtState(JSON.parse(backup), todayKey);
        } catch {
          // Ignore corrupted backup as well.
        }
      }
      return getDefaultShadowPtState(todayKey);
    }
  } catch {
    return getDefaultShadowPtState(todayKey);
  }
}

export function saveShadowPtState(state: ShadowPtState): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota / private-mode errors safely.
  }
}

export function exportShadowPtStateJson(state: ShadowPtState): string {
  return JSON.stringify(
    {
      app: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2
  );
}

export function importShadowPtStateJson(text: string): ShadowPtState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Tệp không phải JSON hợp lệ.');
  }

  const todayKey = getDateKey(new Date());

  if (!isRecord(parsed)) {
    throw new Error('Nội dung sao lưu không đúng định dạng SHADOW PT.');
  }

  const stateCandidate = isRecord(parsed.state) ? parsed.state : parsed;
  const knownKeys = [
    'habitsByDate',
    'completedSessions',
    'customYoutubeUrls',
    'facialTightSide',
    'overloadBonusSeconds',
    'bodyMetrics',
    'programStartDate',
  ];
  const looksLikeShadowState = knownKeys.some((key) => key in stateCandidate);
  if (!looksLikeShadowState) {
    throw new Error('Tệp sao lưu không chứa dữ liệu SHADOW PT.');
  }

  return normalizeShadowPtState(stateCandidate, todayKey);
}
