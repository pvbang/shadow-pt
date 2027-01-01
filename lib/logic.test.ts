import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildYoutubeEmbedUrl,
  buildYoutubeSearchUrl,
  extractYoutubeVideoId,
} from './youtube';
import {
  calculateStreak,
  getEffectiveHoldSeconds,
  getPersonalizedExercise,
  getTimeAwareContext,
  getTodayDayId,
} from './scheduleLogic';
import {
  addExtraTime,
  buildWorkoutSegments,
  createInitialWorkoutState,
  skipCurrentPhase,
  startWorkoutEngine,
  tickWorkoutSecond,
} from './workoutEngine';
import { WEEKLY_SCHEDULE } from './workoutData';

test('extractYoutubeVideoId parses watch, short, youtu.be, embed and rejects invalid URLs', () => {
  assert.equal(
    extractYoutubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'dQw4w9WgXcQ'
  );
  assert.equal(
    extractYoutubeVideoId('https://youtu.be/dQw4w9WgXcQ?t=42'),
    'dQw4w9WgXcQ'
  );
  assert.equal(
    extractYoutubeVideoId('https://youtube.com/shorts/AbC123_-xyz?feature=share'),
    'AbC123_-xyz'
  );
  assert.equal(
    extractYoutubeVideoId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'),
    'dQw4w9WgXcQ'
  );
  assert.equal(extractYoutubeVideoId('https://example.com/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(extractYoutubeVideoId('not-a-valid-link'), null);
  assert.equal(
    buildYoutubeEmbedUrl('dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&playsinline=1'
  );
  assert.match(buildYoutubeSearchUrl('RKC plank form'), /search_query=RKC%20plank%20form/);
});

test('weekly schedule contains complete 7 days with morning and evening sessions', () => {
  assert.equal(WEEKLY_SCHEDULE.length, 7);
  for (const day of WEEKLY_SCHEDULE) {
    assert.ok(day.morning.exercises.length >= 3, `Day ${day.dayId} morning missing exercises`);
    assert.ok(day.evening.exercises.length >= 4, `Day ${day.dayId} evening missing exercises`);
    for (const ex of [...day.morning.exercises, ...day.evening.exercises]) {
      assert.ok(ex.nameVi.length > 0);
      assert.ok(ex.nameEn.length > 0);
      assert.ok(ex.hackCue.length > 0);
      assert.ok(ex.mistakes.length >= 1);
      assert.ok(ex.steps.length >= 3);
      assert.ok(ex.youtubeQueryEn.length > 0);
      assert.ok(ex.youtubeQueryVi.length > 0);
    }
  }
});

test('time-aware context highlights Morning before 12:00 and Evening from 12:00 onwards', () => {
  const morningGolden = getTimeAwareContext(new Date(2026, 11, 31, 6, 30, 0), 'split');
  assert.equal(morningGolden.highlightedSession, 'morning');
  assert.equal(morningGolden.isInsideIdealWindow, true);

  const lateMorning = getTimeAwareContext(new Date(2026, 11, 31, 10, 15, 0), 'split');
  assert.equal(lateMorning.highlightedSession, 'morning');
  assert.equal(lateMorning.isInsideIdealWindow, false);

  const afternoon = getTimeAwareContext(new Date(2026, 11, 31, 15, 0, 0), 'split');
  assert.equal(afternoon.highlightedSession, 'evening');
  assert.equal(afternoon.isInsideIdealWindow, false);
  assert.equal(afternoon.secondsToTarget, 3 * 3600);

  const eveningGolden = getTimeAwareContext(new Date(2026, 11, 31, 18, 45, 0), 'split');
  assert.equal(eveningGolden.highlightedSession, 'evening');
  assert.equal(eveningGolden.isInsideIdealWindow, true);

  assert.equal(getTodayDayId(new Date(2026, 11, 28)), 1); // Monday
  assert.equal(getTodayDayId(new Date(2026, 11, 27)), 7); // Sunday
});

test('progressive overload and dynamic facial personalization apply accurately', () => {
  const mondayMorning = WEEKLY_SCHEDULE[0].morning.exercises;
  const vacuum = mondayMorning[0];
  const facial = mondayMorning[3];

  assert.equal(getEffectiveHoldSeconds(vacuum, 10), vacuum.holdSeconds + 10);
  assert.equal(getEffectiveHoldSeconds(facial, 10), facial.holdSeconds);

  const facialRight = getPersonalizedExercise(facial, 'right', 10);
  assert.match(facialRight.hackCue, /bên PHẢI 60s/);
  assert.match(facialRight.hackCue, /bên TRÁI/);

  const facialLeft = getPersonalizedExercise(facial, 'left', 10);
  assert.match(facialLeft.hackCue, /bên TRÁI 60s/);
  assert.match(facialLeft.hackCue, /bên PHẢI/);
});

test('workout engine transitions through prepare -> work -> halfway -> rest -> complete and supports +10s & skip', () => {
  const sampleExercises = WEEKLY_SCHEDULE[0].evening.exercises.filter(
    (e) => e.id === 'self-resisted-bicep-curl'
  ); // perSide bicep curl: 3 sets x 15s/side = 6 segments
  const segments = buildWorkoutSegments(sampleExercises, 'right', 5);
  assert.equal(segments.length, 6);
  assert.equal(segments[0].holdSeconds, 20);
  assert.equal(segments[0].side, 'Trái');
  assert.equal(segments[1].side, 'Phải');

  let state = createInitialWorkoutState(sampleExercises, 'right', 5);
  let res = startWorkoutEngine(state);
  state = res.state;
  assert.equal(state.phase, 'prepare');
  assert.equal(res.events[0].type, 'speak_prep');

  // Tick 5 seconds of prepare -> transitions to work with chime_start
  let lastEvents = res.events;
  for (let i = 0; i < 5; i += 1) {
    res = tickWorkoutSecond(state);
    state = res.state;
    lastEvents = res.events;
  }
  assert.equal(state.phase, 'work');
  assert.equal(state.remainingSeconds, 20);
  assert.ok(lastEvents.some((e) => e.type === 'chime_start'));

  // Add +10s
  state = addExtraTime(state, 10);
  assert.equal(state.remainingSeconds, 30);

  // Tick down 15s -> triggers halfway beep at remaining === 15
  let sawHalfway = false;
  for (let i = 0; i < 15; i += 1) {
    res = tickWorkoutSecond(state);
    state = res.state;
    if (res.events.some((e) => e.type === 'beep_halfway')) {
      sawHalfway = true;
    }
  }
  assert.equal(sawHalfway, true);

  // Skip through remaining 6 segments to complete
  let guard = 0;
  while (state.phase !== 'complete' && guard < 20) {
    res = skipCurrentPhase(state);
    state = res.state;
    guard += 1;
  }
  assert.equal(state.phase, 'complete');
});

test('calculateStreak counts consecutive training days cleanly', () => {
  const logs = [
    { id: '1', date: '2026-12-29', dayId: 2 as const, sessionType: 'morning' as const, completedAt: '', totalSeconds: 900, overloadBonus: 0 },
    { id: '2', date: '2026-12-30', dayId: 3 as const, sessionType: 'evening' as const, completedAt: '', totalSeconds: 1500, overloadBonus: 0 },
    { id: '3', date: '2026-12-31', dayId: 4 as const, sessionType: 'morning' as const, completedAt: '', totalSeconds: 900, overloadBonus: 0 },
  ];
  assert.equal(calculateStreak(logs, '2026-12-31'), 3);
  assert.equal(calculateStreak(logs.slice(0, 2), '2026-12-31'), 2); // still alive from yesterday
  assert.equal(calculateStreak(logs.slice(0, 1), '2026-12-31'), 0); // broken
});
