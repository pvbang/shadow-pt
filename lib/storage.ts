import type { ShadowPtState } from './types';
import { DEFAULT_SEED_METRICS } from './workoutData';

export const STORAGE_KEY = 'shadow_pt_state_v1';

export function getDefaultShadowPtState(): ShadowPtState {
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
  };
}

export function loadShadowPtState(): ShadowPtState {
  if (typeof window === 'undefined') {
    return getDefaultShadowPtState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultShadowPtState();

    const parsed = JSON.parse(raw) as Partial<ShadowPtState>;
    const defaults = getDefaultShadowPtState();

    return {
      habitsByDate:
        parsed.habitsByDate && typeof parsed.habitsByDate === 'object'
          ? parsed.habitsByDate
          : defaults.habitsByDate,
      completedSessions: Array.isArray(parsed.completedSessions)
        ? parsed.completedSessions
        : defaults.completedSessions,
      customYoutubeUrls:
        parsed.customYoutubeUrls && typeof parsed.customYoutubeUrls === 'object'
          ? parsed.customYoutubeUrls
          : defaults.customYoutubeUrls,
      facialTightSide:
        parsed.facialTightSide === 'left' ||
        parsed.facialTightSide === 'right' ||
        parsed.facialTightSide === 'unknown'
          ? parsed.facialTightSide
          : defaults.facialTightSide,
      overloadBonusSeconds:
        typeof parsed.overloadBonusSeconds === 'number' &&
        Number.isFinite(parsed.overloadBonusSeconds)
          ? Math.max(0, Math.min(30, parsed.overloadBonusSeconds))
          : defaults.overloadBonusSeconds,
      bodyMetrics:
        Array.isArray(parsed.bodyMetrics) && parsed.bodyMetrics.length > 0
          ? parsed.bodyMetrics
          : defaults.bodyMetrics,
      voiceEnabled:
        typeof parsed.voiceEnabled === 'boolean'
          ? parsed.voiceEnabled
          : defaults.voiceEnabled,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : defaults.soundEnabled,
      rkcMaxHoldBestSeconds:
        typeof parsed.rkcMaxHoldBestSeconds === 'number' &&
        Number.isFinite(parsed.rkcMaxHoldBestSeconds)
          ? parsed.rkcMaxHoldBestSeconds
          : defaults.rkcMaxHoldBestSeconds,
    };
  } catch {
    return getDefaultShadowPtState();
  }
}

export function saveShadowPtState(state: ShadowPtState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors safely
  }
}
