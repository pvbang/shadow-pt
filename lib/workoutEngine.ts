import type { ExerciseItem, FacialTightSide } from './types';
import { formatSideLabel, getPersonalizedExercise } from './scheduleLogic';

export type WorkoutPhase = 'idle' | 'prepare' | 'work' | 'rest' | 'complete';

export type WorkoutCueEvent =
  | { type: 'beep_countdown'; secondsLeft: number }
  | { type: 'chime_start'; exerciseName: string; hackCue: string; side?: 'Trái' | 'Phải'; setNumber: number; totalSets: number; isDynamic?: boolean }
  | { type: 'beep_halfway' }
  | { type: 'tone_rest'; nextLabel: string }
  | { type: 'speak_prep'; exerciseName: string; hackCue: string; side?: 'Trái' | 'Phải'; setNumber: number; totalSets: number }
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
    events: [
      {
        type: 'speak_prep',
        exerciseName: first.exercise.nameVi,
        hackCue: first.exercise.hackCue,
        side: first.side,
        setNumber: first.setNumber,
        totalSets: first.totalSets,
      },
    ],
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
      events: [
        {
          type: 'chime_start',
          exerciseName: current.exercise.nameVi,
          hackCue: current.exercise.hackCue,
          side: current.side,
          setNumber: current.setNumber,
          totalSets: current.totalSets,
          isDynamic: current.exercise.method === 'dynamic',
        },
      ],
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
      events: [
        {
          type: 'speak_prep',
          exerciseName: nextSegment.exercise.nameVi,
          hackCue: nextSegment.exercise.hackCue,
          side: nextSegment.side,
          setNumber: nextSegment.setNumber,
          totalSets: nextSegment.totalSets,
        },
      ],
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
      events: [
        {
          type: 'speak_prep',
          exerciseName: nextSegment.exercise.nameVi,
          hackCue: nextSegment.exercise.hackCue,
          side: nextSegment.side,
          setNumber: nextSegment.setNumber,
          totalSets: nextSegment.totalSets,
        },
      ],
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
    events: [
      {
        type: 'chime_start',
        exerciseName: nextSegment.exercise.nameVi,
        hackCue: nextSegment.exercise.hackCue,
        side: nextSegment.side,
        setNumber: nextSegment.setNumber,
        totalSets: nextSegment.totalSets,
        isDynamic: nextSegment.exercise.method === 'dynamic',
      },
    ],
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
      events.push({ type: 'beep_halfway' });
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
    events.push({
      type: 'chime_start',
      exerciseName: current.exercise.nameVi,
      hackCue: current.exercise.hackCue,
      side: current.side,
      setNumber: current.setNumber,
      totalSets: current.totalSets,
      isDynamic: current.exercise.method === 'dynamic',
    });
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
    const nextLabel = nextSegment.side
      ? `${nextSegment.exercise.nameVi} (${formatSideLabel(nextSegment.exercise, nextSegment.side)} · Hiệp ${nextSegment.setNumber}/${nextSegment.totalSets})`
      : `${nextSegment.exercise.nameVi} (Hiệp ${nextSegment.setNumber}/${nextSegment.totalSets})`;

    events.push({ type: 'tone_rest', nextLabel });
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
    events.push({
      type: 'speak_prep',
      exerciseName: nextSegment.exercise.nameVi,
      hackCue: nextSegment.exercise.hackCue,
      side: nextSegment.side,
      setNumber: nextSegment.setNumber,
      totalSets: nextSegment.totalSets,
    });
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

  events.push({
    type: 'chime_start',
    exerciseName: nextSegment.exercise.nameVi,
    hackCue: nextSegment.exercise.hackCue,
    side: nextSegment.side,
    setNumber: nextSegment.setNumber,
    totalSets: nextSegment.totalSets,
    isDynamic: nextSegment.exercise.method === 'dynamic',
  });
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
