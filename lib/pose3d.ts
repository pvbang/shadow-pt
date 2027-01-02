import type { PoseKey } from './types';

export type Vec3 = [number, number, number];

export const JOINT_NAMES = [
  'head',
  'neck',
  'chest',
  'pelvis',
  'leftShoulder',
  'leftElbow',
  'leftWrist',
  'leftHand',
  'leftHip',
  'leftKnee',
  'leftAnkle',
  'leftToe',
  'rightShoulder',
  'rightElbow',
  'rightWrist',
  'rightHand',
  'rightHip',
  'rightKnee',
  'rightAnkle',
  'rightToe',
] as const;

export type JointName = (typeof JOINT_NAMES)[number];
export type PoseJoints = Record<JointName, Vec3>;

export type PalmOrientation =
  | 'neutral'
  | 'pronated'
  | 'supinated'
  | 'open'
  | 'fist'
  | 'prayer'
  | 'cupped'
  | 'floor-flat';

export type FootPose =
  | 'flat-floor'
  | 'toes-tucked'
  | 'pointed'
  | 'dorsiflexed'
  | 'side-edge';

export type MouthState = 'neutral' | 'open-2mm' | 'lips-sealed' | 'blow';

export interface Pose3D {
  joints: PoseJoints;
  /** Facing direction vector in world space (from head center toward the face/nose). */
  face: Vec3;
  /** Hand/palm posture hint for sculpted 3D hands. */
  leftPalm?: PalmOrientation;
  rightPalm?: PalmOrientation;
  /** Foot/ankle posture hint for articulated 3D feet/shoes. */
  leftFoot?: FootPose;
  rightFoot?: FootPose;
  /** Facial expression hints for close-up head/face exercises. */
  eyesClosed?: boolean;
  mouthState?: MouthState;
}

export type BodyZone =
  | 'core'
  | 'upperAbs'
  | 'lowerAbs'
  | 'obliques'
  | 'chest'
  | 'upperBack'
  | 'lats'
  | 'shoulders'
  | 'frontDelts'
  | 'rearDelts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves'
  | 'neck'
  | 'scm'
  | 'jaw'
  | 'temple'
  | 'cheeks'
  | 'eyes'
  | 'pelvic'
  | 'spine';

export type MotionProp = 'floor' | 'wall' | 'doorway' | 'towel';

export interface MotionFrame {
  pose: Pose3D;
  /** Short movement-phase caption shown over the viewer. */
  caption: string;
  /** Seconds to move from this frame to the next. */
  durationSec?: number;
}

export interface ForceArrow {
  joint: JointName;
  delta: Vec3;
  label?: string;
  tone?: 'amber' | 'emerald' | 'rose';
}

export interface PoseCamera {
  /** Degrees around the vertical axis. 0 = front view of a subject facing +Z. */
  yaw: number;
  /** Degrees of downward camera tilt (positive = camera slightly above). */
  pitch?: number;
  /** 1 = whole body; >1 zooms toward `focus`. */
  zoom?: number;
  focus?: JointName;
}

export interface MotionSpec {
  key: PoseKey;
  frames: MotionFrame[];
  camera: PoseCamera;
  zones: BodyZone[];
  /** Joint whose travel between first/last frame is drawn as a movement arrow. */
  track?: { joint: JointName; label?: string };
  arrows?: ForceArrow[];
  props?: MotionProp[];
  wallZ?: number;
  /** Mirror the pose (and view) when the active side is the body's right side. */
  sideSensitive?: boolean;
}

export function v(x: number, y: number, z: number): Vec3 {
  return [x, y, z];
}

export function addVec(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function subVec(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scaleVec(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

export function lerpVec(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function segmentLength(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function jointAngleDeg(a: Vec3, vertex: Vec3, b: Vec3): number {
  const va = subVec(a, vertex);
  const vb = subVec(b, vertex);
  const la = Math.hypot(va[0], va[1], va[2]);
  const lb = Math.hypot(vb[0], vb[1], vb[2]);
  if (la < 1e-6 || lb < 1e-6) return 0;
  const cos = Math.max(-1, Math.min(1, dotVec(va, vb) / (la * lb)));
  return (Math.acos(cos) * 180) / Math.PI;
}

export function lerpPose(a: Pose3D, b: Pose3D, t: number): Pose3D {
  const joints = {} as PoseJoints;
  for (const name of JOINT_NAMES) {
    joints[name] = lerpVec(a.joints[name], b.joints[name], t);
  }
  const pick = t < 0.5 ? a : b;
  return {
    joints,
    face: lerpVec(a.face, b.face, t),
    ...(pick.leftPalm ? { leftPalm: pick.leftPalm } : {}),
    ...(pick.rightPalm ? { rightPalm: pick.rightPalm } : {}),
    ...(pick.leftFoot ? { leftFoot: pick.leftFoot } : {}),
    ...(pick.rightFoot ? { rightFoot: pick.rightFoot } : {}),
    ...(pick.eyesClosed !== undefined ? { eyesClosed: pick.eyesClosed } : {}),
    ...(pick.mouthState ? { mouthState: pick.mouthState } : {}),
  };
}

const STANDING_JOINTS: PoseJoints = {
  head: [0, 155, 2],
  neck: [0, 140, 0],
  chest: [0, 125, 0],
  pelvis: [0, 90, 0],
  leftShoulder: [17, 127, 0],
  leftElbow: [21, 99, 0],
  leftWrist: [22, 72, 2],
  leftHand: [22, 64, 3],
  leftHip: [9, 90, 0],
  leftKnee: [10, 48, 2],
  leftAnkle: [10, 8, 0],
  leftToe: [10, 2, 15],
  rightShoulder: [-17, 127, 0],
  rightElbow: [-21, 99, 0],
  rightWrist: [-22, 72, 2],
  rightHand: [-22, 64, 3],
  rightHip: [-9, 90, 0],
  rightKnee: [-10, 48, 2],
  rightAnkle: [-10, 8, 0],
  rightToe: [-10, 2, 15],
};

/** Supine base: lying on back, head toward -Z, feet toward +Z, face up (+Y). */
const SUPINE_JOINTS: PoseJoints = {
  head: [0, 11, -44],
  neck: [0, 11, -32],
  chest: [0, 11, -18],
  pelvis: [0, 11, 12],
  leftShoulder: [17, 10, -22],
  leftElbow: [21, 6, 4],
  leftWrist: [22, 4, 28],
  leftHand: [22, 4, 36],
  leftHip: [9, 10, 12],
  leftKnee: [10, 10, 54],
  leftAnkle: [10, 8, 96],
  leftToe: [10, 20, 102],
  rightShoulder: [-17, 10, -22],
  rightElbow: [-21, 6, 4],
  rightWrist: [-22, 4, 28],
  rightHand: [-22, 4, 36],
  rightHip: [-9, 10, 12],
  rightKnee: [-10, 10, 54],
  rightAnkle: [-10, 8, 96],
  rightToe: [-10, 20, 102],
};

/** Prone base: lying face down, head toward -Z, feet toward +Z, face down (-Y). */
const PRONE_JOINTS: PoseJoints = {
  head: [0, 12, -44],
  neck: [0, 11, -32],
  chest: [0, 10, -18],
  pelvis: [0, 10, 12],
  leftShoulder: [17, 10, -22],
  leftElbow: [21, 8, 4],
  leftWrist: [22, 6, 28],
  leftHand: [22, 5, 36],
  leftHip: [9, 10, 12],
  leftKnee: [10, 10, 54],
  leftAnkle: [10, 7, 94],
  leftToe: [10, 2, 104],
  rightShoulder: [-17, 10, -22],
  rightElbow: [-21, 8, 4],
  rightWrist: [-22, 6, 28],
  rightHand: [-22, 5, 36],
  rightHip: [-9, 10, 12],
  rightKnee: [-10, 10, 54],
  rightAnkle: [-10, 7, 94],
  rightToe: [-10, 2, 104],
};

export interface PoseMeta {
  leftPalm?: PalmOrientation;
  rightPalm?: PalmOrientation;
  leftFoot?: FootPose;
  rightFoot?: FootPose;
  eyesClosed?: boolean;
  mouthState?: MouthState;
}

function withOverrides(
  base: PoseJoints,
  overrides: Partial<PoseJoints>,
  face: Vec3,
  meta?: PoseMeta
): Pose3D {
  return {
    joints: { ...base, ...overrides },
    face,
    ...(meta?.leftPalm ? { leftPalm: meta.leftPalm } : {}),
    ...(meta?.rightPalm ? { rightPalm: meta.rightPalm } : {}),
    ...(meta?.leftFoot ? { leftFoot: meta.leftFoot } : {}),
    ...(meta?.rightFoot ? { rightFoot: meta.rightFoot } : {}),
    ...(meta?.eyesClosed !== undefined ? { eyesClosed: meta.eyesClosed } : {}),
    ...(meta?.mouthState ? { mouthState: meta.mouthState } : {}),
  };
}

export function poseFromHelper(
  base: PoseJoints,
  face: Vec3,
  overrides: Partial<PoseJoints> = {},
  meta?: PoseMeta
): Pose3D {
  return withOverrides(base, overrides, face, meta);
}

export function standing(
  overrides: Partial<PoseJoints> = {},
  face: Vec3 = [0, 0, 1],
  meta?: PoseMeta
): Pose3D {
  return withOverrides(STANDING_JOINTS, overrides, face, meta);
}

export function supine(
  overrides: Partial<PoseJoints> = {},
  face: Vec3 = [0, 1, 0],
  meta?: PoseMeta
): Pose3D {
  return withOverrides(SUPINE_JOINTS, overrides, face, meta);
}

export function prone(
  overrides: Partial<PoseJoints> = {},
  face: Vec3 = [0, -1, 0],
  meta?: PoseMeta
): Pose3D {
  return withOverrides(PRONE_JOINTS, overrides, face, meta);
}

/** Mirrors a pose across the body's sagittal plane (swaps left/right). */
export function mirrorPose(pose: Pose3D): Pose3D {
  const joints = {} as PoseJoints;
  for (const name of JOINT_NAMES) {
    const vec = pose.joints[name];
    if (name.startsWith('left')) {
      const rightName = `right${name.slice(4)}` as JointName;
      const other = pose.joints[rightName];
      joints[name] = [-other[0], other[1], other[2]];
    } else if (name.startsWith('right')) {
      const leftName = `left${name.slice(5)}` as JointName;
      const other = pose.joints[leftName];
      joints[name] = [-other[0], other[1], other[2]];
    } else {
      joints[name] = [-vec[0], vec[1], vec[2]];
    }
  }
  return {
    joints,
    face: [-pose.face[0], pose.face[1], pose.face[2]],
    ...(pose.rightPalm ? { leftPalm: pose.rightPalm } : {}),
    ...(pose.leftPalm ? { rightPalm: pose.leftPalm } : {}),
    ...(pose.rightFoot ? { leftFoot: pose.rightFoot } : {}),
    ...(pose.leftFoot ? { rightFoot: pose.leftFoot } : {}),
    ...(pose.eyesClosed !== undefined ? { eyesClosed: pose.eyesClosed } : {}),
    ...(pose.mouthState ? { mouthState: pose.mouthState } : {}),
  };
}

/** Small vector offset helper to reduce noise when authoring poses. */
export function offsetJoint(pose: Pose3D, joint: JointName, delta: Vec3): Pose3D {
  return {
    ...pose,
    joints: {
      ...pose.joints,
      [joint]: addVec(pose.joints[joint], delta),
    },
  };
}

export interface ProjectedPoint {
  sx: number;
  sy: number;
  /** Camera-space z; higher = closer to the viewer. */
  depth: number;
}

export interface CameraBasis {
  yawRad: number;
  pitchRad: number;
  scale: number;
  cx: number;
  cy: number;
  origin: Vec3;
  viewWidth: number;
  viewHeight: number;
}

export const VIEW_WIDTH = 360;
export const VIEW_HEIGHT = 300;

/**
 * Builds the orthographic camera basis. yaw=0 looks from +Z toward the origin
 * (front view of a character facing +Z). Positive pitch lifts the camera above.
 */
export function buildCameraBasis(
  camera: PoseCamera,
  focusPoint: Vec3
): CameraBasis {
  const yawDeg = camera.yaw;
  const pitchDeg = camera.pitch ?? 8;
  const zoom = Math.max(0.6, Math.min(4, camera.zoom ?? 1));
  return {
    yawRad: (yawDeg * Math.PI) / 180,
    pitchRad: (pitchDeg * Math.PI) / 180,
    // 1.34px per cm leaves breathing room above the caption strip; zoom crops in.
    scale: 1.34 * zoom,
    cx: VIEW_WIDTH / 2,
    cy: VIEW_HEIGHT * 0.44,
    origin: focusPoint,
    viewWidth: VIEW_WIDTH,
    viewHeight: VIEW_HEIGHT,
  };
}

export function projectPoint(point: Vec3, basis: CameraBasis): ProjectedPoint {
  const dx = point[0] - basis.origin[0];
  const dy = point[1] - basis.origin[1];
  const dz = point[2] - basis.origin[2];

  const cy = Math.cos(basis.yawRad);
  const sy = Math.sin(basis.yawRad);
  const x1 = dx * cy + dz * sy;
  const y1 = dy;
  const z1 = -dx * sy + dz * cy;

  const cp = Math.cos(basis.pitchRad);
  const sp = Math.sin(basis.pitchRad);
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;

  return {
    sx: basis.cx + x1 * basis.scale,
    sy: basis.cy - y2 * basis.scale,
    depth: z2,
  };
}

export function normalizeVec(a: Vec3): Vec3 {
  const len = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / len, a[1] / len, a[2] / len];
}

export function dotVec(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function crossVec(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

/**
 * Builds a strictly right-handed orthonormal basis (x × y = z, det = +1)
 * given a primary +Y axis and a desired +Z normal hint.
 * Prevents reflection matrices (det = -1) that corrupt Three.js quaternions.
 */
export function buildRightHandedBasis(
  yAxisRaw: Vec3,
  zHintRaw: Vec3
): { x: Vec3; y: Vec3; z: Vec3; det: number } {
  const y = normalizeVec(yAxisRaw);
  let zHint = normalizeVec(zHintRaw);
  if (Math.abs(dotVec(y, zHint)) > 0.96) {
    zHint = Math.abs(y[1]) < 0.8 ? [0, 1, 0] : [0, 0, 1];
  }
  // Right-handed: x = normalize(y × zHint), z = normalize(x × y) => x × y = +z
  const x = normalizeVec(crossVec(y, zHint));
  const z = normalizeVec(crossVec(x, y));
  const det = dotVec(crossVec(x, y), z);
  return { x, y, z, det };
}

/** Smallest angle (radians) to rotate a timeline ping-pong style. */
export function getPingPongSample(
  frames: MotionFrame[],
  elapsedSec: number
): { pose: Pose3D; caption: string; segmentIndex: number } {
  if (frames.length === 1) {
    return { pose: frames[0].pose, caption: frames[0].caption, segmentIndex: 0 };
  }
  // Build ping-pong timeline: 0->1->...->n-1->n-2->...->1->0...
  const steps: Array<{ from: number; to: number; duration: number; caption: string }> = [];
  for (let i = 0; i < frames.length - 1; i += 1) {
    steps.push({
      from: i,
      to: i + 1,
      duration: Math.max(0.4, frames[i].durationSec ?? 2.2),
      caption: frames[i + 1].caption,
    });
  }
  for (let i = frames.length - 1; i > 0; i -= 1) {
    steps.push({
      from: i,
      to: i - 1,
      duration: Math.max(0.4, frames[i - 1].durationSec ?? 2.2),
      caption: frames[i - 1].caption,
    });
  }
  const total = steps.reduce((sum, step) => sum + step.duration, 0);
  let t = ((elapsedSec % total) + total) % total;
  let idx = 0;
  while (idx < steps.length - 1 && t >= steps[idx].duration) {
    t -= steps[idx].duration;
    idx += 1;
  }
  const step = steps[idx];
  const raw = Math.min(1, t / step.duration);
  const eased = raw * raw * (3 - 2 * raw);
  return {
    pose: lerpPose(frames[step.from].pose, frames[step.to].pose, eased),
    caption: raw < 0.22 ? frames[step.from].caption : step.caption,
    segmentIndex: idx,
  };
}

export interface MotionBounds {
  min: Vec3;
  max: Vec3;
}

export function getPoseBounds(pose: Pose3D): MotionBounds {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const name of JOINT_NAMES) {
    const p = pose.joints[name];
    for (let i = 0; i < 3; i += 1) {
      min[i] = Math.min(min[i], p[i]);
      max[i] = Math.max(max[i], p[i]);
    }
  }
  return { min, max };
}

/** Focus point for the camera: explicit joint or the middle of the body bounds. */
export function resolveCameraFocus(
  pose: Pose3D,
  camera: PoseCamera
): Vec3 {
  if (camera.focus) return pose.joints[camera.focus];
  if (camera.zoom && camera.zoom > 1.4) {
    // High zoom defaults to upper-body focus when no explicit joint is given.
    return lerpVec(pose.joints.chest, pose.joints.head, 0.35);
  }
  const bounds = getPoseBounds(pose);
  return [
    (bounds.min[0] + bounds.max[0]) / 2,
    (bounds.min[1] + bounds.max[1]) / 2,
    (bounds.min[2] + bounds.max[2]) / 2,
  ];
}
