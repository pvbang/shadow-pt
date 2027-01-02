import type { PoseKey } from './types';
import {
  JOINT_NAMES,
  dotVec,
  getPoseBounds,
  normalizeVec,
  segmentLength,
  subVec,
  type JointName,
  type MotionSpec,
} from './pose3d';
import { POSE_MOTIONS } from './poseMotions';

export interface PoseAuditIssue {
  poseKey: PoseKey;
  frameIndex: number;
  code: string;
  message: string;
}

const BONE_RANGES: Array<{
  label: string;
  a: JointName;
  b: JointName;
  minCm: number;
  maxCm: number;
}> = [
  { label: 'head-neck', a: 'head', b: 'neck', minCm: 9, maxCm: 20 },
  { label: 'neck-chest', a: 'neck', b: 'chest', minCm: 10, maxCm: 28 },
  { label: 'chest-pelvis', a: 'chest', b: 'pelvis', minCm: 22, maxCm: 48 },
  { label: 'shoulders', a: 'leftShoulder', b: 'rightShoulder', minCm: 14, maxCm: 44 },
  { label: 'left-upper-arm', a: 'leftShoulder', b: 'leftElbow', minCm: 18, maxCm: 36 },
  { label: 'right-upper-arm', a: 'rightShoulder', b: 'rightElbow', minCm: 18, maxCm: 36 },
  { label: 'left-forearm', a: 'leftElbow', b: 'leftWrist', minCm: 18, maxCm: 34 },
  { label: 'right-forearm', a: 'rightElbow', b: 'rightWrist', minCm: 18, maxCm: 34 },
  { label: 'left-thigh', a: 'leftHip', b: 'leftKnee', minCm: 28, maxCm: 50 },
  { label: 'right-thigh', a: 'rightHip', b: 'rightKnee', minCm: 28, maxCm: 50 },
  { label: 'left-shin', a: 'leftKnee', b: 'leftAnkle', minCm: 28, maxCm: 48 },
  { label: 'right-shin', a: 'rightKnee', b: 'rightAnkle', minCm: 28, maxCm: 48 },
];

export function auditMotionSpec(spec: MotionSpec): PoseAuditIssue[] {
  const issues: PoseAuditIssue[] = [];
  const boneMinMax = new Map<string, { min: number; max: number }>();

  spec.frames.forEach((frame, frameIndex) => {
    const { joints, face } = frame.pose;

    for (const joint of JOINT_NAMES) {
      const p = joints[joint];
      if (!p.every(Number.isFinite)) {
        issues.push({
          poseKey: spec.key,
          frameIndex,
          code: 'NON_FINITE',
          message: `Joint ${joint} has non-finite coordinate`,
        });
      }
    }

    const bounds = getPoseBounds(frame.pose);
    if (bounds.min[1] < -0.5) {
      issues.push({
        poseKey: spec.key,
        frameIndex,
        code: 'BELOW_FLOOR',
        message: `Pose dips below floor (minY=${bounds.min[1].toFixed(1)})`,
      });
    }
    if (bounds.max[1] >= 200) {
      issues.push({
        poseKey: spec.key,
        frameIndex,
        code: 'TOO_TALL',
        message: `Pose exceeds human height bound (maxY=${bounds.max[1].toFixed(1)})`,
      });
    }

    const faceLen = Math.hypot(face[0], face[1], face[2]);
    if (!Number.isFinite(faceLen) || faceLen < 0.1) {
      issues.push({
        poseKey: spec.key,
        frameIndex,
        code: 'INVALID_FACE',
        message: 'Face direction vector is zero or non-finite',
      });
    } else {
      // Face should not point straight back down the neck into the chest.
      const neckToHead = normalizeVec(subVec(joints.head, joints.neck));
      const faceNorm = normalizeVec(face);
      const backDot = dotVec(faceNorm, neckToHead);
      if (backDot < -0.78) {
        issues.push({
          poseKey: spec.key,
          frameIndex,
          code: 'FACE_BACKWARD',
          message: `Face vector points backward into torso (dot=${backDot.toFixed(2)})`,
        });
      }
    }

    for (const bone of BONE_RANGES) {
      const len = segmentLength(joints[bone.a], joints[bone.b]);
      if (len < bone.minCm || len > bone.maxCm) {
        issues.push({
          poseKey: spec.key,
          frameIndex,
          code: 'BONE_LENGTH',
          message: `${bone.label}=${len.toFixed(1)}cm outside [${bone.minCm}, ${bone.maxCm}]`,
        });
      }
      const prev = boneMinMax.get(bone.label);
      if (!prev) {
        boneMinMax.set(bone.label, { min: len, max: len });
      } else {
        prev.min = Math.min(prev.min, len);
        prev.max = Math.max(prev.max, len);
      }
    }
  });

  // Cross-frame bone drift check (allow multi-posture combo routines slightly more margin).
  const isCombo =
    spec.key === 'full-body-decompression-stretch' ||
    spec.key === 'facial-morning-combo' ||
    spec.key === 'facial-deep-combo' ||
    spec.key === 'facial-evening-tmj';
  const maxRatio = isCombo ? 1.55 : 1.38;
  for (const [label, mm] of boneMinMax.entries()) {
    if (mm.min > 0 && mm.max / mm.min > maxRatio) {
      issues.push({
        poseKey: spec.key,
        frameIndex: -1,
        code: 'BONE_DRIFT',
        message: `${label} stretches across frames (${mm.min.toFixed(1)}cm -> ${mm.max.toFixed(1)}cm)`,
      });
    }
  }

  return issues;
}

export function auditAllPoseMotions(): PoseAuditIssue[] {
  const allIssues: PoseAuditIssue[] = [];
  for (const spec of Object.values(POSE_MOTIONS)) {
    if (!spec) continue;
    allIssues.push(...auditMotionSpec(spec));
  }
  return allIssues;
}
