import type {
  ActiveWorkoutCheckpoint,
  ActiveWorkoutPhase,
  BodyMetricEntry,
  CompletedSessionLog,
  DayId,
  FacialTightSide,
  ScheduleMode,
  SessionType,
  ShadowPtState,
} from './types';
import { DEFAULT_SEED_METRICS } from './workoutData';
import { getDateKey } from './scheduleLogic';
import { isValidDateKey } from './progressCalendar';

export const STORAGE_KEY = 'shadow_pt_state_v1';
export const BACKUP_STORAGE_KEY = 'shadow_pt_state_v1_backup';
export const LAST_BACKUP_STORAGE_KEY = 'shadow_pt_last_backup_v1';
export const EXPORT_FORMAT = 'shadow-pt-backup';
export const EXPORT_VERSION = 1;
export const BACKUP_CODE_PLAIN_PREFIX = 'SPT1.';
export const BACKUP_CODE_COMPRESSED_PREFIX = 'SPT1Z.';

export function getDefaultShadowPtState(startDate = ''): ShadowPtState {
  return {
    habitsByDate: {},
    completedSessions: [],
    customYoutubeUrls: {},
    scheduleMode: 'single',
    facialTightSide: 'left',
    overloadBonusSeconds: 0,
    bodyMetrics: DEFAULT_SEED_METRICS,
    voiceEnabled: true,
    soundEnabled: true,
    rkcMaxHoldBestSeconds: 45,
    programStartDate: startDate,
    heightCm: 169,
    startWeightKg: 63,
    activeWorkout: null,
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
    const scheduleMode: ScheduleMode | undefined =
      item.scheduleMode === 'single' || item.scheduleMode === 'split'
        ? item.scheduleMode
        : undefined;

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
      ...(scheduleMode ? { scheduleMode } : {}),
      completedAt:
        typeof item.completedAt === 'string' ? item.completedAt : new Date(0).toISOString(),
      totalSeconds: Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0,
      overloadBonus: Number.isFinite(overloadBonus) ? overloadBonus : 0,
    });
  }
  return out;
}

function sanitizeActiveWorkout(raw: unknown): ActiveWorkoutCheckpoint | null {
  if (!isRecord(raw)) return null;
  const dayId = Number(raw.dayId);
  if (!Number.isInteger(dayId) || dayId < 1 || dayId > 7) return null;
  const sessionType: SessionType | null =
    raw.sessionType === 'morning' || raw.sessionType === 'evening'
      ? raw.sessionType
      : null;
  if (!sessionType) return null;
  const scheduleMode: ScheduleMode | null =
    raw.scheduleMode === 'single' || raw.scheduleMode === 'split'
      ? raw.scheduleMode
      : null;
  if (!scheduleMode) return null;
  const phase: ActiveWorkoutPhase | null =
    raw.phase === 'prepare' || raw.phase === 'work' || raw.phase === 'rest'
      ? raw.phase
      : null;
  if (!phase) return null;
  const facialTightSide: FacialTightSide =
    raw.facialTightSide === 'left' ||
    raw.facialTightSide === 'right' ||
    raw.facialTightSide === 'unknown'
      ? raw.facialTightSide
      : 'unknown';
  const segmentId =
    typeof raw.segmentId === 'string' && raw.segmentId.trim()
      ? raw.segmentId.trim()
      : '';
  if (!segmentId) return null;
  const segmentIndex = Number(raw.currentSegmentIndex);
  const remaining = Number(raw.remainingSeconds);
  const phaseTotal = Number(raw.phaseTotalSeconds);
  const elapsed = Number(raw.elapsedWorkoutSeconds);
  const overload = Number(raw.overloadBonusSeconds);
  if (
    !Number.isInteger(segmentIndex) ||
    segmentIndex < 0 ||
    segmentIndex > 500 ||
    !Number.isFinite(remaining) ||
    remaining < 0 ||
    remaining > 24 * 3600 ||
    !Number.isFinite(phaseTotal) ||
    phaseTotal < 0 ||
    phaseTotal > 24 * 3600 ||
    !Number.isFinite(elapsed) ||
    elapsed < 0 ||
    elapsed > 7 * 24 * 3600
  ) {
    return null;
  }
  const targetDateKey =
    typeof raw.targetDateKey === 'string' && isValidDateKey(raw.targetDateKey)
      ? raw.targetDateKey
      : undefined;
  return {
    dayId: dayId as DayId,
    // Single mode only ever runs the merged evening slot.
    sessionType: scheduleMode === 'single' ? 'evening' : sessionType,
    ...(targetDateKey ? { targetDateKey } : {}),
    scheduleMode,
    facialTightSide,
    overloadBonusSeconds: Number.isFinite(overload)
      ? Math.max(0, Math.min(30, Math.round(overload)))
      : 0,
    segmentId,
    currentSegmentIndex: segmentIndex,
    phase,
    remainingSeconds: Math.round(remaining),
    phaseTotalSeconds: Math.round(phaseTotal),
    elapsedWorkoutSeconds: Math.round(elapsed),
    updatedAt:
      typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date(0).toISOString(),
  };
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

  const scheduleMode: ScheduleMode =
    raw.scheduleMode === 'single' || raw.scheduleMode === 'split'
      ? raw.scheduleMode
      : defaults.scheduleMode;

  const tightSide: FacialTightSide =
    raw.facialTightSide === 'left' ||
    raw.facialTightSide === 'right' ||
    raw.facialTightSide === 'unknown'
      ? raw.facialTightSide
      : defaults.facialTightSide;

  const overload = Number(raw.overloadBonusSeconds);
  const normalizedOverload = Number.isFinite(overload)
    ? Math.max(0, Math.min(30, Math.round(overload)))
    : defaults.overloadBonusSeconds;
  const rkc = Number(raw.rkcMaxHoldBestSeconds);
  const heightCm = Number(raw.heightCm);
  const startWeightKg = Number(raw.startWeightKg);
  // A checkpoint only makes sense when its plan-shaping settings match the saved
  // top-level state; otherwise segments would be rebuilt from different inputs.
  const rawActiveWorkout = sanitizeActiveWorkout(raw.activeWorkout);
  const activeWorkout =
    rawActiveWorkout &&
    rawActiveWorkout.scheduleMode === scheduleMode &&
    rawActiveWorkout.facialTightSide === tightSide &&
    rawActiveWorkout.overloadBonusSeconds === normalizedOverload
      ? rawActiveWorkout
      : null;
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
    scheduleMode,
    facialTightSide: tightSide,
    overloadBonusSeconds: normalizedOverload,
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
    activeWorkout,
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

export function getLastBackupAt(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(LAST_BACKUP_STORAGE_KEY);
    return value && !Number.isNaN(Date.parse(value)) ? value : null;
  } catch {
    return null;
  }
}

export function setLastBackupAt(iso = new Date().toISOString()): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_BACKUP_STORAGE_KEY, iso);
  } catch {
    // Ignore storage quota / private-mode errors safely.
  }
}

/** True when the user has never backed up, or the last backup is older than `intervalDays`. */
export function shouldRemindBackup(
  lastBackupAt: string | null,
  nowMs: number,
  intervalDays = 7
): boolean {
  if (!lastBackupAt) return true;
  const parsed = Date.parse(lastBackupAt);
  if (!Number.isFinite(parsed)) return true;
  if (parsed > nowMs) return false;
  return nowMs - parsed > Math.max(1, intervalDays) * 24 * 60 * 60 * 1000;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) {
    throw new Error('Mã sao lưu chứa ký tự không hợp lệ.');
  }
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  if (padded.length % 4 === 1) {
    throw new Error('Mã sao lưu bị lỗi hoặc bị cắt mất ký tự.');
  }
  const withPadding = padded + '='.repeat((4 - (padded.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(withPadding);
  } catch {
    throw new Error('Mã sao lưu bị lỗi hoặc bị cắt mất ký tự.');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function pumpThrough(
  bytes: Uint8Array,
  transform: CompressionStream | DecompressionStream
): Promise<Uint8Array> {
  const stream = new Blob([bytes as unknown as BlobPart])
    .stream()
    .pipeThrough(transform as unknown as TransformStream<Uint8Array, Uint8Array>);
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Compact, copy-pasteable backup of the whole state. Uses deflate-raw when the
 * browser supports CompressionStream (falls back to plain base64url JSON).
 */
export async function encodeBackupCode(state: ShadowPtState): Promise<string> {
  const payload = JSON.stringify({
    app: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    state,
  });
  const bytes = new TextEncoder().encode(payload);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const compressed = await pumpThrough(bytes, new CompressionStream('deflate-raw'));
      return BACKUP_CODE_COMPRESSED_PREFIX + bytesToBase64Url(compressed);
    } catch {
      // Fall through to the plain encoding below.
    }
  }
  return BACKUP_CODE_PLAIN_PREFIX + bytesToBase64Url(bytes);
}

/**
 * Restores state from a backup code (SPT1Z./SPT1.) or from raw JSON backup text.
 * Delegates validation/normalization to the shared import pipeline.
 */
export async function decodeBackupCode(input: string): Promise<ShadowPtState> {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Chưa dán mã sao lưu.');
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return importShadowPtStateJson(trimmed);
  }
  const compact = trimmed.replace(/\s+/g, '');
  const isCompressed = compact.startsWith(BACKUP_CODE_COMPRESSED_PREFIX);
  const isPlain = compact.startsWith(BACKUP_CODE_PLAIN_PREFIX);
  if (!isCompressed && !isPlain) {
    throw new Error('Mã sao lưu phải bắt đầu bằng SPT1Z. hoặc SPT1. (hoặc dán tệp JSON).');
  }
  const prefix = isCompressed ? BACKUP_CODE_COMPRESSED_PREFIX : BACKUP_CODE_PLAIN_PREFIX;
  let bytes = base64UrlToBytes(compact.slice(prefix.length));
  if (isCompressed) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error(
        'Trình duyệt này không hỗ trợ giải nén mã sao lưu — hãy nhập tệp JSON hoặc mở bằng trình duyệt mới hơn.'
      );
    }
    try {
      bytes = await pumpThrough(bytes, new DecompressionStream('deflate-raw'));
    } catch {
      throw new Error('Mã sao lưu bị lỗi hoặc bị cắt mất ký tự.');
    }
  }
  const text = new TextDecoder().decode(bytes);
  return importShadowPtStateJson(text);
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
    'activeWorkout',
  ];
  const looksLikeShadowState = knownKeys.some((key) => key in stateCandidate);
  if (!looksLikeShadowState) {
    throw new Error('Tệp sao lưu không chứa dữ liệu SHADOW PT.');
  }

  return normalizeShadowPtState(stateCandidate, todayKey);
}
