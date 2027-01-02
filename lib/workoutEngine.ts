import type {
  ActiveWorkoutCheckpoint,
  DayId,
  ExerciseItem,
  FacialTightSide,
  ScheduleMode,
  SessionType,
} from './types';
import { formatSideLabel, getPersonalizedExercise, getSessionPlan } from './scheduleLogic';

export type WorkoutPhase = 'idle' | 'prepare' | 'work' | 'rest' | 'complete';

export type WorkoutCueEvent =
  | { type: 'beep_countdown'; secondsLeft: number }
  | {
      type: 'chime_start';
      exerciseId: string;
      exerciseName: string;
      hackCue: string;
      side?: 'Trái' | 'Phải';
      setNumber: number;
      totalSets: number;
      isDynamic?: boolean;
      phaseSeconds?: number;
    }
  | {
      type: 'beep_halfway';
      exerciseId: string;
      exerciseName: string;
      setNumber: number;
      totalSets: number;
      phaseSeconds?: number;
    }
  | {
      type: 'tone_rest';
      fromExerciseId: string;
      nextLabel: string;
      nextExerciseId: string;
      nextExerciseName: string;
      nextSide?: 'Trái' | 'Phải';
      nextSetNumber: number;
      nextTotalSets: number;
      phaseSeconds?: number;
    }
  | {
      type: 'speak_prep';
      exerciseId: string;
      exerciseName: string;
      hackCue: string;
      side?: 'Trái' | 'Phải';
      setNumber: number;
      totalSets: number;
      phaseSeconds?: number;
    }
  | { type: 'fanfare_complete' };

export interface WorkoutSegment {
  id: string;
  exerciseIndex: number;
  exercise: ExerciseItem;
  setNumber: number;
  totalSets: number;
  side?: 'Trái' | 'Phải';
  holdSeconds: number;
  restSeconds: number;
}

export interface WorkoutEngineState {
  phase: WorkoutPhase;
  segments: WorkoutSegment[];
  currentSegmentIndex: number;
  remainingSeconds: number;
  phaseTotalSeconds: number;
  isPaused: boolean;
  elapsedWorkoutSeconds: number;
}

export const PREPARE_SECONDS = 5;

export interface WorkoutCheckpointMeta {
  dayId: DayId;
  sessionType: SessionType;
  targetDateKey?: string | null;
  scheduleMode: ScheduleMode;
  facialTightSide: FacialTightSide;
  overloadBonusSeconds: number;
}

function chimeStartEvent(segment: WorkoutSegment): WorkoutCueEvent {
  return {
    type: 'chime_start',
    exerciseId: segment.exercise.id,
    exerciseName: segment.exercise.nameVi,
    hackCue: segment.exercise.hackCue,
    side: segment.side,
    setNumber: segment.setNumber,
    totalSets: segment.totalSets,
    isDynamic: segment.exercise.method === 'dynamic',
    phaseSeconds: segment.holdSeconds,
  };
}

function speakPrepEvent(segment: WorkoutSegment): WorkoutCueEvent {
  return {
    type: 'speak_prep',
    exerciseId: segment.exercise.id,
    exerciseName: segment.exercise.nameVi,
    hackCue: segment.exercise.hackCue,
    side: segment.side,
    setNumber: segment.setNumber,
    totalSets: segment.totalSets,
    phaseSeconds: PREPARE_SECONDS,
  };
}

function toneRestEvent(
  nextSegment: WorkoutSegment,
  fromExerciseId: string,
  restSeconds?: number
): WorkoutCueEvent {
  const nextLabel = nextSegment.side
    ? `${nextSegment.exercise.nameVi} (${formatSideLabel(nextSegment.exercise, nextSegment.side)} · Hiệp ${nextSegment.setNumber}/${nextSegment.totalSets})`
    : `${nextSegment.exercise.nameVi} (Hiệp ${nextSegment.setNumber}/${nextSegment.totalSets})`;
  return {
    type: 'tone_rest',
    fromExerciseId,
    nextLabel,
    nextExerciseId: nextSegment.exercise.id,
    nextExerciseName: nextSegment.exercise.nameVi,
    nextSide: nextSegment.side,
    nextSetNumber: nextSegment.setNumber,
    nextTotalSets: nextSegment.totalSets,
    phaseSeconds: restSeconds,
  };
}

/** True when a checkpoint belongs to the current player/session configuration. */
export function isCheckpointCompatible(
  checkpoint: ActiveWorkoutCheckpoint | null | undefined,
  meta: WorkoutCheckpointMeta
): checkpoint is ActiveWorkoutCheckpoint {
  if (!checkpoint) return false;
  return (
    checkpoint.dayId === meta.dayId &&
    checkpoint.sessionType === meta.sessionType &&
    (checkpoint.targetDateKey ?? null) === (meta.targetDateKey ?? null) &&
    checkpoint.scheduleMode === meta.scheduleMode &&
    checkpoint.facialTightSide === meta.facialTightSide &&
    checkpoint.overloadBonusSeconds === meta.overloadBonusSeconds
  );
}

/** Snapshot an active engine state for persistence; idle/complete states are not resumable. */
export function createWorkoutCheckpoint(
  state: WorkoutEngineState,
  meta: WorkoutCheckpointMeta
): ActiveWorkoutCheckpoint | null {
  if (state.phase !== 'prepare' && state.phase !== 'work' && state.phase !== 'rest') {
    return null;
  }
  const segment = state.segments[state.currentSegmentIndex];
  if (!segment) return null;
  return {
    dayId: meta.dayId,
    sessionType: meta.sessionType,
    ...(meta.targetDateKey ? { targetDateKey: meta.targetDateKey } : {}),
    scheduleMode: meta.scheduleMode,
    facialTightSide: meta.facialTightSide,
    overloadBonusSeconds: meta.overloadBonusSeconds,
    segmentId: segment.id,
    currentSegmentIndex: state.currentSegmentIndex,
    phase: state.phase,
    remainingSeconds: Math.max(1, Math.round(state.remainingSeconds)),
    phaseTotalSeconds: Math.max(1, Math.round(state.phaseTotalSeconds)),
    elapsedWorkoutSeconds: Math.max(0, Math.round(state.elapsedWorkoutSeconds)),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Rebuild a paused engine state from a checkpoint. Returns null when the
 * checkpoint is stale (segment no longer exists in the plan) or malformed.
 */
export function restoreWorkoutState(
  exercises: ExerciseItem[],
  facialTightSide: FacialTightSide,
  overloadBonusSeconds: number,
  checkpoint: ActiveWorkoutCheckpoint | null | undefined
): WorkoutEngineState | null {
  if (!checkpoint) return null;
  if (
    (checkpoint.phase !== 'prepare' &&
      checkpoint.phase !== 'work' &&
      checkpoint.phase !== 'rest') ||
    checkpoint.remainingSeconds <= 0 ||
    checkpoint.phaseTotalSeconds <= 0 ||
    checkpoint.elapsedWorkoutSeconds < 0
  ) {
    return null;
  }
  const segments = buildWorkoutSegments(
    exercises,
    facialTightSide,
    overloadBonusSeconds
  );
  const segmentIndex = segments.findIndex((s) => s.id === checkpoint.segmentId);
  if (segmentIndex === -1) return null;
  return {
    phase: checkpoint.phase,
    segments,
    currentSegmentIndex: segmentIndex,
    remainingSeconds: checkpoint.remainingSeconds,
    phaseTotalSeconds: checkpoint.phaseTotalSeconds,
    // Restored sessions always wait for an explicit resume tap.
    isPaused: true,
    elapsedWorkoutSeconds: checkpoint.elapsedWorkoutSeconds,
  };
}

/**
 * Rebuild both engine and active segment directly from any persisted
 * checkpoint (used by UI to render resume cards without mounting the player).
 */
export function restoreActiveWorkout(
  checkpoint: ActiveWorkoutCheckpoint | null | undefined
): { state: WorkoutEngineState; segment: WorkoutSegment } | null {
  if (!checkpoint) return null;
  const session = getSessionPlan(
    checkpoint.dayId,
    checkpoint.sessionType,
    checkpoint.scheduleMode
  );
  const state = restoreWorkoutState(
    session.exercises,
    checkpoint.facialTightSide,
    checkpoint.overloadBonusSeconds,
    checkpoint
  );
  if (!state) return null;
  const segment = state.segments[state.currentSegmentIndex];
  if (!segment) return null;
  return { state, segment };
}

export function buildWorkoutSegments(
  exercises: ExerciseItem[],
  facialTightSide: FacialTightSide,
  overloadBonusSeconds: number
): WorkoutSegment[] {
  const segments: WorkoutSegment[] = [];

  exercises.forEach((rawEx, exerciseIndex) => {
    const ex = getPersonalizedExercise(rawEx, facialTightSide, overloadBonusSeconds);
    for (let setNumber = 1; setNumber <= ex.sets; setNumber += 1) {
      if (ex.perSide) {
        segments.push({
          id: `${ex.id}-s${setNumber}-left`,
          exerciseIndex,
          exercise: ex,
          setNumber,
          totalSets: ex.sets,
          side: 'Trái',
          holdSeconds: ex.holdSeconds,
          restSeconds: 5, // quick 5s side switch
        });
        segments.push({
          id: `${ex.id}-s${setNumber}-right`,
          exerciseIndex,
          exercise: ex,
          setNumber,
          totalSets: ex.sets,
          side: 'Phải',
          holdSeconds: ex.holdSeconds,
          restSeconds: ex.restSeconds,
        });
      } else {
        segments.push({
          id: `${ex.id}-s${setNumber}`,
          exerciseIndex,
          exercise: ex,
          setNumber,
          totalSets: ex.sets,
          holdSeconds: ex.holdSeconds,
          restSeconds: ex.restSeconds,
        });
      }
    }
  });

  return segments;
}

export function createInitialWorkoutState(
  exercises: ExerciseItem[],
  facialTightSide: FacialTightSide,
  overloadBonusSeconds: number
): WorkoutEngineState {
  const segments = buildWorkoutSegments(
    exercises,
    facialTightSide,
    overloadBonusSeconds
  );

  return {
    phase: 'idle',
    segments,
    currentSegmentIndex: 0,
    remainingSeconds: PREPARE_SECONDS,
    phaseTotalSeconds: PREPARE_SECONDS,
    isPaused: false,
    elapsedWorkoutSeconds: 0,
  };
}

export function startWorkoutEngine(
  state: WorkoutEngineState
): { state: WorkoutEngineState; events: WorkoutCueEvent[] } {
  if (state.segments.length === 0) {
    return {
      state: { ...state, phase: 'complete', remainingSeconds: 0, phaseTotalSeconds: 0 },
      events: [{ type: 'fanfare_complete' }],
    };
  }

  const first = state.segments[0];
  return {
    state: {
      ...state,
      phase: 'prepare',
      currentSegmentIndex: 0,
      remainingSeconds: PREPARE_SECONDS,
      phaseTotalSeconds: PREPARE_SECONDS,
      isPaused: false,
      elapsedWorkoutSeconds: 0,
    },
    events: [speakPrepEvent(first)],
  };
}

export function addExtraTime(
  state: WorkoutEngineState,
  extraSeconds = 10
): WorkoutEngineState {
  if (state.phase === 'idle' || state.phase === 'complete') return state;
  return {
    ...state,
    remainingSeconds: state.remainingSeconds + extraSeconds,
    phaseTotalSeconds: Math.max(
      state.phaseTotalSeconds,
      state.remainingSeconds + extraSeconds
    ),
  };
}

export function togglePauseWorkout(state: WorkoutEngineState): WorkoutEngineState {
  if (state.phase === 'idle' || state.phase === 'complete') return state;
  return { ...state, isPaused: !state.isPaused };
}

export function setPausedWorkout(
  state: WorkoutEngineState,
  paused: boolean
): WorkoutEngineState {
  if (state.phase === 'idle' || state.phase === 'complete') return state;
  return { ...state, isPaused: paused };
}

export function skipCurrentPhase(
  state: WorkoutEngineState
): { state: WorkoutEngineState; events: WorkoutCueEvent[] } {
  if (state.phase === 'idle' || state.phase === 'complete') {
    return { state, events: [] };
  }

  const current = state.segments[state.currentSegmentIndex];
  if (!current) {
    return {
      state: { ...state, phase: 'complete', remainingSeconds: 0, phaseTotalSeconds: 0 },
      events: [{ type: 'fanfare_complete' }],
    };
  }

  if (state.phase === 'prepare') {
    return {
      state: {
        ...state,
        phase: 'work',
        remainingSeconds: current.holdSeconds,
        phaseTotalSeconds: current.holdSeconds,
      },
      events: [chimeStartEvent(current)],
    };
  }

  const nextIndex = state.currentSegmentIndex + 1;
  if (nextIndex >= state.segments.length) {
    return {
      state: {
        ...state,
        phase: 'complete',
        remainingSeconds: 0,
        phaseTotalSeconds: 0,
        isPaused: false,
      },
      events: [{ type: 'fanfare_complete' }],
    };
  }

  const nextSegment = state.segments[nextIndex];
  if (state.phase === 'work') {
    // Skip straight to next segment's prepare or rest -> make Skip from Work go directly to next segment's prepare for snappy control!
    return {
      state: {
        ...state,
        phase: 'prepare',
        currentSegmentIndex: nextIndex,
        remainingSeconds: PREPARE_SECONDS,
        phaseTotalSeconds: PREPARE_SECONDS,
      },
      events: [speakPrepEvent(nextSegment)],
    };
  }

  // From rest -> start next segment's work immediately (or 3s prepare if new exercise)
  const isNewExercise = nextSegment.exerciseIndex !== current.exerciseIndex;
  if (isNewExercise) {
    return {
      state: {
        ...state,
        phase: 'prepare',
        currentSegmentIndex: nextIndex,
        remainingSeconds: PREPARE_SECONDS,
        phaseTotalSeconds: PREPARE_SECONDS,
      },
      events: [speakPrepEvent(nextSegment)],
    };
  }

  return {
    state: {
      ...state,
      phase: 'work',
      currentSegmentIndex: nextIndex,
      remainingSeconds: nextSegment.holdSeconds,
      phaseTotalSeconds: nextSegment.holdSeconds,
    },
    events: [chimeStartEvent(nextSegment)],
  };
}

export function tickWorkoutSecond(
  state: WorkoutEngineState
): { state: WorkoutEngineState; events: WorkoutCueEvent[] } {
  if (state.isPaused || state.phase === 'idle' || state.phase === 'complete') {
    return { state, events: [] };
  }

  const current = state.segments[state.currentSegmentIndex];
  if (!current) {
    return {
      state: { ...state, phase: 'complete', remainingSeconds: 0, phaseTotalSeconds: 0 },
      events: [{ type: 'fanfare_complete' }],
    };
  }

  const nextRemaining = state.remainingSeconds - 1;
  const elapsed = state.elapsedWorkoutSeconds + 1;
  const events: WorkoutCueEvent[] = [];

  if (nextRemaining > 0) {
    // Halfway alert during work phase (only for holds >= 14s)
    if (
      state.phase === 'work' &&
      state.phaseTotalSeconds >= 14 &&
      nextRemaining === Math.floor(state.phaseTotalSeconds / 2)
    ) {
      events.push({
        type: 'beep_halfway',
        exerciseId: current.exercise.id,
        exerciseName: current.exercise.nameVi,
        setNumber: current.setNumber,
        totalSets: current.totalSets,
        phaseSeconds: state.phaseTotalSeconds,
      });
    }

    // 3-2-1 countdown beeps
    if (nextRemaining <= 3) {
      events.push({ type: 'beep_countdown', secondsLeft: nextRemaining });
    }

    return {
      state: {
        ...state,
        remainingSeconds: nextRemaining,
        elapsedWorkoutSeconds: elapsed,
      },
      events,
    };
  }

  // Phase reached 0 -> transition automatically
  if (state.phase === 'prepare') {
    events.push(chimeStartEvent(current));
    return {
      state: {
        ...state,
        phase: 'work',
        remainingSeconds: current.holdSeconds,
        phaseTotalSeconds: current.holdSeconds,
        elapsedWorkoutSeconds: elapsed,
      },
      events,
    };
  }

  if (state.phase === 'work') {
    const nextIndex = state.currentSegmentIndex + 1;
    if (nextIndex >= state.segments.length) {
      events.push({ type: 'fanfare_complete' });
      return {
        state: {
          ...state,
          phase: 'complete',
          remainingSeconds: 0,
          phaseTotalSeconds: 0,
          elapsedWorkoutSeconds: elapsed,
        },
        events,
      };
    }

    const nextSegment = state.segments[nextIndex];

    events.push(toneRestEvent(nextSegment, current.exercise.id, current.restSeconds));
    return {
      state: {
        ...state,
        phase: 'rest',
        remainingSeconds: current.restSeconds,
        phaseTotalSeconds: current.restSeconds,
        elapsedWorkoutSeconds: elapsed,
      },
      events,
    };
  }

  // phase === 'rest' finished -> advance to next segment
  const nextIndex = state.currentSegmentIndex + 1;
  if (nextIndex >= state.segments.length) {
    events.push({ type: 'fanfare_complete' });
    return {
      state: {
        ...state,
        phase: 'complete',
        remainingSeconds: 0,
        phaseTotalSeconds: 0,
        elapsedWorkoutSeconds: elapsed,
      },
      events,
    };
  }

  const nextSegment = state.segments[nextIndex];
  const isNewExercise = nextSegment.exerciseIndex !== current.exerciseIndex;

  if (isNewExercise) {
    events.push(speakPrepEvent(nextSegment));
    return {
      state: {
        ...state,
        phase: 'prepare',
        currentSegmentIndex: nextIndex,
        remainingSeconds: PREPARE_SECONDS,
        phaseTotalSeconds: PREPARE_SECONDS,
        elapsedWorkoutSeconds: elapsed,
      },
      events,
    };
  }

  events.push(chimeStartEvent(nextSegment));
  return {
    state: {
      ...state,
      phase: 'work',
      currentSegmentIndex: nextIndex,
      remainingSeconds: nextSegment.holdSeconds,
      phaseTotalSeconds: nextSegment.holdSeconds,
      elapsedWorkoutSeconds: elapsed,
    },
    events,
  };
}
