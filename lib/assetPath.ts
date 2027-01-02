import type { PoseKey } from './types';

function normalizeBasePath(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '/') return '';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

/**
 * Prefixes a root-relative public asset path with NEXT_PUBLIC_BASE_PATH
 * so static assets work identically locally ('') and on GitHub Pages ('/shadow-pt').
 */
export function withBasePath(
  assetPath: string,
  basePathOverride?: string
): string {
  const base = normalizeBasePath(
    basePathOverride !== undefined
      ? basePathOverride
      : process.env.NEXT_PUBLIC_BASE_PATH
  );
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${base}${normalized}`;
}

export function getPoseImagePath(
  poseKey: PoseKey,
  basePathOverride?: string
): string {
  return withBasePath(`/poses/${poseKey}.webp`, basePathOverride);
}

export function getCoachAudioPath(
  relativeClipPath: string,
  basePathOverride?: string
): string {
  const clean = relativeClipPath.replace(/^\/+/, '');
  return withBasePath(`/audio/coach/${clean}`, basePathOverride);
}
