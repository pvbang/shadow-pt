'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { PoseKey } from '@/lib/types';
import {
  addVec,
  buildRightHandedBasis,
  crossVec,
  dotVec,
  getPingPongSample,
  getPoseBounds,
  lerpPose,
  lerpVec,
  mirrorPose,
  normalizeVec,
  scaleVec,
  subVec,
  type FootPose,
  type ForceArrow,
  type JointName,
  type MotionFrame,
  type PalmOrientation,
  type Pose3D,
  type Vec3,
} from '@/lib/pose3d';
import { getPoseMotion } from '@/lib/poseMotions';

export interface Pose3DCanvasProps {
  poseKey: PoseKey;
  side?: 'left' | 'right' | null;
  className?: string;
  autoPlay?: boolean;
  /** Optional static capture overrides (used for automated multi-angle studio snapshot rendering). */
  initialPhaseIndex?: number;
  initialYaw?: number;
  initialPitch?: number;
  hideControls?: boolean;
  /** Called if WebGL fails to initialize so parent can fall back cleanly. */
  onWebGLError?: () => void;
}

const SCALE = 0.01; // cm -> meters
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => undefined;
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener?.('change', onChange);
  return () => media.removeEventListener?.('change', onChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function toV3(p: Vec3, out = new THREE.Vector3()): THREE.Vector3 {
  return out.set(p[0] * SCALE, p[1] * SCALE, p[2] * SCALE);
}

function mirrorJointName(name: JointName): JointName {
  if (name.startsWith('left')) return `right${name.slice(4)}` as JointName;
  if (name.startsWith('right')) return `left${name.slice(5)}` as JointName;
  return name;
}

/** Creates a smooth anatomical tapered limb geometry aligned along +Y from 0 to 1. */
function createTaperedLimbGeometry(
  rBottom: number,
  rMid: number,
  rTop: number,
  radialSegments = 22
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0001, 0),
    new THREE.Vector2(rBottom * 0.78, 0.03),
    new THREE.Vector2(rBottom, 0.14),
    new THREE.Vector2(rMid * 1.03, 0.38),
    new THREE.Vector2(rMid * 0.98, 0.64),
    new THREE.Vector2(rTop, 0.88),
    new THREE.Vector2(rTop * 0.78, 0.97),
    new THREE.Vector2(0.0001, 1),
  ];
  return new THREE.LatheGeometry(pts, radialSegments);
}

/** Creates a smooth anatomical V-taper torso lathe aligned along +Y from 0 (pelvis) to 0.38 (collar). */
function createTorsoLatheGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0001, -0.02),
    new THREE.Vector2(0.115, 0.01),
    new THREE.Vector2(0.132, 0.05),
    new THREE.Vector2(0.122, 0.12),
    new THREE.Vector2(0.136, 0.21),
    new THREE.Vector2(0.162, 0.30),
    new THREE.Vector2(0.156, 0.35),
    new THREE.Vector2(0.088, 0.385),
    new THREE.Vector2(0.0001, 0.395),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.scale(1.06, 1.0, 0.66);
  return geo;
}

interface LimbMesh {
  mesh: THREE.Mesh;
  baseRadius: number;
}

interface HandRig {
  root: THREE.Group;
  fingersPivot: THREE.Group;
  thumbPivot: THREE.Group;
}

interface FootRig {
  root: THREE.Group;
  forefootPivot: THREE.Group;
}

interface ArrowRig {
  group: THREE.Group;
  shaft: THREE.Mesh;
  head: THREE.Mesh;
}

interface GlowSphere {
  mesh: THREE.Mesh;
  baseScale: number;
}

interface HumanRig {
  root: THREE.Group;
  // Torso sculpted pieces
  torsoGroup: THREE.Group;
  // Head + subtle sculpted landmarks (no uncanny bead eyes)
  headGroup: THREE.Group;
  eyeOpenGroup: THREE.Group;
  eyeClosedGroup: THREE.Group;
  mouthNeutral: THREE.Mesh;
  mouthOpen: THREE.Mesh;
  // Smooth continuous neck
  neckMesh: LimbMesh;
  // Limbs
  lUpperArm: LimbMesh;
  lForearm: LimbMesh;
  rUpperArm: LimbMesh;
  rForearm: LimbMesh;
  lThigh: LimbMesh;
  lShin: LimbMesh;
  rThigh: LimbMesh;
  rShin: LimbMesh;
  // Articulated sculpted hands & feet
  lHand: HandRig;
  rHand: HandRig;
  lFoot: FootRig;
  rFoot: FootRig;
  // Subtle fitted wrist/ankle bands
  lWristBand: THREE.Mesh;
  rWristBand: THREE.Mesh;
  lAnkleBand: THREE.Mesh;
  rAnkleBand: THREE.Mesh;
  // Seamless joint blends
  joints: Record<string, THREE.Mesh>;
  // Contoured muscle highlight pads
  glows: GlowSphere[];
  // Force/motion arrows
  arrows: ArrowRig[];
  // Towel prop (moves with hands)
  towelMesh: THREE.Mesh | null;
}

const UP_Y = new THREE.Vector3(0, 1, 0);

function orientLimbBetween(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3
): void {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-4) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(a);
  dir.divideScalar(len);
  mesh.quaternion.setFromUnitVectors(UP_Y, dir);
  mesh.scale.set(1, len, 1);
}

/**
 * Orients a sculpted 5-finger hand using a STRICTLY RIGHT-HANDED rotation basis (det = +1).
 * Hand local frame:
 *   +Y = wrist -> fingertips
 *   +Z = dorsal (back of hand) normal; -Z = palm surface
 *   +X = radial/ulnar lateral axis
 */
function orientHand(
  hand: HandRig,
  wrist: THREE.Vector3,
  handTip: THREE.Vector3,
  elbow: THREE.Vector3,
  isLeft: boolean,
  palm: PalmOrientation = 'neutral'
): void {
  const rawDir = new THREE.Vector3().subVectors(handTip, wrist);
  const len = rawDir.length();
  if (len < 1e-4) return;

  const isFloorFlat =
    palm === 'floor-flat' ||
    (palm === 'pronated' && wrist.y <= 0.06 && handTip.y <= 0.06);

  const dir = rawDir.clone();
  const pos = wrist.clone();

  if (isFloorFlat) {
    // Lock hand strictly horizontal flush on top of mat (y >= 0.022m)
    dir.y = 0;
    if (dir.lengthSq() < 1e-5) {
      dir.set(0, 0, -1);
    } else {
      dir.normalize();
    }
    pos.y = Math.max(pos.y, 0.024);
  } else {
    dir.divideScalar(len);
  }

  hand.root.position.copy(pos);

  // Desired dorsal (+Z) normal hint in world space
  let dorsalHint: Vec3 = [0, 1, 0];
  if (isFloorFlat) {
    // Back of hand faces straight UP (+Y), palm pressed flat DOWN onto mat
    dorsalHint = [0, 1, 0];
  } else if (palm === 'pronated') {
    dorsalHint = [0, 1, 0];
  } else if (palm === 'supinated') {
    dorsalHint = [0, -1, 0];
  } else if (palm === 'prayer') {
    // Left palm faces -X (toward midline), so dorsal faces +X; right dorsal faces -X
    dorsalHint = isLeft ? [1, 0, 0] : [-1, 0, 0];
  } else if (palm === 'cupped') {
    // Palms facing face (-Z), dorsal facing outward (+Z)
    dorsalHint = [0, 0, 1];
  } else if (palm === 'fist' || palm === 'neutral') {
    // Neutral / hammer: dorsal faces outward away from midline (+X left, -X right)
    const forearm = new THREE.Vector3().subVectors(wrist, elbow);
    if (forearm.y < -0.55) {
      dorsalHint = isLeft ? [1, 0, 0] : [-1, 0, 0];
    } else {
      dorsalHint = isLeft ? [1, 0.15, 0] : [-1, 0.15, 0];
    }
  } else if (palm === 'open') {
    dorsalHint = isLeft ? [0.7, 0.3, 0.5] : [-0.7, 0.3, 0.5];
  }

  const basis = buildRightHandedBasis([dir.x, dir.y, dir.z], dorsalHint);
  const m = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(basis.x[0], basis.x[1], basis.x[2]),
    new THREE.Vector3(basis.y[0], basis.y[1], basis.y[2]),
    new THREE.Vector3(basis.z[0], basis.z[1], basis.z[2])
  );
  hand.root.quaternion.setFromRotationMatrix(m);
  hand.root.scale.set(1, 1, 1);

  // Articulated finger curl & thumb wrap per palm posture (negative X curls fingers INWARD toward -Z palm)
  if (palm === 'fist') {
    hand.fingersPivot.rotation.x = -1.62;
    hand.thumbPivot.rotation.z = isLeft ? 0.18 : -0.18;
    hand.thumbPivot.rotation.x = -0.75;
  } else if (palm === 'cupped') {
    hand.fingersPivot.rotation.x = -0.38;
    hand.thumbPivot.rotation.z = isLeft ? 0.32 : -0.32;
    hand.thumbPivot.rotation.x = -0.22;
  } else if (isFloorFlat || palm === 'prayer') {
    hand.fingersPivot.rotation.x = -0.03; // flat extended fingers
    hand.thumbPivot.rotation.z = isLeft ? 0.42 : -0.42;
    hand.thumbPivot.rotation.x = -0.04;
  } else {
    hand.fingersPivot.rotation.x = -0.18; // relaxed natural slight inward curve
    hand.thumbPivot.rotation.z = isLeft ? 0.38 : -0.38;
    hand.thumbPivot.rotation.x = -0.15;
  }
}

/**
 * Infers a sensible FootPose from ankle/knee/toe geometry when not explicitly authored.
 */
function inferFootPose(
  ankle: THREE.Vector3,
  toe: THREE.Vector3,
  knee: THREE.Vector3
): FootPose {
  const shinY = knee.y - ankle.y;
  if (ankle.y <= 0.14 && toe.y <= 0.05 && shinY > 0.18) {
    return 'flat-floor';
  }
  if (ankle.y <= 0.16 && toe.y <= 0.04 && shinY <= 0.18) {
    return 'toes-tucked';
  }
  return 'pointed';
}

/**
 * Orients an articulated 2-segment sculpted athletic shoe/foot (rearfoot + hinged forefoot).
 * Foot local frame:
 *   +Z = heel -> toe direction
 *   +Y = dorsal/up normal (sole faces -Y)
 *   +X = lateral right
 */
function orientFoot(
  foot: FootRig,
  ankle: THREE.Vector3,
  toe: THREE.Vector3,
  knee: THREE.Vector3,
  isLeft: boolean,
  explicitMode?: FootPose
): void {
  const mode = explicitMode ?? inferFootPose(ankle, toe, knee);
  const pos = ankle.clone();

  if (mode === 'flat-floor') {
    // Sole sits 100% horizontal flush on top of mat (y = 0.015m)
    const fwd = new THREE.Vector3(toe.x - ankle.x, 0, toe.z - ankle.z);
    if (fwd.lengthSq() < 1e-5) fwd.set(0, 0, 1);
    else fwd.normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(up, fwd).normalize();
    const m = new THREE.Matrix4().makeBasis(right, up, fwd);
    pos.y = Math.max(0.058, Math.min(pos.y, 0.095));
    foot.root.position.copy(pos);
    foot.root.quaternion.setFromRotationMatrix(m);
    foot.root.scale.set(1, 1, 1);
    foot.forefootPivot.rotation.x = 0; // flat sole
    return;
  }

  if (mode === 'toes-tucked') {
    // Push-up / Plank / Split-Squat back foot: heel lifted, ball of foot & toes pressed flat forward on mat
    const horiz = new THREE.Vector3(ankle.x - knee.x, 0, ankle.z - knee.z);
    if (horiz.lengthSq() < 1e-5) horiz.set(0, 0, 1);
    else horiz.normalize();
    // Rearfoot points steeply down-forward toward the mat; dorsal (+Y) faces forward (-horiz), sole (-Y) faces back (+horiz)
    const fwd = horiz.clone().multiplyScalar(-0.22).add(new THREE.Vector3(0, -0.975, 0)).normalize();
    const upHint = horiz.clone().negate();
    const right = new THREE.Vector3().crossVectors(upHint, fwd).normalize();
    const trueUp = new THREE.Vector3().crossVectors(fwd, right).normalize();
    const m = new THREE.Matrix4().makeBasis(right, trueUp, fwd);
    pos.y = Math.max(pos.y, 0.12);
    foot.root.position.copy(pos);
    foot.root.quaternion.setFromRotationMatrix(m);
    foot.root.scale.set(1, 1, 1);
    // Hinge forefoot UPWARD toward +Y (dorsal) by ~75° so the toe box lies flat horizontally pointing forward on the mat!
    foot.forefootPivot.rotation.x = -1.28;
    return;
  }

  if (mode === 'side-edge') {
    // Side plank: outer lateral edge of foot resting cleanly on mat
    const fwd = new THREE.Vector3().subVectors(toe, ankle);
    if (fwd.lengthSq() < 1e-5) fwd.set(1, 0, 0);
    else fwd.normalize();
    const shin = new THREE.Vector3().subVectors(knee, ankle).normalize();
    const right = new THREE.Vector3().crossVectors(shin, fwd);
    if (right.lengthSq() < 1e-5) right.set(0, 1, 0);
    else right.normalize();
    const trueUp = new THREE.Vector3().crossVectors(fwd, right).normalize();
    const m = new THREE.Matrix4().makeBasis(right, trueUp, fwd);
    foot.root.position.copy(pos);
    foot.root.quaternion.setFromRotationMatrix(m);
    foot.root.scale.set(1, 1, 1);
    foot.forefootPivot.rotation.x = 0;
    return;
  }

  if (mode === 'dorsiflexed') {
    // Crisp 90° ankle angle perpendicular to shin (dead bug / reverse plank heel drive)
    const shin = new THREE.Vector3().subVectors(knee, ankle);
    if (shin.lengthSq() < 1e-5) shin.set(0, 1, 0);
    else shin.normalize();
    const rawFwd = new THREE.Vector3().subVectors(toe, ankle);
    // Project rawFwd perpendicular to shin
    const fwd = rawFwd.clone().addScaledVector(shin, -rawFwd.dot(shin));
    if (fwd.lengthSq() < 1e-5) fwd.set(0, 1, 0);
    else fwd.normalize();
    const right = new THREE.Vector3().crossVectors(shin, fwd);
    if (right.lengthSq() < 1e-5) right.set(isLeft ? 1 : -1, 0, 0);
    else right.normalize();
    const trueUp = new THREE.Vector3().crossVectors(fwd, right).normalize();
    const m = new THREE.Matrix4().makeBasis(right, trueUp, fwd);
    foot.root.position.copy(pos);
    foot.root.quaternion.setFromRotationMatrix(m);
    foot.root.scale.set(1, 1, 1);
    foot.forefootPivot.rotation.x = 0;
    return;
  }

  // 'pointed' (plantarflexed along ankle -> toe)
  const dir = new THREE.Vector3().subVectors(toe, ankle);
  const len = dir.length();
  if (len < 1e-4) return;
  dir.divideScalar(len);
  let up = new THREE.Vector3(0, 1, 0);
  if (Math.abs(dir.dot(up)) > 0.92) up.set(0, 0, 1);
  const right = new THREE.Vector3().crossVectors(up, dir).normalize();
  const trueUp = new THREE.Vector3().crossVectors(dir, right).normalize();
  const m = new THREE.Matrix4().makeBasis(right, trueUp, dir);
  foot.root.position.copy(pos);
  foot.root.quaternion.setFromRotationMatrix(m);
  foot.root.scale.set(1, 1, 1);
  foot.forefootPivot.rotation.x = 0.14;
}

function createArrowRig(colorHex: number): ArrowRig {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.38,
    roughness: 0.35,
    metalness: 0.15,
  });
  const shaftGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 12);
  shaftGeo.translate(0, 0.5, 0);
  const headGeo = new THREE.ConeGeometry(0.028, 0.065, 14);
  headGeo.translate(0, 0.0325, 0);
  const shaft = new THREE.Mesh(shaftGeo, mat);
  const head = new THREE.Mesh(headGeo, mat);
  group.add(shaft, head);
  return { group, shaft, head };
}

function orientArrow(rig: ArrowRig, from: THREE.Vector3, to: THREE.Vector3): void {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  if (len < 0.04) {
    rig.group.visible = false;
    return;
  }
  rig.group.visible = true;
  dir.divideScalar(len);
  rig.group.position.copy(from);
  rig.group.quaternion.setFromUnitVectors(UP_Y, dir);
  const headLen = Math.min(0.065, len * 0.4);
  const shaftLen = Math.max(0.01, len - headLen);
  rig.shaft.scale.set(1, shaftLen, 1);
  rig.head.position.set(0, shaftLen, 0);
  rig.head.scale.set(1, headLen / 0.065, 1);
}

function buildHumanRig(hasTowel: boolean, arrowColors: number[]): HumanRig {
  const root = new THREE.Group();

  // Warm Blender-Studio Anatomical Mannequin materials (no grey corpse look, no creepy robot eyes)
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdec0a4,
    roughness: 0.56,
    metalness: 0.02,
  });
  const skinDetailMat = new THREE.MeshStandardMaterial({
    color: 0xb89072,
    roughness: 0.62,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.68,
    metalness: 0.06,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.76,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.74,
    metalness: 0.04,
  });
  const shoeUpperMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.58,
    metalness: 0.08,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.52,
    metalness: 0.06,
  });
  const accentLeftMat = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 0.22,
    roughness: 0.4,
  });
  const accentRightMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.22,
    roughness: 0.4,
  });

  // Seamless Sculpted Athletic Torso (origin at pelvis, +Y toward chest, +X toward leftShoulder, +Z forward)
  const torsoGroup = new THREE.Group();
  {
    const torsoMesh = new THREE.Mesh(createTorsoLatheGeometry(), shirtMat);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    torsoGroup.add(torsoMesh);

    // Athletic shorts hip/glute block blended cleanly into lower waist
    const pelvisGeo = new THREE.SphereGeometry(0.126, 24, 18);
    pelvisGeo.scale(1.12, 0.78, 0.76);
    const pelvisMesh = new THREE.Mesh(pelvisGeo, shortsMat);
    pelvisMesh.position.set(0, 0.015, -0.004);
    pelvisMesh.castShadow = true;
    pelvisMesh.receiveShadow = true;
    torsoGroup.add(pelvisMesh);

    // Athletic crewneck shoulder/trapezius fairing smoothly bridging chest to neck
    const trapGeo = new THREE.SphereGeometry(0.105, 22, 16);
    trapGeo.scale(1.42, 0.58, 0.72);
    const trapMesh = new THREE.Mesh(trapGeo, shirtMat);
    trapMesh.position.set(0, 0.375, -0.004);
    trapMesh.castShadow = true;
    torsoGroup.add(trapMesh);
  }
  root.add(torsoGroup);

  // Sleek Blender Sculptural Mannequin Head (clean modern planes, ZERO uncanny face bars)
  const headGroup = new THREE.Group();
  const eyeOpenGroup = new THREE.Group();
  const eyeClosedGroup = new THREE.Group();
  let mouthNeutral: THREE.Mesh;
  let mouthOpen: THREE.Mesh;
  {
    const craniumGeo = new THREE.SphereGeometry(0.095, 28, 22);
    craniumGeo.scale(0.88, 1.05, 0.96);
    const cranium = new THREE.Mesh(craniumGeo, skinMat);
    cranium.castShadow = true;
    headGroup.add(cranium);

    // Smooth sculpted jawline / chin
    const jawGeo = new THREE.SphereGeometry(0.066, 22, 16);
    jawGeo.scale(0.82, 0.94, 0.88);
    const jaw = new THREE.Mesh(jawGeo, skinMat);
    jaw.position.set(0, -0.048, 0.018);
    jaw.castShadow = true;
    headGroup.add(jaw);

    // Styled sculpted short athletic hair cap (unmistakably marks back/top vs front face)
    const hairGeo = new THREE.SphereGeometry(0.099, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.55);
    hairGeo.scale(0.9, 1.04, 1.0);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set(0, 0.014, -0.014);
    hair.rotation.x = -0.26;
    hair.castShadow = true;
    headGroup.add(hair);

    // Smooth sculpted nose ridge (clean anatomical facing cue, no cartoon face features)
    const noseGeo = new THREE.CapsuleGeometry(0.0085, 0.022, 6, 10);
    noseGeo.rotateX(0.24);
    const nose = new THREE.Mesh(noseGeo, skinMat);
    nose.position.set(0, -0.004, 0.091);
    headGroup.add(nose);

    // Sculpted ears
    const earGeo = new THREE.SphereGeometry(0.019, 12, 10);
    earGeo.scale(0.42, 1.15, 0.72);
    const earL = new THREE.Mesh(earGeo, skinMat);
    earL.position.set(0.084, -0.006, -0.006);
    const earR = new THREE.Mesh(earGeo, skinMat);
    earR.position.set(-0.084, -0.006, -0.006);
    headGroup.add(earL, earR);

    // Keep subtle hidden landmark placeholders for facial close-up state compatibility
    headGroup.add(eyeOpenGroup);
    const closedGeo = new THREE.CapsuleGeometry(0.0025, 0.015, 4, 8);
    closedGeo.rotateZ(Math.PI / 2);
    const closedL = new THREE.Mesh(closedGeo, skinDetailMat);
    closedL.position.set(0.028, 0.006, 0.086);
    const closedR = new THREE.Mesh(closedGeo, skinDetailMat);
    closedR.position.set(-0.028, 0.006, 0.086);
    eyeClosedGroup.add(closedL, closedR);
    eyeClosedGroup.visible = false;
    headGroup.add(eyeClosedGroup);

    const mNeutralGeo = new THREE.SphereGeometry(0.001, 4, 4);
    mouthNeutral = new THREE.Mesh(mNeutralGeo, skinDetailMat);
    mouthNeutral.visible = false;
    const mOpenGeo = new THREE.CapsuleGeometry(0.0045, 0.018, 4, 8);
    mOpenGeo.rotateZ(Math.PI / 2);
    mouthOpen = new THREE.Mesh(mOpenGeo, skinDetailMat);
    mouthOpen.position.set(0, -0.045, 0.082);
    mouthOpen.visible = false;
    headGroup.add(mouthNeutral, mouthOpen);
  }
  root.add(headGroup);

  const makeLimb = (rBot: number, rMid: number, rTop: number, mat: THREE.Material): LimbMesh => {
    const geo = createTaperedLimbGeometry(rBot, rMid, rTop);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return { mesh, baseRadius: rMid };
  };

  // Single seamless continuous neck from upper chest to head base
  const neckMesh = makeLimb(0.056, 0.049, 0.044, skinMat);

  const lUpperArm = makeLimb(0.046, 0.048, 0.036, skinMat);
  const lForearm = makeLimb(0.036, 0.033, 0.025, skinMat);
  const rUpperArm = makeLimb(0.046, 0.048, 0.036, skinMat);
  const rForearm = makeLimb(0.036, 0.033, 0.025, skinMat);

  const lThigh = makeLimb(0.075, 0.072, 0.051, shortsMat);
  const lShin = makeLimb(0.048, 0.049, 0.033, skinMat);
  const rThigh = makeLimb(0.075, 0.072, 0.051, shortsMat);
  const rShin = makeLimb(0.048, 0.049, 0.033, skinMat);

  // Sculpted Anatomical 5-Finger Hand (+Y = fingertips, +Z = dorsal, -Z = palm)
  const makeHand = (isLeft: boolean): HandRig => {
    const g = new THREE.Group();
    const palmGeo = new THREE.SphereGeometry(0.042, 16, 12);
    palmGeo.scale(0.84, 1.05, 0.34);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, 0.04, 0);
    palm.castShadow = true;
    g.add(palm);

    // 4 individually sculpted tapered fingers pivoting at knuckles (y = 0.075)
    const fingersPivot = new THREE.Group();
    fingersPivot.position.set(0, 0.074, 0);
    const fingerSpecs = [
      { x: -0.024, len: 0.056, r: 0.0072 }, // index / pinky depending on side
      { x: -0.008, len: 0.064, r: 0.0076 },
      { x: 0.008, len: 0.060, r: 0.0074 },
      { x: 0.024, len: 0.048, r: 0.0066 },
    ];
    for (const f of fingerSpecs) {
      const fx = isLeft ? f.x : -f.x;
      const fGeo = new THREE.CapsuleGeometry(f.r, f.len - f.r * 2, 5, 8);
      const fMesh = new THREE.Mesh(fGeo, skinMat);
      fMesh.position.set(fx, f.len * 0.5, 0);
      fMesh.castShadow = true;
      fingersPivot.add(fMesh);
    }
    g.add(fingersPivot);

    // Articulated anatomical thumb
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(isLeft ? -0.032 : 0.032, 0.032, -0.004);
    const thumbGeo = new THREE.CapsuleGeometry(0.0088, 0.034, 5, 8);
    const thumbMesh = new THREE.Mesh(thumbGeo, skinMat);
    thumbMesh.position.set(0, 0.022, 0);
    thumbMesh.castShadow = true;
    thumbPivot.add(thumbMesh);
    g.add(thumbPivot);

    root.add(g);
    return { root: g, fingersPivot, thumbPivot };
  };
  const lHand = makeHand(true);
  const rHand = makeHand(false);

  // Sleek Unified 2-Segment Sculpted Athletic Trainer (+Z = forward, +Y = up, sole at y = -0.056)
  const makeFoot = (isLeft: boolean): FootRig => {
    const g = new THREE.Group();
    const tabMat = isLeft ? accentLeftMat : accentRightMat;

    // Smooth sculpted rearfoot + midfoot upper
    const upperGeo = new THREE.CapsuleGeometry(0.036, 0.075, 8, 16);
    upperGeo.rotateX(Math.PI / 2);
    upperGeo.scale(0.95, 0.78, 1.0);
    const upper = new THREE.Mesh(upperGeo, shoeUpperMat);
    upper.position.set(0, -0.026, 0.042);
    upper.castShadow = true;
    g.add(upper);

    // Smooth rounded rear midsole hugging the upper (NO harsh rectangular surfboard)
    const rearSoleGeo = new THREE.CapsuleGeometry(0.034, 0.072, 6, 14);
    rearSoleGeo.rotateX(Math.PI / 2);
    rearSoleGeo.scale(0.98, 0.32, 1.02);
    const rearSole = new THREE.Mesh(rearSoleGeo, shoeSoleMat);
    rearSole.position.set(0, -0.047, 0.042);
    rearSole.castShadow = true;
    g.add(rearSole);

    // Subtle L/R heel accent strip
    const tabGeo = new THREE.CapsuleGeometry(0.006, 0.016, 4, 8);
    const tab = new THREE.Mesh(tabGeo, tabMat);
    tab.position.set(0, -0.018, -0.024);
    g.add(tab);

    // Hinged forefoot / toe box pivoting cleanly at ball of foot (z = 0.092, y = -0.044)
    const forefootPivot = new THREE.Group();
    forefootPivot.position.set(0, -0.044, 0.092);

    const toeUpperGeo = new THREE.SphereGeometry(0.035, 16, 12);
    toeUpperGeo.scale(0.96, 0.54, 1.25);
    const toeUpper = new THREE.Mesh(toeUpperGeo, shoeUpperMat);
    toeUpper.position.set(0, 0.012, 0.028);
    toeUpper.castShadow = true;
    forefootPivot.add(toeUpper);

    const toeSoleGeo = new THREE.SphereGeometry(0.034, 14, 10);
    toeSoleGeo.scale(0.98, 0.24, 1.26);
    const toeSole = new THREE.Mesh(toeSoleGeo, shoeSoleMat);
    toeSole.position.set(0, -0.003, 0.028);
    toeSole.castShadow = true;
    forefootPivot.add(toeSole);

    g.add(forefootPivot);
    root.add(g);
    return { root: g, forefootPivot };
  };
  const lFoot = makeFoot(true);
  const rFoot = makeFoot(false);

  // Subtle fitted left (teal) / right (sky) athletic bands closely hugging wrist & ankle
  const bandGeoW = new THREE.TorusGeometry(0.027, 0.0042, 8, 18);
  const bandGeoA = new THREE.TorusGeometry(0.035, 0.0048, 8, 18);
  const lWristBand = new THREE.Mesh(bandGeoW, accentLeftMat);
  const rWristBand = new THREE.Mesh(bandGeoW, accentRightMat);
  const lAnkleBand = new THREE.Mesh(bandGeoA, accentLeftMat);
  const rAnkleBand = new THREE.Mesh(bandGeoA, accentRightMat);
  root.add(lWristBand, rWristBand, lAnkleBand, rAnkleBand);

  // Seamless joint blend spheres tightly matched to limb radius & matching skin/fabric material
  const jointSpecs: Array<[JointName, number, THREE.Material]> = [
    ['leftShoulder', 0.052, shirtMat],
    ['rightShoulder', 0.052, shirtMat],
    ['leftElbow', 0.036, skinMat],
    ['rightElbow', 0.036, skinMat],
    ['leftHip', 0.068, shortsMat],
    ['rightHip', 0.068, shortsMat],
    ['leftKnee', 0.047, skinMat],
    ['rightKnee', 0.047, skinMat],
    ['leftAnkle', 0.033, skinMat],
    ['rightAnkle', 0.033, skinMat],
  ];
  const joints: Record<string, THREE.Mesh> = {};
  for (const [name, radius, mat] of jointSpecs) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 14), mat);
    mesh.castShadow = true;
    root.add(mesh);
    joints[name] = mesh;
  }

  // Subtle contoured anatomical muscle highlights (warm coral-amber, NO giant purple soap bubbles)
  const glows: GlowSphere[] = [];
  const glowGeo = new THREE.SphereGeometry(1, 16, 14);
  for (let i = 0; i < 12; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(glowGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    glows.push({ mesh, baseScale: 0.06 });
  }

  // Force/motion arrows
  const arrows = arrowColors.map((hex) => {
    const rig = createArrowRig(hex);
    root.add(rig.group);
    return rig;
  });

  // Optional wide folded towel prop
  let towelMesh: THREE.Mesh | null = null;
  if (hasTowel) {
    const towelGeo = new THREE.BoxGeometry(1, 0.018, 1);
    const towelMat = new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      roughness: 0.88,
      metalness: 0.02,
    });
    towelMesh = new THREE.Mesh(towelGeo, towelMat);
    towelMesh.receiveShadow = true;
    towelMesh.castShadow = true;
    root.add(towelMesh);
  }

  return {
    root,
    torsoGroup,
    headGroup,
    eyeOpenGroup,
    eyeClosedGroup,
    mouthNeutral,
    mouthOpen,
    neckMesh,
    lUpperArm,
    lForearm,
    rUpperArm,
    rForearm,
    lThigh,
    lShin,
    rThigh,
    rShin,
    lHand,
    rHand,
    lFoot,
    rFoot,
    lWristBand,
    rWristBand,
    lAnkleBand,
    rAnkleBand,
    joints,
    glows,
    arrows,
    towelMesh,
  };
}

function updateHumanRig(
  rig: HumanRig,
  pose: Pose3D,
  zones: Set<string>,
  arrowsSpec: Array<{ from: Vec3; to: Vec3 }>,
  pulseTime: number
): void {
  const j = pose.joints;
  const vMap: Record<JointName, THREE.Vector3> = {} as Record<JointName, THREE.Vector3>;
  for (const k of Object.keys(j) as JointName[]) {
    vMap[k] = toV3(j[k]);
  }

  // Update joints
  for (const [name, mesh] of Object.entries(rig.joints)) {
    mesh.position.copy(vMap[name as JointName]);
  }

  // Update torso orientation
  {
    const pelvis = vMap.pelvis;
    const chest = vMap.chest;
    const up = new THREE.Vector3().subVectors(chest, pelvis);
    const torsoLen = Math.max(0.18, up.length());
    up.normalize();

    const shVec = new THREE.Vector3().subVectors(vMap.leftShoulder, vMap.rightShoulder);
    const lat = shVec.clone().addScaledVector(up, -shVec.dot(up));
    if (lat.lengthSq() < 1e-5) lat.set(1, 0, 0);
    else lat.normalize();

    // Forward (+Z in torso local space) = cross(lat, up) since leftShoulder is +X, up is +Y
    const fwd = new THREE.Vector3().crossVectors(lat, up).normalize();
    // Ensure fwd roughly aligns with face direction when upright/prone/supine
    const faceV = new THREE.Vector3(pose.face[0], pose.face[1], pose.face[2]).normalize();
    if (fwd.dot(faceV) < -0.35) {
      fwd.negate();
      lat.negate();
    }
    const trueLat = new THREE.Vector3().crossVectors(up, fwd).normalize();
    const rot = new THREE.Matrix4().makeBasis(trueLat, up, fwd);
    rig.torsoGroup.position.copy(pelvis);
    rig.torsoGroup.quaternion.setFromRotationMatrix(rot);
    rig.torsoGroup.scale.set(1, torsoLen / 0.35, 1);
  }

  // Update head orientation & facial expression
  {
    const headPos = vMap.head;
    const neckUp = new THREE.Vector3().subVectors(headPos, vMap.neck);
    if (neckUp.lengthSq() < 1e-5) neckUp.set(0, 1, 0);
    else neckUp.normalize();

    const faceDir = new THREE.Vector3(pose.face[0], pose.face[1], pose.face[2]);
    if (faceDir.lengthSq() < 1e-5) faceDir.set(0, 0, 1);
    else faceDir.normalize();

    const orthoUp = neckUp.clone().addScaledVector(faceDir, -neckUp.dot(faceDir));
    if (orthoUp.lengthSq() < 1e-5) orthoUp.set(0, 1, 0);
    else orthoUp.normalize();

    const right = new THREE.Vector3().crossVectors(orthoUp, faceDir).normalize();
    const m = new THREE.Matrix4().makeBasis(right, orthoUp, faceDir);
    rig.headGroup.position.copy(headPos);
    rig.headGroup.quaternion.setFromRotationMatrix(m);

    const closed = Boolean(pose.eyesClosed);
    rig.eyeOpenGroup.visible = !closed;
    rig.eyeClosedGroup.visible = closed;
    const openMouth = pose.mouthState === 'open-2mm' || pose.mouthState === 'blow';
    rig.mouthNeutral.visible = !openMouth;
    rig.mouthOpen.visible = openMouth;
  }

  // Update limbs (anatomical neck length from collar into skull base)
  const neckStart = new THREE.Vector3().lerpVectors(vMap.chest, vMap.neck, 0.55);
  const neckEnd = new THREE.Vector3().lerpVectors(vMap.neck, vMap.head, 0.72);
  orientLimbBetween(rig.neckMesh.mesh, neckStart, neckEnd);
  orientLimbBetween(rig.lUpperArm.mesh, vMap.leftShoulder, vMap.leftElbow);
  orientLimbBetween(rig.lForearm.mesh, vMap.leftElbow, vMap.leftWrist);
  orientLimbBetween(rig.rUpperArm.mesh, vMap.rightShoulder, vMap.rightElbow);
  orientLimbBetween(rig.rForearm.mesh, vMap.rightElbow, vMap.rightWrist);
  orientLimbBetween(rig.lThigh.mesh, vMap.leftHip, vMap.leftKnee);
  orientLimbBetween(rig.lShin.mesh, vMap.leftKnee, vMap.leftAnkle);
  orientLimbBetween(rig.rThigh.mesh, vMap.rightHip, vMap.rightKnee);
  orientLimbBetween(rig.rShin.mesh, vMap.rightKnee, vMap.rightAnkle);

  // Update articulated hands & feet
  orientHand(rig.lHand, vMap.leftWrist, vMap.leftHand, vMap.leftElbow, true, pose.leftPalm);
  orientHand(rig.rHand, vMap.rightWrist, vMap.rightHand, vMap.rightElbow, false, pose.rightPalm);
  orientFoot(rig.lFoot, vMap.leftAnkle, vMap.leftToe, vMap.leftKnee, true, pose.leftFoot);
  orientFoot(rig.rFoot, vMap.rightAnkle, vMap.rightToe, vMap.rightKnee, false, pose.rightFoot);

  // Position side indicator wrist/ankle bands
  const orientBand = (band: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) => {
    const dir = new THREE.Vector3().subVectors(to, from);
    if (dir.lengthSq() < 1e-6) return;
    dir.normalize();
    band.position.copy(to).addScaledVector(dir, -0.025);
    band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  };
  orientBand(rig.lWristBand, vMap.leftElbow, vMap.leftWrist);
  orientBand(rig.rWristBand, vMap.rightElbow, vMap.rightWrist);
  orientBand(rig.lAnkleBand, vMap.leftKnee, vMap.leftAnkle);
  orientBand(rig.rAnkleBand, vMap.rightKnee, vMap.rightAnkle);

  // Towel prop tracks wrists/hands
  if (rig.towelMesh) {
    const xs = [j.leftWrist[0], j.rightWrist[0], j.leftHand[0], j.rightHand[0]];
    const zs = [j.leftWrist[2], j.rightWrist[2], j.leftHand[2], j.rightHand[2]];
    const minX = Math.min(...xs) - 10;
    const maxX = Math.max(...xs) + 10;
    const minZ = Math.min(...zs) - 7;
    const maxZ = Math.max(...zs) + 7;
    rig.towelMesh.position.set(
      ((minX + maxX) / 2) * SCALE,
      0.01,
      ((minZ + maxZ) / 2) * SCALE
    );
    rig.towelMesh.scale.set(
      Math.max(0.24, (maxX - minX) * SCALE),
      1,
      Math.max(0.18, (maxZ - minZ) * SCALE)
    );
  }

  // Muscle glow overlays
  const glowTargets: Array<{ p: Vec3; r: number }> = [];
  const spineDir = normalizeVec(subVec(j.pelvis, j.chest));
  const shVec = subVec(j.leftShoulder, j.rightShoulder);
  const lat = normalizeVec(
    subVec(
      shVec,
      scaleVec(spineDir, dotVec(shVec, spineDir) / (dotVec(spineDir, spineDir) || 1))
    )
  );
  const headUp = normalizeVec(subVec(j.head, j.neck));
  const faceF = normalizeVec(pose.face);
  let headSide = normalizeVec(crossVec(headUp, faceF));
  if (Math.hypot(headSide[0], headSide[1], headSide[2]) < 0.2) {
    headSide = normalizeVec(crossVec(headUp, [0, 0, 1]));
  }
  const R = 10.5;
  const pushGlow = (p: Vec3, r: number) => {
    if (glowTargets.length < rig.glows.length) glowTargets.push({ p, r });
  };
  if (zones.has('core')) pushGlow(lerpVec(j.chest, j.pelvis, 0.72), 11);
  if (zones.has('upperAbs')) pushGlow(lerpVec(j.chest, j.pelvis, 0.45), 9.5);
  if (zones.has('lowerAbs')) pushGlow(lerpVec(j.chest, j.pelvis, 0.9), 9.5);
  if (zones.has('obliques')) {
    const base = lerpVec(j.chest, j.pelvis, 0.74);
    pushGlow(addVec(base, scaleVec(lat, 11)), 7.5);
    pushGlow(addVec(base, scaleVec(lat, -11)), 7.5);
  }
  if (zones.has('chest') || zones.has('upperBack')) {
    pushGlow(lerpVec(j.chest, j.pelvis, 0.16), 11.5);
  }
  if (zones.has('lats')) {
    const base = lerpVec(j.chest, j.pelvis, 0.36);
    pushGlow(addVec(base, scaleVec(lat, 12)), 8.5);
    pushGlow(addVec(base, scaleVec(lat, -12)), 8.5);
  }
  if (zones.has('shoulders') || zones.has('frontDelts') || zones.has('rearDelts')) {
    pushGlow(j.leftShoulder, 7.5);
    pushGlow(j.rightShoulder, 7.5);
  }
  if (zones.has('biceps') || zones.has('triceps')) {
    pushGlow(lerpVec(j.leftShoulder, j.leftElbow, 0.55), 5.8);
    pushGlow(lerpVec(j.rightShoulder, j.rightElbow, 0.55), 5.8);
  }
  if (zones.has('forearms')) {
    pushGlow(lerpVec(j.leftElbow, j.leftWrist, 0.5), 4.8);
  }
  if (zones.has('glutes')) pushGlow(addVec(j.pelvis, scaleVec(spineDir, 4)), 10.5);
  if (zones.has('quads') || zones.has('hamstrings')) {
    pushGlow(lerpVec(j.leftHip, j.leftKnee, 0.5), 8);
    pushGlow(lerpVec(j.rightHip, j.rightKnee, 0.5), 8);
  }
  if (zones.has('neck')) pushGlow(lerpVec(j.neck, j.head, 0.2), 6);
  if (zones.has('scm')) {
    const base = lerpVec(j.neck, j.head, 0.32);
    pushGlow(addVec(base, scaleVec(lat, 4.5)), 4.5);
    pushGlow(addVec(base, scaleVec(lat, -4.5)), 4.5);
  }
  if (zones.has('jaw')) {
    const base = addVec(j.head, scaleVec(headUp, -R * 0.5));
    pushGlow(addVec(base, scaleVec(headSide, R * 0.52)), 4.5);
    pushGlow(addVec(base, scaleVec(headSide, -R * 0.52)), 4.5);
  }
  if (zones.has('temple')) {
    const base = addVec(j.head, scaleVec(headUp, R * 0.24));
    pushGlow(addVec(base, scaleVec(headSide, R * 0.78)), 4.2);
    pushGlow(addVec(base, scaleVec(headSide, -R * 0.78)), 4.2);
  }
  if (zones.has('eyes')) {
    pushGlow(addVec(addVec(j.head, scaleVec(faceF, R * 0.85)), scaleVec(headUp, R * 0.1)), 5.5);
  }
  if (zones.has('pelvic')) pushGlow(addVec(j.pelvis, scaleVec(spineDir, 2)), 9.5);
  if (zones.has('spine')) {
    pushGlow(lerpVec(j.chest, j.pelvis, 0.3), 7.5);
    pushGlow(lerpVec(j.chest, j.pelvis, 0.75), 7.5);
  }

  // Keep mannequin silhouette clean without distracting protruding glow blobs
  for (let i = 0; i < rig.glows.length; i += 1) {
    rig.glows[i].mesh.visible = false;
  }

  // Arrows
  for (let i = 0; i < rig.arrows.length; i += 1) {
    const spec = arrowsSpec[i];
    if (!spec) {
      rig.arrows[i].group.visible = false;
    } else {
      orientArrow(rig.arrows[i], toV3(spec.from), toV3(spec.to));
    }
  }
}

type CameraPreset = 'default' | 'front' | 'side' | 'top' | 'back';

export function Pose3DCanvas({
  poseKey,
  side = null,
  className = 'w-full h-72 sm:h-80',
  autoPlay = true,
  initialPhaseIndex,
  initialYaw,
  initialPitch,
  hideControls = false,
  onWebGLError,
}: Pose3DCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const motion = useMemo(() => getPoseMotion(poseKey), [poseKey]);
  const mirrored = Boolean(motion.sideSensitive && side === 'right');

  const frames: MotionFrame[] = useMemo(() => {
    if (!mirrored) return motion.frames;
    return motion.frames.map((f) => ({ ...f, pose: mirrorPose(f.pose) }));
  }, [motion.frames, mirrored]);

  const arrows: ForceArrow[] = useMemo(() => {
    if (!motion.arrows) return [];
    if (!mirrored) return motion.arrows;
    return motion.arrows.map((a) => ({
      ...a,
      joint: mirrorJointName(a.joint),
      delta: [-a.delta[0], a.delta[1], a.delta[2]],
    }));
  }, [motion.arrows, mirrored]);

  const track = useMemo(() => {
    if (!motion.track) return null;
    return {
      ...motion.track,
      joint: mirrored ? mirrorJointName(motion.track.joint) : motion.track.joint,
    };
  }, [motion.track, mirrored]);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const baseYaw = initialYaw ?? (mirrored ? -motion.camera.yaw : motion.camera.yaw);
  const basePitch = clamp(initialPitch ?? motion.camera.pitch ?? 10, -15, 65);
  const baseZoom = clamp(motion.camera.zoom ?? 1, 0.72, 2.2);

  const initialManualProgress =
    initialPhaseIndex !== undefined && frames.length > 1
      ? clamp(initialPhaseIndex / (frames.length - 1), 0, 1)
      : initialPhaseIndex !== undefined
      ? 0
      : null;

  const [yawDeg, setYawDeg] = useState(baseYaw);
  const [pitchDeg, setPitchDeg] = useState(basePitch);
  const [zoomMul, setZoomMul] = useState(1);
  const [activePreset, setActivePreset] = useState<CameraPreset>('default');
  const [isPlaying, setIsPlaying] = useState(
    initialManualProgress !== null ? false : autoPlay
  );
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [manualProgress, setManualProgress] = useState<number | null>(
    initialManualProgress
  );
  const [caption, setCaption] = useState(
    frames[initialPhaseIndex ?? 0]?.caption ?? frames[0]?.caption ?? ''
  );
  const [activePhaseIdx, setActivePhaseIdx] = useState(initialPhaseIndex ?? 0);
  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef({
    yaw: baseYaw,
    pitch: basePitch,
    zoomMul: 1,
    isPlaying: initialManualProgress !== null ? false : autoPlay,
    speed: 1 as 0.5 | 1,
    manualProgress: initialManualProgress,
    elapsed: 0,
    reducedMotion: prefersReducedMotion,
  });

  useEffect(() => {
    stateRef.current.yaw = yawDeg;
    stateRef.current.pitch = pitchDeg;
    stateRef.current.zoomMul = zoomMul;
    stateRef.current.isPlaying = isPlaying;
    stateRef.current.speed = speed;
    stateRef.current.manualProgress = manualProgress;
    stateRef.current.reducedMotion = prefersReducedMotion;
  }, [yawDeg, pitchDeg, zoomMul, isPlaying, speed, manualProgress, prefersReducedMotion]);

  // Compute stable camera focus & fit distance across all frames of this exercise
  const cameraFit = useMemo(() => {
    const first = frames[0].pose;
    if (motion.camera.focus) {
      const f = first.joints[motion.camera.focus];
      const baseDist = motion.camera.focus === 'chest' ? 1.55 : 0.98;
      return {
        target: toV3(f),
        radius: baseDist / Math.max(0.85, baseZoom * 0.72),
      };
    }
    const min: Vec3 = [Infinity, Infinity, Infinity];
    const max: Vec3 = [-Infinity, -Infinity, -Infinity];
    for (const f of frames) {
      const b = getPoseBounds(f.pose);
      for (let i = 0; i < 3; i += 1) {
        min[i] = Math.min(min[i], b.min[i]);
        max[i] = Math.max(max[i], b.max[i]);
      }
    }
    const cx = ((min[0] + max[0]) / 2) * SCALE;
    const cy = ((min[1] + max[1]) / 2) * SCALE;
    const cz = ((min[2] + max[2]) / 2) * SCALE;
    const span = Math.max(
      (max[0] - min[0]) * SCALE,
      (max[1] - min[1]) * SCALE,
      (max[2] - min[2]) * SCALE,
      0.85
    );
    return {
      target: new THREE.Vector3(cx, cy, cz),
      radius: (span * 1.48) / Math.max(0.78, baseZoom),
    };
  }, [frames, motion.camera.focus, baseZoom]);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startYaw: yawDeg,
      startPitch: pitchDeg,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    setActivePreset('default');
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setYawDeg(drag.startYaw - dx * 0.55);
    setPitchDeg(clamp(drag.startPitch + dy * 0.32, -12, 72));
  };

  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
  };

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    if (preset === 'default') {
      setYawDeg(baseYaw);
      setPitchDeg(basePitch);
      setZoomMul(1);
    } else if (preset === 'front') {
      setYawDeg(0);
      setPitchDeg(8);
    } else if (preset === 'side') {
      setYawDeg(90);
      setPitchDeg(8);
    } else if (preset === 'top') {
      setYawDeg(baseYaw);
      setPitchDeg(62);
    } else if (preset === 'back') {
      setYawDeg(180);
      setPitchDeg(10);
    }
  };

  const jumpToPhase = (phaseIndex: number) => {
    const maxIdx = Math.max(1, frames.length - 1);
    const p = frames.length <= 1 ? 0 : phaseIndex / maxIdx;
    setIsPlaying(false);
    setManualProgress(p);
    setActivePhaseIdx(phaseIndex);
    setCaption(frames[phaseIndex]?.caption ?? '');
  };

  // Three.js scene lifecycle (1 single WebGL context per mounted canvas, disposed cleanly on unmount)
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch {
      onWebGLError?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onWebGLError?.();
      return;
    }

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      onWebGLError?.();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09101c);
    scene.fog = new THREE.Fog(0x09101c, 4.8, 10.5);

    const camera = new THREE.PerspectiveCamera(38, 1.2, 0.05, 30);

    // 3-point Blender-style studio lighting
    const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x0f172a, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.05);
    keyLight.position.set(2.4, 3.8, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    const d = 2.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.15);
    rimLight.position.set(-2.6, 2.4, -2.2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.45);
    fillLight.position.set(-1.6, 0.8, 2.4);
    scene.add(fillLight);

    // Studio floor + subtle grid + exercise mat
    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      roughness: 0.92,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(6, 24, 0x1e293b, 0x131d31);
    grid.position.y = 0.002;
    scene.add(grid);

    if (motion.props?.includes('floor')) {
      const matGeo = new THREE.BoxGeometry(0.95, 0.014, 2.15);
      const matMesh = new THREE.Mesh(
        matGeo,
        new THREE.MeshStandardMaterial({
          color: 0x132033,
          roughness: 0.88,
          metalness: 0.04,
        })
      );
      matMesh.position.set(0, 0.007, 0.08);
      matMesh.receiveShadow = true;
      scene.add(matMesh);
    }

    if (motion.props?.includes('wall')) {
      const wallZ = (motion.wallZ ?? -33) * SCALE;
      const wallGeo = new THREE.BoxGeometry(2.2, 2.2, 0.06);
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x172033,
        roughness: 0.85,
        metalness: 0.08,
      });
      const wall = new THREE.Mesh(wallGeo, wallMat);
      wall.position.set(0, 1.1, wallZ - 0.03);
      wall.receiveShadow = true;
      scene.add(wall);
    }

    if (motion.props?.includes('doorway')) {
      const postMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.65,
        metalness: 0.15,
      });
      const postGeo = new THREE.BoxGeometry(0.08, 2.05, 0.12);
      const leftPost = new THREE.Mesh(postGeo, postMat);
      leftPost.position.set(-0.44, 1.025, 0.08);
      leftPost.castShadow = true;
      const rightPost = new THREE.Mesh(postGeo, postMat);
      rightPost.position.set(0.44, 1.025, 0.08);
      rightPost.castShadow = true;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.12), postMat);
      lintel.position.set(0, 2.02, 0.08);
      scene.add(leftPost, rightPost, lintel);
    }

    // Build arrow color list (track arrow + force arrows)
    const arrowColors: number[] = [];
    if (track) arrowColors.push(0xfbbf24);
    for (const a of arrows) {
      arrowColors.push(
        a.tone === 'emerald' ? 0x34d399 : a.tone === 'rose' ? 0xfb7185 : 0xfbbf24
      );
    }

    const rig = buildHumanRig(Boolean(motion.props?.includes('towel')), arrowColors);
    scene.add(rig.root);

    const zonesSet = new Set<string>(motion.zones);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(160, Math.floor(rect.width));
      const h = Math.max(160, Math.floor(rect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);

    let raf = 0;
    let lastTime = performance.now();
    let lastCaption = '';
    let lastPhaseReported = -1;
    let smoothYaw = stateRef.current.yaw;
    let smoothPitch = stateRef.current.pitch;
    let smoothZoom = stateRef.current.zoomMul;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      if (s.isPlaying && !s.reducedMotion && s.manualProgress === null) {
        s.elapsed += dt * s.speed;
      }

      // Compute active pose
      let activePose: Pose3D;
      let curCaption: string;
      let curPhaseIdx = 0;

      if (s.manualProgress !== null) {
        const totalSegs = Math.max(1, frames.length - 1);
        const scaled = clamp(s.manualProgress, 0, 1) * totalSegs;
        const idx = Math.min(frames.length - 1, Math.floor(scaled));
        const nextIdx = Math.min(frames.length - 1, idx + 1);
        const localT = scaled - idx;
        activePose =
          idx === nextIdx
            ? frames[idx].pose
            : lerpPose(frames[idx].pose, frames[nextIdx].pose, localT);
        curPhaseIdx = Math.round(scaled);
        curCaption = frames[curPhaseIdx]?.caption ?? frames[0].caption;
      } else {
        const sample = getPingPongSample(frames, s.elapsed);
        activePose = sample.pose;
        curCaption = sample.caption;
        curPhaseIdx = Math.min(
          frames.length - 1,
          frames.findIndex((f) => f.caption === curCaption)
        );
        if (curPhaseIdx < 0) curPhaseIdx = 0;
      }

      if (curCaption !== lastCaption) {
        lastCaption = curCaption;
        setCaption(curCaption);
      }
      if (curPhaseIdx !== lastPhaseReported) {
        lastPhaseReported = curPhaseIdx;
        setActivePhaseIdx(curPhaseIdx);
      }

      // Smooth damped camera orbit
      smoothYaw += (s.yaw - smoothYaw) * Math.min(1, dt * 12);
      smoothPitch += (s.pitch - smoothPitch) * Math.min(1, dt * 12);
      smoothZoom += (s.zoomMul - smoothZoom) * Math.min(1, dt * 12);

      const yawRad = (smoothYaw * Math.PI) / 180;
      const pitchRad = (smoothPitch * Math.PI) / 180;
      const dist = cameraFit.radius / clamp(smoothZoom, 0.65, 2.2);

      const cx = cameraFit.target.x + dist * Math.cos(pitchRad) * Math.sin(yawRad);
      const cy = Math.max(0.12, cameraFit.target.y + dist * Math.sin(pitchRad));
      const cz = cameraFit.target.z + dist * Math.cos(pitchRad) * Math.cos(yawRad);
      camera.position.set(cx, cy, cz);
      camera.lookAt(cameraFit.target);

      // Build current arrows
      const arrowVecs: Array<{ from: Vec3; to: Vec3 }> = [];
      if (track) {
        arrowVecs.push({
          from: frames[0].pose.joints[track.joint],
          to: frames[frames.length - 1].pose.joints[track.joint],
        });
      }
      for (const a of arrows) {
        const origin = activePose.joints[a.joint];
        arrowVecs.push({ from: origin, to: addVec(origin, a.delta) });
      }

      updateHumanRig(rig, activePose, zonesSet, arrowVecs, now / 1000);
      renderer.render(scene, camera);

      raf = requestAnimationFrame(renderFrame);
    };

    raf = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [frames, arrows, track, motion.props, motion.wallZ, motion.zones, cameraFit, onWebGLError]);

  const yawDisplay = Math.round(((yawDeg % 360) + 540) % 360 - 180);

  return (
    <div
      ref={hostRef}
      className={`relative rounded-xl bg-[#09101C] border border-[#1F2937] overflow-hidden select-none ${className}`}
      data-testid="pose-3d-canvas"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label={`Mô hình 3D xoay 360 độ tư thế động tác. ${caption}`}
        style={{
          touchAction: 'pan-y',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />

      {/* Top-left 3D Studio badge + L/R legend */}
      {!hideControls && (
      <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#070B12]/80 border border-emerald-500/30 px-2 py-1 text-[10px] font-bold tracking-wide text-slate-100 backdrop-blur">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>3D Studio · {yawDisplay}°</span>
        </span>
        <span className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#070B12]/75 border border-slate-700/60 px-2 py-1 text-[10px] font-semibold text-slate-300 backdrop-blur">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#5EEAD4]" />
            Trái
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#93C5FD]" />
            Phải
          </span>
        </span>
      </div>
      )}

      {/* Top-right zoom & playback controls */}
      {!hideControls && (
      <div className="absolute right-2 top-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setZoomMul((z) => clamp(z + 0.2, 0.7, 2.0))}
          aria-label="Phóng to mô hình 3D"
          title="Phóng to"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-slate-200 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomMul((z) => clamp(z - 0.2, 0.7, 2.0))}
          aria-label="Thu nhỏ mô hình 3D"
          title="Thu nhỏ"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-slate-200 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
          aria-label="Đổi tốc độ chuyển động"
          title="Tốc độ 0.5x / 1x"
          className="flex h-8 px-2 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-[10px] font-bold text-amber-300 hover:border-amber-400/60 transition-colors cursor-pointer tabular-nums"
        >
          {speed}×
        </button>
        <button
          type="button"
          onClick={() => {
            if (manualProgress !== null) setManualProgress(null);
            setIsPlaying((v) => !v);
          }}
          disabled={prefersReducedMotion}
          aria-label={isPlaying ? 'Tạm dừng chuyển động 3D' : 'Phát chuyển động 3D'}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 border border-emerald-500/45 text-emerald-300 hover:bg-emerald-500/30 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isPlaying && manualProgress === null && !prefersReducedMotion ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      )}

      {/* Bottom overlay: camera angle presets + phase selector + live caption */}
      {!hideControls && (
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B12] via-[#070B12]/90 to-transparent px-2.5 pb-2 pt-8 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          {/* Camera presets */}
          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                ['default', 'Chuẩn'],
                ['front', 'Trước'],
                ['side', 'Ngang'],
                ['top', 'Trên'],
                ['back', 'Sau'],
              ] as const
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                  activePreset === preset
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
                    : 'bg-[#0B1220]/85 border-slate-700/70 text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => applyPreset('default')}
              aria-label="Đặt lại góc nhìn"
              title="Đặt lại góc nhìn"
              className="p-1 rounded-md bg-[#0B1220]/85 border border-slate-700/70 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          {/* Direct phase jump pills */}
          {frames.length > 1 && (
            <div className="flex items-center gap-1">
              {frames.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToPhase(idx)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                    activePhaseIdx === idx
                      ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                      : 'bg-[#0B1220]/85 border-slate-700/70 text-slate-400 hover:text-slate-100'
                  }`}
                >
                  Pha {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-[11px] sm:text-xs font-semibold leading-snug text-slate-100">
          {caption}
        </p>
      </div>
      )}
    </div>
  );
}
