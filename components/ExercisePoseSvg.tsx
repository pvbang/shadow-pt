'use client';

import React from 'react';
import type { PoseKey } from '@/lib/types';
import { ExercisePoseViewer, type PoseViewMode } from './ExercisePoseViewer';

interface ExercisePoseSvgProps {
  poseKey: PoseKey;
  /** Active body side for unilateral exercises (mirrors the pose when right). */
  side?: 'left' | 'right' | null;
  className?: string;
  /** Auto-animate the movement loop when visible. */
  autoPlay?: boolean;
  defaultMode?: PoseViewMode;
  allowModeToggle?: boolean;
}

/**
 * Backward-compatible wrapper delegating to the unified ExercisePoseViewer
 * (Real-PT multi-step photo + Blender-style Three.js 3D WebGL viewer).
 */
export function ExercisePoseSvg(props: ExercisePoseSvgProps) {
  return <ExercisePoseViewer {...props} />;
}
