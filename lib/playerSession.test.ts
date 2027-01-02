import test from 'node:test';
import assert from 'node:assert/strict';
import { WEEKLY_SCHEDULE } from './workoutData';
import {
  buildMergedSessionPlan,
  getSessionPlan,
} from './scheduleLogic';
import {
  buildWorkoutSegments,
  createInitialWorkoutState,
  createWorkoutCheckpoint,
  isCheckpointCompatible,
  restoreActiveWorkout,
  restoreWorkoutState,
  skipCurrentPhase,
  startWorkoutEngine,
  tickWorkoutSecond,
  type WorkoutCheckpointMeta,
} from './workoutEngine';
import {
  getDefaultShadowPtState,
  normalizeShadowPtState,
  encodeBackupCode,
  decodeBackupCode,
  exportShadowPtStateJson,
  importShadowPtStateJson,
} from './storage';
import {
  COMPLETE_SPEECH,
  EXERCISE_COACHING,
  buildAfterRestPrepSpeech,
  buildHalfwaySpeech,
  buildPrepSpeech,
  buildRestSpeech,
  buildStartSpeech,
  getExerciseCoaching,
  pickCoachCheer,
} from './exerciseCoaching';
import {
  JOINT_NAMES,
  getPingPongSample,
  getPoseBounds,
  lerpPose,
  mirrorPose,
  standing,
} from './pose3d';
import { POSE_MOTIONS } from './poseMotions';
import { dispatchWorkoutCues } from './audioEngine';
import type { ActiveWorkoutCheckpoint } from './types';

const allExercises = WEEKLY_SCHEDULE.flatMap((d) => [
  ...d.morning.exercises,
  ...d.evening.exercises,
]);
const uniqueExercises = [...new Map(allExercises.map((e) => [e.id, e])).values()];

function metaFor(
  overrides: Partial<WorkoutCheckpointMeta> = {}
): WorkoutCheckpointMeta {
  return {
    dayId: 1,
    sessionType: 'evening',
    targetDateKey: null,
    scheduleMode: 'single',
    facialTightSide: 'left',
    overloadBonusSeconds: 0,
    ...overrides,
  };
}

test('3D motion library covers every exercise pose with finite keyframes and controls', () => {
  for (const ex of uniqueExercises) {
    const motion = POSE_MOTIONS[ex.poseKey];
    assert.ok(motion, `missing 3D motion for ${ex.poseKey} (${ex.id})`);
    assert.ok(motion.frames.length >= 2, `${ex.poseKey} needs at least 2 frames`);
    assert.ok(motion.zones.length >= 1, `${ex.poseKey} needs muscle zones`);
    assert.ok(motion.frames.every((f) => f.caption.trim().length > 5));
    assert.ok(Number.isFinite(motion.camera.yaw));
    for (const frame of motion.frames) {
      for (const joint of JOINT_NAMES) {
        const p = frame.pose.joints[joint];
        assert.ok(
          p.every((v) => Number.isFinite(v)),
          `${ex.poseKey}/${joint} has non-finite coordinate`
        );
      }
      const bounds = getPoseBounds(frame.pose);
      // Human-scale bounds (cm) catch missing/typo joint coordinates.
      assert.ok(bounds.min[1] > -5, `${ex.poseKey} dips below floor: ${bounds.min[1]}`);
      assert.ok(bounds.max[1] < 200, `${ex.poseKey} too tall: ${bounds.max[1]}`);
      assert.ok(bounds.max[0] - bounds.min[0] < 170, `${ex.poseKey} too wide`);
      assert.ok(bounds.max[2] - bounds.min[2] < 230, `${ex.poseKey} too deep`);
    }
  }

  // Every non-variant exercise has a distinct visual key (RKC max shares its base plank).
  const keysByBase = new Map<string, Set<string>>();
  for (const ex of uniqueExercises) {
    const list = keysByBase.get(ex.poseKey) ?? new Set<string>();
    list.add(ex.id);
    keysByBase.set(ex.poseKey, list);
  }
  for (const [poseKey, ids] of keysByBase) {
    if (ids.size > 1) {
      assert.deepEqual(
        [...ids].sort(),
        ['rkc-plank', 'rkc-plank-max'],
        `unexpected shared poseKey ${poseKey}`
      );
    }
  }
});

test('pose interpolation and mirroring preserve a complete articulated rig', () => {
  const a = standing();
  const b = standing({ head: [0, 156, 2] });
  const mid = lerpPose(a, b, 0.5);
  assert.ok(Math.abs(mid.joints.head[1] - 155.5) < 1e-6);

  const mirrored = mirrorPose(a);
  assert.deepEqual(mirrored.joints.rightShoulder, [-a.joints.leftShoulder[0], a.joints.leftShoulder[1], a.joints.leftShoulder[2]]);
  assert.ok(Math.abs(mirrored.face[0]) < 1e-9);

  const motion = POSE_MOTIONS['tempo-pushup'];
  const sample = getPingPongSample(motion.frames, 0);
  assert.equal(sample.caption, motion.frames[0].caption);
  assert.ok(sample.pose.joints.head.every(Number.isFinite));
});

test('3D poses keep wall-angel hands on the wall and tuck the mountain-climber foot', () => {
  const wallAngel = POSE_MOTIONS['wall-angel'];
  assert.equal(wallAngel.wallZ, -33);
  for (const frame of wallAngel.frames) {
    for (const joint of ['leftElbow', 'rightElbow', 'leftWrist', 'rightWrist', 'leftHand', 'rightHand'] as const) {
      const z = frame.pose.joints[joint][2];
      assert.ok(
        Math.abs(z - (wallAngel.wallZ ?? 0)) <= 3.5,
        `wall-angel ${joint} should rest near wall (got z=${z})`
      );
    }
  }

  const climber = POSE_MOTIONS['slow-pause-mountain-climber'];
  for (const [idx, side] of [[0, 'right'], [2, 'left']] as const) {
    const j = climber.frames[idx].pose.joints;
    const knee = side === 'right' ? j.rightKnee : j.leftKnee;
    const ankle = side === 'right' ? j.rightAnkle : j.leftAnkle;
    const toe = side === 'right' ? j.rightToe : j.leftToe;
    // Tucked foot stays under the body (behind the driving knee and behind the hands),
    // not stretched forward past the head.
    assert.ok(ankle[2] > knee[2], 'ankle should trail behind the driving knee');
    assert.ok(toe[2] > -30, 'toes should stay behind the hands during knee drive');
    assert.ok(ankle[1] <= 14, 'tucked foot stays low near the floor');
  }
});

test('every scheduled exercise has complete body-part coaching and sweet coach lines', () => {
  for (const ex of uniqueExercises) {
    const coaching = EXERCISE_COACHING[ex.id];
    assert.ok(coaching, `missing authored coaching for ${ex.id}`);
    for (const part of ['head', 'torso', 'arms', 'legs'] as const) {
      assert.ok(
        coaching.bodyGuide[part].trim().length >= 12,
        `${ex.id} bodyGuide.${part} too short`
      );
    }
    assert.ok(coaching.voice.setup.length >= 40, `${ex.id} voice.setup too short`);
    assert.ok(coaching.voice.action.length >= 20, `${ex.id} voice.action too short`);
    assert.ok(coaching.voice.halfway.length >= 15, `${ex.id} voice.halfway too short`);
    assert.ok(coaching.voice.cheers.length >= 3, `${ex.id} needs >= 3 cheers`);
    for (const cheer of coaching.voice.cheers) {
      assert.ok(cheer.length >= 12, `${ex.id} cheer too short: ${cheer}`);
    }
    // Spoken setup must explicitly cover all four body regions.
    assert.match(coaching.voice.setup, /(đầu|cằm|trán|mắt|cổ|hàm|mặt)/i, `${ex.id} setup head`);
    assert.match(coaching.voice.setup, /(thân|ngực|lưng|bụng|hông|vai|sườn|xương chậu)/i, `${ex.id} setup torso`);
    assert.match(coaching.voice.setup, /(tay|khuỷu|cùi chỏ|cổ tay|lòng bàn|ngón|cẳng tay)/i, `${ex.id} setup arms`);
    assert.match(coaching.voice.setup, /(chân|gối|bàn chân|gót|mũi chân|đùi)/i, `${ex.id} setup legs`);
    // At least two sweet, girlfriend-coach lines reference "anh/em/người yêu".
    const affectionate = coaching.voice.cheers.filter((c) => /(anh|em|người yêu|mình)/i.test(c));
    assert.ok(affectionate.length >= 2, `${ex.id} needs affectionate cheers`);
  }

  // Fallback keeps unknown future exercises functional.
  const fallback = getExerciseCoaching('future-exercise-id');
  assert.ok(fallback.bodyGuide.head.length > 10);
  assert.ok(fallback.voice.cheers.length >= 3);
  assert.equal(pickCoachCheer(EXERCISE_COACHING['rkc-plank'], 0), EXERCISE_COACHING['rkc-plank'].voice.cheers[0]);
  assert.ok(pickCoachCheer(EXERCISE_COACHING['rkc-plank'], 99).length > 10);

  const prep = buildPrepSpeech('rkc-plank', 'Plank siết cực đại', 'Trái', 2, 3);
  assert.match(prep, /Plank siết cực đại/);
  assert.match(prep, /bên trái/);
  assert.match(prep, /hiệp 2 trên 3/i);
  assert.match(prep, /cẳng tay/i);

  const start = buildStartSpeech('rkc-plank', 'Plank siết cực đại', undefined, 1);
  assert.ok(start.includes(EXERCISE_COACHING['rkc-plank'].voice.action));
  assert.ok(
    EXERCISE_COACHING['rkc-plank'].voice.cheers.some((c) => start.includes(c)),
    'start speech should include a cheer'
  );

  const halfway = buildHalfwaySpeech('rkc-plank', 2);
  assert.ok(halfway.includes(EXERCISE_COACHING['rkc-plank'].voice.halfway));

  const restNext = buildRestSpeech('leg-hold-45', 'Nằm giữ 2 chân góc 45 độ', undefined, 1, 2, false);
  assert.ok(restNext.includes(EXERCISE_COACHING['leg-hold-45'].voice.setup));
  const restSame = buildRestSpeech('rkc-plank', 'Plank siết cực đại', undefined, 2, 3, true);
  assert.ok(!restSame.includes(EXERCISE_COACHING['rkc-plank'].voice.setup));
  assert.match(restSame, /hiệp 2 trên 3/i);

  // After the rest preview already read the setup, the 5s prepare cue stays short
  // so it does not repeat the same posture block and cut into the action cue.
  const shortPrep = buildAfterRestPrepSpeech('Nằm giữ 2 chân góc 45 độ', undefined, 1, 2);
  assert.match(shortPrep, /Nằm giữ 2 chân góc 45 độ/);
  assert.match(shortPrep, /hiệp 1 trên 2/i);
  assert.ok(!shortPrep.includes(EXERCISE_COACHING['leg-hold-45'].voice.setup));
  assert.ok(shortPrep.length < prep.length);
  assert.match(COMPLETE_SPEECH, /anh yêu/);
});

test('workout cue events carry exercise and next-exercise context for coaching audio', () => {
  const exercises = WEEKLY_SCHEDULE[0].evening.exercises.slice(0, 2);
  const initial = createInitialWorkoutState(exercises, 'left', 0);
  const started = startWorkoutEngine(initial);
  assert.equal(started.events[0]?.type, 'speak_prep');
  if (started.events[0]?.type === 'speak_prep') {
    assert.equal(started.events[0].exerciseId, exercises[0].id);
  }

  // Jump into last second of a work segment -> transition to rest previews segment 2.
  const workState = {
    ...started.state,
    phase: 'work' as const,
    remainingSeconds: 1,
    phaseTotalSeconds: exercises[0].holdSeconds,
  };
  const restTick = tickWorkoutSecond(workState);
  assert.equal(restTick.state.phase, 'rest');
  assert.equal(restTick.state.currentSegmentIndex, 0);
  const restEvent = restTick.events.find((e) => e.type === 'tone_rest');
  assert.ok(restEvent && restEvent.type === 'tone_rest');
  if (restEvent && restEvent.type === 'tone_rest') {
    assert.equal(restEvent.fromExerciseId, workState.segments[0].exercise.id);
    assert.equal(restEvent.nextExerciseId, workState.segments[1].exercise.id);
    assert.equal(restEvent.nextSetNumber, workState.segments[1].setNumber);
  }

  // Rest -> finish -> next segment prepare event carries the correct exercise id.
  const restDone = tickWorkoutSecond({
    ...restTick.state,
    remainingSeconds: 1,
  });
  const prepEvent = restDone.events.find((e) => e.type === 'speak_prep');
  if (prepEvent && prepEvent.type === 'speak_prep') {
    assert.equal(prepEvent.exerciseId, workState.segments[1].exercise.id);
  }

  // Halfway event carries exercise id for the sweet halfway line.
  const halfState = {
    ...started.state,
    phase: 'work' as const,
    remainingSeconds: 11,
    phaseTotalSeconds: 20,
  };
  const halfTick = tickWorkoutSecond(halfState);
  const halfEvent = halfTick.events.find((e) => e.type === 'beep_halfway');
  assert.ok(halfEvent && halfEvent.type === 'beep_halfway');
  if (halfEvent && halfEvent.type === 'beep_halfway') {
    assert.equal(halfEvent.exerciseId, exercises[0].id);
  }
});

test('coaching audio skips repeated setup after rest and queues halfway behind action', () => {
  const spoken: string[] = [];
  const events: string[] = [];
  const synth = {
    cancel() {
      events.push('cancel');
    },
    speak(u: { text: string }) {
      events.push(`speak:${u.text}`);
      spoken.push(u.text);
    },
    getVoices() {
      return [{ lang: 'vi-VN' }];
    },
  };
  class MockUtterance {
    text: string;
    lang = '';
    rate = 1;
    pitch = 1;
    voice: unknown = null;
    constructor(text: string) {
      this.text = text;
    }
  }
  const g = globalThis as Record<string, unknown>;
  const prevWindow = g.window;
  const prevUtterance = g.SpeechSynthesisUtterance;
  g.window = { speechSynthesis: synth };
  g.SpeechSynthesisUtterance = MockUtterance;
  try {
    const nextId = 'mid-range-pushup-hold';
    const nextName = 'Giữ chống đẩy giữa chừng';
    const options = { soundEnabled: false, voiceEnabled: true };
    dispatchWorkoutCues(
      [
        {
          type: 'tone_rest',
          fromExerciseId: 'slow-pause-mountain-climber',
          nextLabel: nextName,
          nextExerciseId: nextId,
          nextExerciseName: nextName,
          nextSetNumber: 1,
          nextTotalSets: 2,
        },
      ],
      options
    );
    dispatchWorkoutCues(
      [
        {
          type: 'speak_prep',
          exerciseId: nextId,
          exerciseName: nextName,
          hackCue: '',
          setNumber: 1,
          totalSets: 2,
        },
      ],
      options
    );
    dispatchWorkoutCues(
      [
        {
          type: 'chime_start',
          exerciseId: nextId,
          exerciseName: nextName,
          hackCue: '',
          setNumber: 1,
          totalSets: 2,
          isDynamic: false,
        },
      ],
      options
    );
    dispatchWorkoutCues(
      [
        {
          type: 'beep_halfway',
          exerciseId: nextId,
          exerciseName: nextName,
          setNumber: 1,
          totalSets: 2,
        },
      ],
      options
    );

    assert.equal(spoken.length, 4);
    assert.ok(spoken[0].includes(EXERCISE_COACHING[nextId].voice.setup));
    assert.equal(
      spoken[1],
      buildAfterRestPrepSpeech(nextName, undefined, 1, 2)
    );
    assert.ok(spoken[2].includes(EXERCISE_COACHING[nextId].voice.action));
    assert.ok(spoken[3].includes(EXERCISE_COACHING[nextId].voice.halfway));
    // Only rest preview and short prep interrupt; chime_start and halfway queue
    // so the posture/action sentence is never cut off mid-way.
    assert.equal(events.filter((e) => e === 'cancel').length, 2);
  } finally {
    if (prevWindow === undefined) delete g.window;
    else g.window = prevWindow;
    if (prevUtterance === undefined) delete g.SpeechSynthesisUtterance;
    else g.SpeechSynthesisUtterance = prevUtterance;
  }
});

test('in-session checkpoint restores exact phase, set, side and remaining time (paused)', () => {
  const mondayMerged = getSessionPlan(1, 'evening', 'single');
  const exercises = mondayMerged.exercises;
  let state = createInitialWorkoutState(exercises, 'left', 0);
  const started = startWorkoutEngine(state);
  state = started.state;
  // Skip through prepare and a few segments to land on a real mid-work position.
  state = skipCurrentPhase(state).state; // work first segment
  state = { ...state, remainingSeconds: 17, elapsedWorkoutSeconds: 42 };
  const meta = metaFor();
  const cp = createWorkoutCheckpoint(state, meta);
  assert.ok(cp);
  if (!cp) return;
  assert.equal(cp.phase, 'work');
  assert.equal(cp.remainingSeconds, 17);
  assert.equal(cp.elapsedWorkoutSeconds, 42);
  assert.equal(cp.segmentId, state.segments[state.currentSegmentIndex].id);

  const restored = restoreWorkoutState(exercises, 'left', 0, cp);
  assert.ok(restored);
  if (!restored) return;
  assert.equal(restored.phase, 'work');
  assert.equal(restored.remainingSeconds, 17);
  assert.equal(restored.elapsedWorkoutSeconds, 42);
  assert.equal(restored.currentSegmentIndex, cp.currentSegmentIndex);
  assert.equal(restored.isPaused, true, 'restored sessions must wait for explicit resume');
  assert.equal(restored.segments[restored.currentSegmentIndex].id, cp.segmentId);

  // Rest checkpoint uses the finished segment index and next preview remains derivable.
  const restCheckpoint: ActiveWorkoutCheckpoint = {
    ...cp,
    phase: 'rest',
    remainingSeconds: 11,
    phaseTotalSeconds: 30,
  };
  const restoredRest = restoreWorkoutState(exercises, 'left', 0, restCheckpoint);
  assert.equal(restoredRest?.phase, 'rest');
  assert.equal(restoredRest?.remainingSeconds, 11);
  assert.equal(restoredRest?.currentSegmentIndex, cp.currentSegmentIndex);
  assert.ok(
    restoredRest && restoredRest.segments[restoredRest.currentSegmentIndex + 1],
    'rest preview next segment must exist'
  );

  // Per-side sessions restore exactly on the matching side segment.
  const sideExercises = exercises.filter((e) => e.id === 'self-resisted-bicep-curl');
  assert.equal(sideExercises.length, 1);
  const sideSegments = buildWorkoutSegments(sideExercises, 'left', 0);
  const rightSideIndex = sideSegments.findIndex((s) => s.side === 'Phải');
  assert.ok(rightSideIndex > 0);
  const sideCheckpoint: ActiveWorkoutCheckpoint = {
    ...cp,
    segmentId: sideSegments[rightSideIndex].id,
    currentSegmentIndex: rightSideIndex,
    phase: 'prepare',
    remainingSeconds: 4,
    phaseTotalSeconds: 5,
  };
  const sideRestored = restoreWorkoutState(sideExercises, 'left', 0, sideCheckpoint);
  assert.equal(sideRestored?.currentSegmentIndex, rightSideIndex);
  assert.equal(sideRestored?.segments[rightSideIndex].side, 'Phải');
  assert.equal(sideRestored?.phase, 'prepare');

  // restoreActiveWorkout rebuilds directly from persisted metadata (Today resume card).
  const info = restoreActiveWorkout({ ...cp, scheduleMode: 'single' });
  assert.equal(info?.segment.exercise.id, state.segments[state.currentSegmentIndex].exercise.id);
  assert.equal(info?.segment.setNumber, state.segments[state.currentSegmentIndex].setNumber);

  // Compatibility requires all metadata to match.
  assert.equal(isCheckpointCompatible(cp, meta), true);
  assert.equal(isCheckpointCompatible(cp, metaFor({ scheduleMode: 'split' })), false);
  assert.equal(isCheckpointCompatible(cp, metaFor({ facialTightSide: 'right' })), false);
  assert.equal(isCheckpointCompatible(cp, metaFor({ overloadBonusSeconds: 5 })), false);
  assert.equal(isCheckpointCompatible(cp, metaFor({ dayId: 2 })), false);
  assert.equal(isCheckpointCompatible(cp, metaFor({ targetDateKey: '2027-01-01' })), false);
});

test('checkpoint validation rejects idle/complete, expired and stale-segment snapshots', () => {
  const session = getSessionPlan(1, 'evening', 'single');
  const idle = createInitialWorkoutState(session.exercises, 'left', 0);
  assert.equal(createWorkoutCheckpoint(idle, metaFor()), null);

  const done = {
    ...startWorkoutEngine(idle).state,
    phase: 'complete' as const,
    remainingSeconds: 0,
  };
  assert.equal(createWorkoutCheckpoint(done, metaFor()), null);

  const valid = createWorkoutCheckpoint(
    { ...startWorkoutEngine(idle).state, phase: 'work', remainingSeconds: 9 },
    metaFor()
  );
  assert.ok(valid);
  if (!valid) return;
  assert.equal(
    restoreWorkoutState(session.exercises, 'left', 0, { ...valid, segmentId: 'gone' }),
    null
  );
  assert.equal(
    restoreWorkoutState(session.exercises, 'left', 0, { ...valid, remainingSeconds: 0 }),
    null
  );
  assert.equal(
    restoreWorkoutState(session.exercises, 'left', 0, {
      ...valid,
      segmentId: 'gone',
      currentSegmentIndex: -1,
    }),
    null
  );
  assert.equal(restoreActiveWorkout({ ...valid, segmentId: 'missing' }), null);
});

test('active workout persists through storage normalize, JSON and backup codes', async () => {
  const session = getSessionPlan(1, 'evening', 'single');
  const state = getDefaultShadowPtState('2027-01-01');
  const engine = startWorkoutEngine(
    createInitialWorkoutState(session.exercises, 'left', 0)
  ).state;
  const cp = createWorkoutCheckpoint(
    { ...engine, phase: 'work', remainingSeconds: 13, elapsedWorkoutSeconds: 20 },
    metaFor()
  );
  assert.ok(cp);
  if (!cp) return;
  state.activeWorkout = cp;

  const normalized = normalizeShadowPtState(
    JSON.parse(JSON.stringify(state)),
    '2027-01-01'
  );
  assert.deepEqual(normalized.activeWorkout, cp);

  const imported = importShadowPtStateJson(exportShadowPtStateJson(state));
  assert.deepEqual(imported.activeWorkout, cp);

  const code = await encodeBackupCode(state);
  const decoded = await decodeBackupCode(code);
  assert.deepEqual(decoded.activeWorkout, cp);

  // Legacy state without activeWorkout migrates to null.
  const legacy = normalizeShadowPtState(
    { ...JSON.parse(JSON.stringify(state)), activeWorkout: undefined },
    '2027-01-01'
  );
  assert.equal(legacy.activeWorkout, null);

  // Malformed checkpoints are dropped, not trusted.
  assert.equal(
    normalizeShadowPtState({ ...state, activeWorkout: { phase: 'work' } }, '2027-01-01')
      .activeWorkout,
    null
  );
  assert.equal(
    normalizeShadowPtState(
      { ...state, activeWorkout: { ...cp, remainingSeconds: -5 } },
      '2027-01-01'
    ).activeWorkout,
    null
  );
  assert.equal(
    normalizeShadowPtState(
      { ...state, activeWorkout: { ...cp, segmentId: '' } },
      '2027-01-01'
    ).activeWorkout,
    null
  );
  // Sanitizer normalizes single-mode session type to evening.
  const forcedEvening = normalizeShadowPtState(
    { ...state, activeWorkout: { ...cp, sessionType: 'morning' } },
    '2027-01-01'
  ).activeWorkout;
  assert.equal(forcedEvening?.sessionType, 'evening');

  // Split-mode checkpoint keeps morning slot.
  const splitCp = normalizeShadowPtState(
    {
      ...state,
      scheduleMode: 'split',
      activeWorkout: {
        ...cp,
        scheduleMode: 'split',
        sessionType: 'morning',
        segmentId: buildWorkoutSegments(
          getSessionPlan(1, 'morning', 'split').exercises,
          'left',
          0
        )[0].id,
      },
    },
    '2027-01-01'
  ).activeWorkout;
  assert.equal(splitCp?.sessionType, 'morning');

  // A checkpoint whose plan-shaping settings disagree with top-level state is
  // dropped instead of showing a resume card the player could never restore.
  assert.equal(
    normalizeShadowPtState(
      { ...state, scheduleMode: 'single', activeWorkout: { ...cp, scheduleMode: 'split' } },
      '2027-01-01'
    ).activeWorkout,
    null
  );
  assert.equal(
    normalizeShadowPtState(
      { ...state, facialTightSide: 'right', activeWorkout: { ...cp, facialTightSide: 'left' } },
      '2027-01-01'
    ).activeWorkout,
    null
  );
  assert.equal(
    normalizeShadowPtState(
      { ...state, overloadBonusSeconds: 10, activeWorkout: { ...cp, overloadBonusSeconds: 0 } },
      '2027-01-01'
    ).activeWorkout,
    null
  );
});

test('merged session plan identity remains stable for checkpoint metadata', () => {
  const merged = buildMergedSessionPlan(WEEKLY_SCHEDULE[0]);
  assert.ok(merged.exercises.length > 10);
  // Single-mode schedule ignores morning slot on restore.
  const cp = restoreActiveWorkout({
    dayId: 1,
    sessionType: 'morning',
    scheduleMode: 'single',
    facialTightSide: 'left',
    overloadBonusSeconds: 0,
    segmentId: buildWorkoutSegments(merged.exercises, 'left', 0)[0].id,
    currentSegmentIndex: 0,
    phase: 'prepare',
    remainingSeconds: 5,
    phaseTotalSeconds: 5,
    elapsedWorkoutSeconds: 0,
    updatedAt: new Date(0).toISOString(),
  });
  assert.equal(cp?.segment.exercise.id, merged.exercises[0].id);
  assert.equal(cp?.state.segments[0].exercise.id, merged.exercises[0].id);
});
