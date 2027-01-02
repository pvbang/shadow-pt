'use client';

import React, {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import type { PoseKey } from '@/lib/types';
import {
  addVec,
  buildCameraBasis,
  crossVec,
  dotVec,
  getPingPongSample,
  getPoseBounds,
  lerpVec,
  mirrorPose,
  normalizeVec,
  projectPoint,
  resolveCameraFocus,
  scaleVec,
  subVec,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  type CameraBasis,
  type ForceArrow,
  type JointName,
  type MotionFrame,
  type Vec3,
} from '@/lib/pose3d';
import { getPoseMotion } from '@/lib/poseMotions';

interface ExercisePoseSvgProps {
  poseKey: PoseKey;
  /** Active body side for unilateral exercises (mirrors the pose when right). */
  side?: 'left' | 'right' | null;
  className?: string;
  /** Auto-animate the movement loop when visible. */
  autoPlay?: boolean;
}

const COLOR_CENTER = '#E2E8F0';
const COLOR_LEFT = '#5EEAD4';
const COLOR_RIGHT = '#93C5FD';
const COLOR_OUTLINE = '#070B12';
const COLOR_AMBER = '#FBBF24';
const COLOR_ROSE = '#FB7185';
const COLOR_EMERALD = '#34D399';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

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

function mirrorJointName(name: JointName): JointName {
  if (name.startsWith('left')) return `right${name.slice(4)}` as JointName;
  if (name.startsWith('right')) return `left${name.slice(5)}` as JointName;
  return name;
}

function smoothClosedPath(points: Array<{ sx: number; sy: number }>): string {
  const n = points.length;
  if (n === 0) return '';
  const mid = (a: { sx: number; sy: number }, b: { sx: number; sy: number }) => ({
    x: (a.sx + b.sx) / 2,
    y: (a.sy + b.sy) / 2,
  });
  const firstMid = mid(points[n - 1], points[0]);
  let d = `M ${firstMid.x.toFixed(1)} ${firstMid.y.toFixed(1)}`;
  for (let i = 0; i < n; i += 1) {
    const cur = points[i];
    const next = points[(i + 1) % n];
    const m = mid(cur, next);
    d += ` Q ${cur.sx.toFixed(1)} ${cur.sy.toFixed(1)} ${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

function toneColor(tone?: ForceArrow['tone']): string {
  if (tone === 'emerald') return COLOR_EMERALD;
  if (tone === 'rose') return COLOR_ROSE;
  return COLOR_AMBER;
}

interface Drawable {
  depth: number;
  node: React.ReactNode;
}

export function ExercisePoseSvg({
  poseKey,
  side = null,
  className = 'w-full h-64',
  autoPlay = true,
}: ExercisePoseSvgProps) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const containerRef = useRef<HTMLDivElement>(null);

  const [yawOffset, setYawOffset] = useState(0);
  const [pitchOffset, setPitchOffset] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [inView, setInView] = useState(true);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    yaw: number;
    pitch: number;
  } | null>(null);

  const motion = useMemo(() => getPoseMotion(poseKey), [poseKey]);
  const mirrored = Boolean(motion.sideSensitive && side === 'right');

  const frames: MotionFrame[] = useMemo(() => {
    if (!mirrored) return motion.frames;
    return motion.frames.map((frame) => ({
      ...frame,
      pose: mirrorPose(frame.pose),
    }));
  }, [motion.frames, mirrored]);

  const arrows: ForceArrow[] = useMemo(() => {
    if (!motion.arrows) return [];
    if (!mirrored) return motion.arrows;
    return motion.arrows.map((arrow) => ({
      ...arrow,
      joint: mirrorJointName(arrow.joint),
      delta: [-arrow.delta[0], arrow.delta[1], arrow.delta[2]],
    }));
  }, [motion.arrows, mirrored]);

  const track = useMemo(() => {
    if (!motion.track) return null;
    return {
      ...motion.track,
      joint: mirrored ? mirrorJointName(motion.track.joint) : motion.track.joint,
    };
  }, [motion.track, mirrored]);

  // Pause animation work when the viewer is scrolled off-screen.
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: '80px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Parents remount this viewer per exercise (key), so local state starts fresh.
  useEffect(() => {
    if (!isPlaying || !inView || prefersReducedMotion) return;
    const start = performance.now();
    const base = elapsedRef.current;
    let raf = 0;
    let lastPaint = 0;
    const step = (now: number) => {
      const nextElapsed = base + (now - start) / 1000;
      elapsedRef.current = nextElapsed;
      if (now - lastPaint >= 31) {
        lastPaint = now;
        setElapsed(nextElapsed);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, inView, prefersReducedMotion, poseKey, side]);

  const sample = useMemo(
    () => getPingPongSample(frames, elapsed),
    [frames, elapsed]
  );
  const pose = sample.pose;

  const baseYaw = mirrored ? -motion.camera.yaw : motion.camera.yaw;
  const effectiveYaw = baseYaw + yawOffset;
  const effectivePitch = clamp((motion.camera.pitch ?? 8) + pitchOffset, -20, 70);

  const focus = useMemo<Vec3>(() => {
    const firstPose = frames[0].pose;
    if (motion.camera.focus) return firstPose.joints[motion.camera.focus];
    if ((motion.camera.zoom ?? 1) > 1.4) {
      return lerpVec(firstPose.joints.chest, firstPose.joints.head, 0.35);
    }
    const min: Vec3 = [Infinity, Infinity, Infinity];
    const max: Vec3 = [-Infinity, -Infinity, -Infinity];
    for (const frame of frames) {
      const b = getPoseBounds(frame.pose);
      for (let i = 0; i < 3; i += 1) {
        min[i] = Math.min(min[i], b.min[i]);
        max[i] = Math.max(max[i], b.max[i]);
      }
    }
    return resolveCameraFocus(
      {
        ...firstPose,
        joints: {
          ...firstPose.joints,
          pelvis: [
            (min[0] + max[0]) / 2,
            (min[1] + max[1]) / 2,
            (min[2] + max[2]) / 2,
          ],
        },
      },
      { ...motion.camera, focus: 'pelvis' }
    );
  }, [frames, motion.camera]);

  const basis: CameraBasis = useMemo(
    () =>
      buildCameraBasis(
        { ...motion.camera, yaw: effectiveYaw, pitch: effectivePitch },
        focus
      ),
    [motion.camera, effectiveYaw, effectivePitch, focus]
  );

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      yaw: yawOffset,
      pitch: pitchOffset,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setYawOffset(clamp(drag.yaw + dx * 0.55, -180, 180));
    setPitchOffset(clamp(drag.pitch - dy * 0.28, -28, 42));
  };
  const endDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
  };

  const project = (point: Vec3) => projectPoint(point, basis);

  // ---------------------------------------------------------------------------
  // Scene helpers
  // ---------------------------------------------------------------------------
  const floorLines: React.ReactNode[] = [];
  for (let x = -90; x <= 90; x += 30) {
    const a = project([x, 0, -110]);
    const b = project([x, 0, 115]);
    floorLines.push(
      <line
        key={`fx-${x}`}
        x1={a.sx}
        y1={a.sy}
        x2={b.sx}
        y2={b.sy}
        stroke="#1E293B"
        strokeWidth={x === 0 ? 1.3 : 0.85}
        strokeOpacity={0.65}
      />
    );
  }
  for (let z = -110; z <= 115; z += 25) {
    const a = project([-100, 0, z]);
    const b = project([100, 0, z]);
    floorLines.push(
      <line
        key={`fz-${z}`}
        x1={a.sx}
        y1={a.sy}
        x2={b.sx}
        y2={b.sy}
        stroke="#1E293B"
        strokeWidth={0.8}
        strokeOpacity={0.55}
      />
    );
  }

  const sceneLayers: React.ReactNode[] = [];
  if (motion.props?.includes('wall')) {
    const wallZ = motion.wallZ ?? -34;
    const corners: Vec3[] = [
      [-98, 0, wallZ],
      [98, 0, wallZ],
      [98, 200, wallZ],
      [-98, 200, wallZ],
    ];
    const pts = corners.map(project);
    sceneLayers.push(
      <g key="wall">
        <polygon
          points={pts.map((p) => `${p.sx},${p.sy}`).join(' ')}
          fill="#0F172A"
          fillOpacity={0.55}
          stroke="#334155"
          strokeWidth={1.1}
        />
        {[-64, -32, 0, 32, 64].map((x) => {
          const a = project([x, 0, wallZ]);
          const b = project([x, 200, wallZ]);
          return (
            <line
              key={`wall-v-${x}`}
              x1={a.sx}
              y1={a.sy}
              x2={b.sx}
              y2={b.sy}
              stroke="#1E293B"
              strokeOpacity={0.7}
              strokeWidth={0.7}
            />
          );
        })}
        {[40, 80, 120, 160].map((y) => {
          const a = project([-98, y, wallZ]);
          const b = project([98, y, wallZ]);
          return (
            <line
              key={`wall-h-${y}`}
              x1={a.sx}
              y1={a.sy}
              x2={b.sx}
              y2={b.sy}
              stroke="#1E293B"
              strokeOpacity={0.55}
              strokeWidth={0.7}
            />
          );
        })}
      </g>
    );
  }

  if (motion.props?.includes('doorway')) {
    const postWidth = Math.max(4, 5.2 * basis.scale * 0.55);
    const drawPost = (x: number, key: string) => {
      const a = project([x, 0, 0]);
      const b = project([x, 198, 0]);
      return (
        <g key={key}>
          <line
            x1={a.sx}
            y1={a.sy}
            x2={b.sx}
            y2={b.sy}
            stroke={COLOR_OUTLINE}
            strokeWidth={postWidth + 4}
            strokeLinecap="round"
          />
          <line
            x1={a.sx}
            y1={a.sy}
            x2={b.sx}
            y2={b.sy}
            stroke="#475569"
            strokeWidth={postWidth}
            strokeLinecap="round"
          />
        </g>
      );
    };
    const topA = project([-44, 198, 0]);
    const topB = project([44, 198, 0]);
    const thresholdA = project([-44, 0.5, 0]);
    const thresholdB = project([44, 0.5, 0]);
    sceneLayers.push(
      <g key="doorway">
        {drawPost(-44, 'post-l')}
        {drawPost(44, 'post-r')}
        <line
          x1={topA.sx}
          y1={topA.sy}
          x2={topB.sx}
          y2={topB.sy}
          stroke={COLOR_OUTLINE}
          strokeWidth={postWidth + 4}
          strokeLinecap="round"
        />
        <line
          x1={topA.sx}
          y1={topA.sy}
          x2={topB.sx}
          y2={topB.sy}
          stroke="#475569"
          strokeWidth={postWidth}
          strokeLinecap="round"
        />
        <line
          x1={thresholdA.sx}
          y1={thresholdA.sy}
          x2={thresholdB.sx}
          y2={thresholdB.sy}
          stroke="#64748B"
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
      </g>
    );
  }

  if (motion.props?.includes('towel')) {
    const j = pose.joints;
    const xs = [j.leftWrist[0], j.rightWrist[0], j.leftHand[0], j.rightHand[0]];
    const zs = [j.leftWrist[2], j.rightWrist[2], j.leftHand[2], j.rightHand[2]];
    const minX = Math.min(...xs) - 11;
    const maxX = Math.max(...xs) + 11;
    const minZ = Math.min(...zs, j.leftWrist[2] - 4, j.leftHand[2] - 4) - 7;
    const maxZ = Math.max(...zs) + 7;
    const towelCorners: Vec3[] = [
      [minX, 0.8, minZ],
      [maxX, 0.8, minZ],
      [maxX, 0.8, maxZ],
      [minX, 0.8, maxZ],
    ];
    const pts = towelCorners.map(project);
    sceneLayers.push(
      <polygon
        key="towel"
        points={pts.map((p) => `${p.sx},${p.sy}`).join(' ')}
        fill="#14B8A6"
        fillOpacity={0.3}
        stroke="#5EEAD4"
        strokeWidth={1.4}
      />
    );
  }

  // ---------------------------------------------------------------------------
  // Body primitives (depth-sorted)
  // ---------------------------------------------------------------------------
  const j = pose.joints;
  const drawables: Drawable[] = [];

  const addBone = (
    aName: JointName,
    bName: JointName,
    widthCm: number,
    color: string,
    key: string,
    depthBias = 0
  ) => {
    const pa = project(j[aName]);
    const pb = project(j[bName]);
    const w = Math.max(2.4, widthCm * basis.scale * 0.92);
    drawables.push({
      depth: (pa.depth + pb.depth) / 2 + depthBias,
      node: (
        <g key={key}>
          <line
            x1={pa.sx}
            y1={pa.sy}
            x2={pb.sx}
            y2={pb.sy}
            stroke={COLOR_OUTLINE}
            strokeWidth={w + 3}
            strokeLinecap="round"
          />
          <line
            x1={pa.sx}
            y1={pa.sy}
            x2={pb.sx}
            y2={pb.sy}
            stroke={color}
            strokeWidth={w}
            strokeLinecap="round"
          />
        </g>
      ),
    });
  };

  const addJoint = (
    name: JointName,
    radiusCm: number,
    color: string,
    key: string,
    depthBias = 0.4
  ) => {
    const p = project(j[name]);
    const r = Math.max(2, radiusCm * basis.scale * 0.92);
    drawables.push({
      depth: p.depth + depthBias,
      node: (
        <g key={key}>
          <circle cx={p.sx} cy={p.sy} r={r + 1.7} fill={COLOR_OUTLINE} />
          <circle cx={p.sx} cy={p.sy} r={r} fill={color} />
        </g>
      ),
    });
  };

  // Torso hull
  {
    const spineVec = subVec(j.pelvis, j.chest);
    const shVec = subVec(j.leftShoulder, j.rightShoulder);
    const spineLenSq = dotVec(spineVec, spineVec) || 1;
    const latRaw = subVec(
      shVec,
      scaleVec(spineVec, dotVec(shVec, spineVec) / spineLenSq)
    );
    const lat = normalizeVec(latRaw);
    const half = Math.max(8, Math.hypot(shVec[0], shVec[1], shVec[2]) / 2);
    const torso3d: Vec3[] = [
      addVec(lerpVec(j.chest, j.pelvis, 0.02), scaleVec(lat, half * 0.93)),
      addVec(lerpVec(j.chest, j.pelvis, 0.34), scaleVec(lat, half * 0.99)),
      addVec(lerpVec(j.chest, j.pelvis, 0.7), scaleVec(lat, half * 0.78)),
      addVec(lerpVec(j.chest, j.pelvis, 0.98), scaleVec(lat, half * 0.86)),
      addVec(lerpVec(j.chest, j.pelvis, 1.09), scaleVec(lat, 0)),
      addVec(lerpVec(j.chest, j.pelvis, 0.98), scaleVec(lat, -half * 0.86)),
      addVec(lerpVec(j.chest, j.pelvis, 0.7), scaleVec(lat, -half * 0.78)),
      addVec(lerpVec(j.chest, j.pelvis, 0.34), scaleVec(lat, -half * 0.99)),
      addVec(lerpVec(j.chest, j.pelvis, 0.02), scaleVec(lat, -half * 0.93)),
    ];
    const torso2d = torso3d.map(project);
    const torsoPath = smoothClosedPath(torso2d);
    const torsoDepth =
      torso2d.reduce((sum, p) => sum + p.depth, 0) / torso2d.length;
    drawables.push({
      depth: torsoDepth - 0.1,
      node: (
        <g key="torso">
          <path
            d={torsoPath}
            fill={COLOR_OUTLINE}
            stroke={COLOR_OUTLINE}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path
            d={torsoPath}
            fill={`url(#${id}-torso)`}
            stroke="rgba(148,163,184,0.55)"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <line
            x1={project(lerpVec(j.chest, j.pelvis, 0.22)).sx}
            y1={project(lerpVec(j.chest, j.pelvis, 0.22)).sy}
            x2={project(lerpVec(j.chest, j.pelvis, 0.86)).sx}
            y2={project(lerpVec(j.chest, j.pelvis, 0.86)).sy}
            stroke="rgba(100,116,139,0.35)"
            strokeWidth={1}
          />
        </g>
      ),
    });
  }

  // Head with orientation-revealing face
  {
    const headP = project(j.head);
    const radius = 10.5 * basis.scale;
    const headUpRaw = normalizeVec(subVec(j.head, j.neck));
    const faceRaw = normalizeVec(pose.face);
    const up = normalizeVec(
      subVec(headUpRaw, scaleVec(faceRaw, dotVec(headUpRaw, faceRaw)))
    );
    const sideVec = normalizeVec(crossVec(up, faceRaw));
    const facePoint = addVec(j.head, scaleVec(faceRaw, 10.5));
    const faceDepthDelta = project(facePoint).depth - headP.depth;
    const vis = clamp(faceDepthDelta / 8.5, 0, 1);

    let faceNode: React.ReactNode = null;
    if (vis > 0.16) {
      const R = 10.5;
      const eyeL = addVec(
        addVec(addVec(j.head, scaleVec(faceRaw, R * 0.86)), scaleVec(up, R * 0.12)),
        scaleVec(sideVec, R * 0.34)
      );
      const eyeR = addVec(
        addVec(addVec(j.head, scaleVec(faceRaw, R * 0.86)), scaleVec(up, R * 0.12)),
        scaleVec(sideVec, -R * 0.34)
      );
      const noseBase = addVec(
        addVec(j.head, scaleVec(faceRaw, R * 0.98)),
        scaleVec(up, R * 0.03)
      );
      const noseTip = addVec(
        addVec(j.head, scaleVec(faceRaw, R * 1.06)),
        scaleVec(up, -R * 0.13)
      );
      const mouthL = addVec(
        addVec(addVec(j.head, scaleVec(faceRaw, R * 0.82)), scaleVec(up, -R * 0.42)),
        scaleVec(sideVec, R * 0.24)
      );
      const mouthR = addVec(
        addVec(addVec(j.head, scaleVec(faceRaw, R * 0.82)), scaleVec(up, -R * 0.42)),
        scaleVec(sideVec, -R * 0.24)
      );
      const eL = project(eyeL);
      const eR = project(eyeR);
      const nb = project(noseBase);
      const nt = project(noseTip);
      const mL = project(mouthL);
      const mR = project(mouthR);
      const eyeRadius = Math.max(1.1, basis.scale * 1.05 * vis);
      faceNode = (
        <g opacity={clamp(vis * 1.5, 0, 1)}>
          <circle cx={eL.sx} cy={eL.sy} r={eyeRadius} fill="#0F172A" />
          <circle cx={eR.sx} cy={eR.sy} r={eyeRadius} fill="#0F172A" />
          <line
            x1={nb.sx}
            y1={nb.sy}
            x2={nt.sx}
            y2={nt.sy}
            stroke="#64748B"
            strokeWidth={Math.max(1.1, basis.scale * 0.75)}
            strokeLinecap="round"
          />
          <path
            d={`M ${mL.sx.toFixed(1)} ${mL.sy.toFixed(1)} Q ${headP.sx.toFixed(1)} ${
              (mL.sy + mR.sy) / 2 + basis.scale * 0.8
            } ${mR.sx.toFixed(1)} ${mR.sy.toFixed(1)}`}
            fill="none"
            stroke="#475569"
            strokeWidth={Math.max(1.2, basis.scale * 0.7)}
            strokeLinecap="round"
          />
        </g>
      );
    }

    drawables.push({
      depth: headP.depth + 0.9,
      node: (
        <g key="head">
          <circle
            cx={headP.sx}
            cy={headP.sy}
            r={radius + 3}
            fill={COLOR_OUTLINE}
          />
          <circle
            cx={headP.sx}
            cy={headP.sy}
            r={radius}
            fill={`url(#${id}-head)`}
            stroke="rgba(148,163,184,0.65)"
            strokeWidth={1.1}
          />
          {faceNode}
        </g>
      ),
    });
  }

  // Neck & spine connectors
  addBone('chest', 'neck', 8.2, COLOR_CENTER, 'neck-lower', -0.2);
  addBone('neck', 'head', 7.2, COLOR_CENTER, 'neck-upper', 0.1);

  // Arms
  addBone('leftShoulder', 'leftElbow', 6.4, COLOR_LEFT, 'l-upper-arm');
  addBone('leftElbow', 'leftWrist', 5.4, COLOR_LEFT, 'l-forearm');
  addBone('leftWrist', 'leftHand', 5.3, COLOR_LEFT, 'l-hand');
  addBone('rightShoulder', 'rightElbow', 6.4, COLOR_RIGHT, 'r-upper-arm');
  addBone('rightElbow', 'rightWrist', 5.4, COLOR_RIGHT, 'r-forearm');
  addBone('rightWrist', 'rightHand', 5.3, COLOR_RIGHT, 'r-hand');

  // Legs
  addBone('leftHip', 'leftKnee', 10.2, COLOR_LEFT, 'l-thigh');
  addBone('leftKnee', 'leftAnkle', 7.8, COLOR_LEFT, 'l-shin');
  addBone('leftAnkle', 'leftToe', 5.8, COLOR_LEFT, 'l-foot');
  addBone('rightHip', 'rightKnee', 10.2, COLOR_RIGHT, 'r-thigh');
  addBone('rightKnee', 'rightAnkle', 7.8, COLOR_RIGHT, 'r-shin');
  addBone('rightAnkle', 'rightToe', 5.8, COLOR_RIGHT, 'r-foot');

  // Joints / hands / feet caps
  addJoint('leftShoulder', 3.4, COLOR_LEFT, 'j-l-shoulder');
  addJoint('rightShoulder', 3.4, COLOR_RIGHT, 'j-r-shoulder');
  addJoint('leftElbow', 2.9, COLOR_LEFT, 'j-l-elbow');
  addJoint('rightElbow', 2.9, COLOR_RIGHT, 'j-r-elbow');
  addJoint('leftWrist', 2.4, COLOR_LEFT, 'j-l-wrist');
  addJoint('rightWrist', 2.4, COLOR_RIGHT, 'j-r-wrist');
  addJoint('leftHand', 2.5, COLOR_LEFT, 'j-l-hand');
  addJoint('rightHand', 2.5, COLOR_RIGHT, 'j-r-hand');
  addJoint('leftHip', 4.2, COLOR_LEFT, 'j-l-hip');
  addJoint('rightHip', 4.2, COLOR_RIGHT, 'j-r-hip');
  addJoint('leftKnee', 3.7, COLOR_LEFT, 'j-l-knee');
  addJoint('rightKnee', 3.7, COLOR_RIGHT, 'j-r-knee');
  addJoint('leftAnkle', 2.9, COLOR_LEFT, 'j-l-ankle');
  addJoint('rightAnkle', 2.9, COLOR_RIGHT, 'j-r-ankle');
  addJoint('leftToe', 2.7, COLOR_LEFT, 'j-l-toe');
  addJoint('rightToe', 2.7, COLOR_RIGHT, 'j-r-toe');

  drawables.sort((a, b) => a.depth - b.depth);

  // ---------------------------------------------------------------------------
  // Muscle heat zones
  // ---------------------------------------------------------------------------
  const glows: Array<{ p: Vec3; r: number }> = [];
  {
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
    const zoneSet = new Set(motion.zones);
    const addBoth = (p: Vec3, r: number) => glows.push({ p, r });
    if (zoneSet.has('core')) addBoth(lerpVec(j.chest, j.pelvis, 0.78), 15);
    if (zoneSet.has('upperAbs')) addBoth(lerpVec(j.chest, j.pelvis, 0.46), 13);
    if (zoneSet.has('lowerAbs')) addBoth(lerpVec(j.chest, j.pelvis, 0.92), 12);
    if (zoneSet.has('obliques')) {
      const base = lerpVec(j.chest, j.pelvis, 0.78);
      addBoth(addVec(base, scaleVec(lat, 10)), 8.5);
      addBoth(addVec(base, scaleVec(lat, -10)), 8.5);
    }
    if (zoneSet.has('spine')) {
      for (const t of [0.2, 0.5, 0.82]) {
        addBoth(lerpVec(j.chest, j.pelvis, t), 7.5);
      }
    }
    if (zoneSet.has('chest') || zoneSet.has('upperBack')) {
      addBoth(lerpVec(j.chest, j.pelvis, 0.17), 13.5);
    }
    if (zoneSet.has('lats')) {
      const base = lerpVec(j.chest, j.pelvis, 0.34);
      addBoth(addVec(base, scaleVec(lat, 12)), 9.5);
      addBoth(addVec(base, scaleVec(lat, -12)), 9.5);
    }
    if (zoneSet.has('shoulders') || zoneSet.has('frontDelts') || zoneSet.has('rearDelts')) {
      addBoth(j.leftShoulder, 8.5);
      addBoth(j.rightShoulder, 8.5);
    }
    if (zoneSet.has('biceps') || zoneSet.has('triceps')) {
      addBoth(lerpVec(j.leftShoulder, j.leftElbow, 0.55), 6.5);
      addBoth(lerpVec(j.rightShoulder, j.rightElbow, 0.55), 6.5);
    }
    if (zoneSet.has('forearms')) {
      addBoth(lerpVec(j.leftElbow, j.leftWrist, 0.55), 5.5);
      addBoth(lerpVec(j.rightElbow, j.rightWrist, 0.55), 5.5);
    }
    if (zoneSet.has('glutes')) {
      addBoth(addVec(j.pelvis, scaleVec(spineDir, 4)), 12);
    }
    if (zoneSet.has('quads') || zoneSet.has('hamstrings')) {
      addBoth(lerpVec(j.leftHip, j.leftKnee, 0.5), 8.5);
      addBoth(lerpVec(j.rightHip, j.rightKnee, 0.5), 8.5);
    }
    if (zoneSet.has('calves')) {
      addBoth(lerpVec(j.leftKnee, j.leftAnkle, 0.45), 6.5);
      addBoth(lerpVec(j.rightKnee, j.rightAnkle, 0.45), 6.5);
    }
    if (zoneSet.has('neck')) {
      addBoth(lerpVec(j.neck, j.head, 0.15), 7.5);
    }
    if (zoneSet.has('scm')) {
      const base = lerpVec(j.neck, j.head, 0.3);
      addBoth(addVec(base, scaleVec(lat, 4)), 5);
      addBoth(addVec(base, scaleVec(lat, -4)), 5);
    }
    if (zoneSet.has('jaw')) {
      const base = addVec(j.head, scaleVec(headUp, -R * 0.55));
      addBoth(addVec(base, scaleVec(headSide, R * 0.48)), 5.4);
      addBoth(addVec(base, scaleVec(headSide, -R * 0.48)), 5.4);
    }
    if (zoneSet.has('temple')) {
      const base = addVec(j.head, scaleVec(headUp, R * 0.26));
      addBoth(addVec(base, scaleVec(headSide, R * 0.78)), 5.2);
      addBoth(addVec(base, scaleVec(headSide, -R * 0.78)), 5.2);
    }
    if (zoneSet.has('cheeks')) {
      const base = addVec(
        addVec(j.head, scaleVec(faceF, R * 0.6)),
        scaleVec(headUp, -R * 0.22)
      );
      addBoth(addVec(base, scaleVec(headSide, R * 0.5)), 5.2);
      addBoth(addVec(base, scaleVec(headSide, -R * 0.5)), 5.2);
    }
    if (zoneSet.has('eyes')) {
      addBoth(
        addVec(
          addVec(j.head, scaleVec(faceF, R * 0.8)),
          scaleVec(headUp, R * 0.1)
        ),
        6.5
      );
    }
    if (zoneSet.has('pelvic')) {
      addBoth(addVec(j.pelvis, scaleVec(spineDir, 2)), 11.5);
    }
  }

  // ---------------------------------------------------------------------------
  // Arrows
  // ---------------------------------------------------------------------------
  const arrowNodes: React.ReactNode[] = [];
  const labelBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const addArrow = (from3: Vec3, to3: Vec3, color: string, label: string | undefined, key: string) => {
    const a = project(from3);
    const b = project(to3);
    const dx = b.sx - a.sx;
    const dy = b.sy - a.sy;
    const len = Math.hypot(dx, dy);
    if (len < 7) return;
    const ux = dx / len;
    const uy = dy / len;
    const startX = a.sx + ux * 3;
    const startY = a.sy + uy * 3;
    const tipX = b.sx;
    const tipY = b.sy;
    const headLen = Math.min(11, len * 0.32);
    const headW = 4.4;
    const baseX = tipX - ux * headLen;
    const baseY = tipY - uy * headLen;
    const p2x = baseX - uy * headW;
    const p2y = baseY + ux * headW;
    const p3x = baseX + uy * headW;
    const p3y = baseY - ux * headW;

    let placedLabel: { x: number; y: number } | null = null;
    if (label) {
      const midX = (a.sx + b.sx) / 2;
      const midY = (a.sy + b.sy) / 2;
      const width = Math.min(190, label.length * 5.4 + 10);
      const candidates = [
        { x: midX - uy * 17, y: midY + ux * 17 - 4 },
        { x: midX + uy * 17, y: midY - ux * 17 - 4 },
        { x: midX, y: midY - 15 },
        { x: a.sx, y: a.sy - 14 },
        { x: b.sx, y: b.sy - 14 },
      ];
      for (const candidate of candidates) {
        const x = clamp(candidate.x, width / 2 + 4, VIEW_WIDTH - width / 2 - 4);
        const y = clamp(candidate.y, 15, VIEW_HEIGHT - 62);
        const box = { x1: x - width / 2 - 3, y1: y - 10, x2: x + width / 2 + 3, y2: y + 3 };
        const overlaps = labelBoxes.some(
          (prior) =>
            !(box.x2 < prior.x1 || box.x1 > prior.x2 || box.y2 < prior.y1 || box.y1 > prior.y2)
        );
        if (!overlaps) {
          placedLabel = { x, y };
          labelBoxes.push(box);
          break;
        }
      }
    }

    arrowNodes.push(
      <g key={key}>
        <line
          x1={startX}
          y1={startY}
          x2={baseX}
          y2={baseY}
          stroke={COLOR_OUTLINE}
          strokeWidth={5.8}
          strokeLinecap="round"
        />
        <line
          x1={startX}
          y1={startY}
          x2={baseX}
          y2={baseY}
          stroke={color}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <polygon
          points={`${tipX},${tipY} ${p2x},${p2y} ${p3x},${p3y}`}
          fill={color}
          stroke={COLOR_OUTLINE}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        {label && placedLabel && (
          <text
            x={placedLabel.x}
            y={placedLabel.y}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
            fill={color}
            stroke={COLOR_OUTLINE}
            strokeWidth={3.2}
            paintOrder="stroke"
            style={{ letterSpacing: '0.02em' }}
          >
            {label}
          </text>
        )}
      </g>
    );
  };

  if (track) {
    const firstPose = frames[0].pose;
    const lastPose = frames[frames.length - 1].pose;
    const a = firstPose.joints[track.joint];
    const b = lastPose.joints[track.joint];
    if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 2) {
      addArrow(a, b, COLOR_AMBER, track.label, 'track-arrow');
    }
  }
  arrows.forEach((arrow, idx) => {
    const origin = j[arrow.joint];
    const target = addVec(origin, arrow.delta);
    addArrow(origin, target, toneColor(arrow.tone), arrow.label, `force-${idx}`);
  });

  const caption = sample.caption;
  const yawDisplay = Math.round(((effectiveYaw % 360) + 540) % 360 - 180);

  return (
    <div
      ref={containerRef}
      className={`relative rounded-xl bg-gradient-to-b from-[#0B1220] via-[#0A101C] to-[#070B12] border border-[#1F2937] overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="w-full h-full"
        role="img"
        aria-label={`Mô hình 3D tư thế động tác, kéo ngang để xoay 360 độ. ${caption}`}
        style={{
          touchAction: 'pan-y',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <defs>
          <pattern
            id={`${id}-grid`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#1E293B"
              strokeWidth="0.6"
              strokeOpacity="0.32"
            />
          </pattern>
          <linearGradient id={`${id}-torso`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="55%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <radialGradient id={`${id}-head`} cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="65%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>
          <radialGradient id={`${id}-hot`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#FB7185" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill={`url(#${id}-grid)`} />

        {/* Floor plane */}
        <g>{floorLines}</g>

        {/* Props (wall / doorway / towel) */}
        {sceneLayers}

        {/* Depth-sorted articulated mannequin */}
        {drawables.map((d) => d.node)}

        {/* Muscle heat overlay */}
        <g style={{ mixBlendMode: 'screen' }}>
          {glows.map((glow, idx) => {
            const p = project(glow.p);
            const r = Math.max(8, glow.r * basis.scale * 1.45);
            return (
              <circle
                key={`glow-${idx}`}
                cx={p.sx}
                cy={p.sy}
                r={r}
                fill={`url(#${id}-hot)`}
              />
            );
          })}
        </g>

        {/* Motion & force arrows */}
        {arrowNodes}

        {/* Side legend */}
        <g fontSize={8.5} fontWeight={600} opacity={0.9}>
          <circle cx={14} cy={VIEW_HEIGHT - 16} r={3.5} fill={COLOR_LEFT} />
          <text x={22} y={VIEW_HEIGHT - 13} fill="#94A3B8">
            Trái
          </text>
          <circle cx={54} cy={VIEW_HEIGHT - 16} r={3.5} fill={COLOR_RIGHT} />
          <text x={62} y={VIEW_HEIGHT - 13} fill="#94A3B8">
            Phải
          </text>
        </g>
      </svg>

      {/* Top-left badge */}
      <div className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#070B12]/80 border border-slate-700/70 px-2 py-1 text-[10px] font-bold tracking-wide text-slate-200 backdrop-blur">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
        <span>3D · {yawDisplay}°</span>
      </div>

      {/* Camera / animation controls */}
      <div className="absolute right-2 top-2 flex items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setYawOffset((v) => clamp(v - 35, -180, 180));
          }}
          aria-label="Xoay mô hình sang trái"
          title="Xoay trái"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-slate-200 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setYawOffset((v) => clamp(v + 35, -180, 180));
          }}
          aria-label="Xoay mô hình sang phải"
          title="Xoay phải"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 text-slate-200 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setYawOffset(0);
            setPitchOffset(0);
          }}
          aria-label="Về góc nhìn chuẩn"
          title="Góc chuẩn"
          className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#070B12]/85 border border-slate-700/70 px-1.5 text-[10px] font-bold text-slate-200 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
        >
          Gốc
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsPlaying((v) => !v);
          }}
          disabled={prefersReducedMotion}
          aria-label={
            prefersReducedMotion
              ? 'Chuyển động tự động đang tắt do giảm chuyển động'
              : isPlaying
              ? 'Tạm dừng chuyển động minh họa'
              : 'Phát chuyển động minh họa'
          }
          title={
            prefersReducedMotion
              ? 'Đã tắt tự động vì cài đặt giảm chuyển động'
              : isPlaying
              ? 'Tạm dừng'
              : 'Phát chuyển động'
          }
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          {isPlaying && !prefersReducedMotion ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B12] via-[#070B12]/88 to-transparent px-3 pb-2 pt-7">
        <p className="text-center text-[11px] sm:text-xs font-semibold leading-snug text-slate-100">
          {caption}
        </p>
      </div>
    </div>
  );
}
