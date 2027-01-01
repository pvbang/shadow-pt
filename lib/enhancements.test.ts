import test from 'node:test';
import assert from 'node:assert/strict';
import { WEEKLY_SCHEDULE, DAILY_HABITS, getDailyHabits } from './workoutData';
import {
  DAILY_TIPS,
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  MEAL_PLAN_7_DAYS,
} from './knowledgeData';
import {
  buildMergedSessionPlan,
  calculateBmi,
  calculateStreak,
  estimateSessionDurationSeconds,
  estimateSessionMinutes,
  formatExerciseDose,
  formatSessionLabel,
  formatSideLabel,
  getEffectiveHoldSeconds,
  getPersonalizedExercise,
  getProteinTargetGrams,
  getScheduledSessionTypes,
  getSessionPlan,
  getTimeAwareContext,
  upsertCompletedSession,
} from './scheduleLogic';
import {
  addDaysToKey,
  buildThirtyDayChecklist,
  diffDaysKeys,
  getChecklistSessionStatus,
  getConsecutiveMissedDays,
  getMakeupRuleText,
  getMissedSessionsNeedingMakeup,
  getProgramStats,
  getTodayMakeupBanner,
  isValidDateKey,
  logSatisfiesSession,
  resolveChecklistAnchor,
} from './progressCalendar';
import { buildWorkoutSegments } from './workoutEngine';
import {
  decodeBackupCode,
  encodeBackupCode,
  exportShadowPtStateJson,
  getDefaultShadowPtState,
  importShadowPtStateJson,
  normalizeShadowPtState,
  shouldRemindBackup,
} from './storage';
import type {
  CompletedSessionLog,
  DayId,
  ScheduleMode,
  SessionType,
} from './types';

const allExercises = WEEKLY_SCHEDULE.flatMap((d) => [
  ...d.morning.exercises,
  ...d.evening.exercises,
]);

function makeLog(
  date: string,
  sessionType: SessionType,
  extra: Partial<CompletedSessionLog> = {}
): CompletedSessionLog {
  return {
    id: `log-${date}-${sessionType}-${Math.random()}`,
    date,
    dayId: 4 as DayId,
    sessionType,
    completedAt: `${date}T07:00:00.000Z`,
    totalSeconds: 900,
    overloadBonus: 0,
    ...extra,
  };
}

test('every scheduled exercise has a verified-format preset YouTube video and coaching metadata', () => {
  for (const ex of allExercises) {
    assert.match(
      ex.defaultVideoId ?? '',
      /^[A-Za-z0-9_-]{11}$/,
      `${ex.id} missing valid defaultVideoId`
    );
    assert.ok((ex.videoTitle ?? '').length > 3, `${ex.id} missing videoTitle`);
    assert.match(
      ex.videoViId ?? '',
      /^[A-Za-z0-9_-]{11}$/,
      `${ex.id} missing valid Vietnamese videoViId`
    );
    assert.ok((ex.videoViTitle ?? '').length > 3, `${ex.id} missing videoViTitle`);
    assert.notEqual(
      ex.videoViId,
      ex.defaultVideoId,
      `${ex.id} Vietnamese preset should differ from the English preset`
    );
    assert.ok((ex.benefit ?? '').length > 10, `${ex.id} missing benefit`);
    assert.ok((ex.breathingCue ?? '').length > 5, `${ex.id} missing breathingCue`);
  }

  // Unique exercise IDs resolve to one canonical video id.
  const byId = new Map<string, string>();
  const idsByVideo = new Map<string, Set<string>>();
  const idsByViVideo = new Map<string, Set<string>>();
  for (const ex of allExercises) {
    const prev = byId.get(ex.id);
    if (prev) assert.equal(prev, ex.defaultVideoId, `conflicting video for ${ex.id}`);
    byId.set(ex.id, ex.defaultVideoId ?? '');
    const set = idsByVideo.get(ex.defaultVideoId ?? '') ?? new Set<string>();
    set.add(ex.id);
    idsByVideo.set(ex.defaultVideoId ?? '', set);
    const viSet = idsByViVideo.get(ex.videoViId ?? '') ?? new Set<string>();
    viSet.add(ex.id);
    idsByViVideo.set(ex.videoViId ?? '', viSet);
  }
  // Only the RKC plank and its max-hold test variant may share a video.
  for (const [videoId, ids] of idsByVideo) {
    if (ids.size > 1) {
      assert.deepEqual(
        [...ids].sort(),
        ['rkc-plank', 'rkc-plank-max'],
        `unexpected duplicate video ${videoId}`
      );
    }
  }
  for (const [videoId, ids] of idsByViVideo) {
    if (ids.size > 1) {
      assert.deepEqual(
        [...ids].sort(),
        ['rkc-plank', 'rkc-plank-max'],
        `unexpected duplicate Vietnamese video ${videoId}`
      );
    }
  }
});

test('pelvic floor core-control block is scheduled and excluded from overload bonus', () => {
  const ids = new Set(allExercises.map((e) => e.id));
  assert.ok(ids.has('kegel-hold'));
  assert.ok(ids.has('reverse-kegel-breathing'));
  assert.ok(ids.has('glute-bridge-hold'));

  const meatKegel = allExercises.find((e) => e.id === 'kegel-hold');
  assert.ok(meatKegel);
  assert.equal(meatKegel.method, 'pelvic');
  assert.equal(getEffectiveHoldSeconds(meatKegel, 10), meatKegel.holdSeconds);
  assert.match(meatKegel.priorityLabel, /Core kiểm soát/i);

  // Appears on at least 5 days of the week.
  const daysWithKegel = WEEKLY_SCHEDULE.filter((d) =>
    [...d.morning.exercises, ...d.evening.exercises].some((e) => e.id === 'kegel-hold')
  );
  assert.ok(daysWithKegel.length >= 5, `kegel scheduled on ${daysWithKegel.length} days`);

  // Facial personalization never alters pelvic exercises.
  const personalized = getPersonalizedExercise(meatKegel, 'right', 15);
  assert.equal(personalized.holdSeconds, meatKegel.holdSeconds);
});

test('session durations include warm-up/cooldown and stay inside the daily time budget', () => {
  for (const day of WEEKLY_SCHEDULE) {
    assert.ok(day.morning.warmup.length >= 2);
    assert.ok(day.morning.cooldown.length >= 1);
    assert.ok(day.evening.warmup.length >= 2);
    assert.ok(day.evening.cooldown.length >= 1);

    const morningMin = estimateSessionMinutes(day.morning, 0);
    const eveningMin = estimateSessionMinutes(day.evening, 0);
    assert.ok(morningMin >= 18 && morningMin <= 25, `${day.dayName} morning ${morningMin}m`);
    assert.ok(eveningMin >= 18 && eveningMin <= 36, `${day.dayName} evening ${eveningMin}m`);

    // Adding warm-up/cooldown must make the estimate longer than raw exercise time.
    const rawSeconds = estimateSessionDurationSeconds(day.morning.exercises, 0);
    assert.ok(estimateSessionMinutes(day.morning, 0) * 60 >= rawSeconds);

    // The static duration label on every session must match the real timer estimate.
    for (const sess of [day.morning, day.evening]) {
      const labelMin = Number(sess.durationLabel.match(/(\d+)\s*phút/)?.[1]);
      assert.equal(
        labelMin,
        estimateSessionMinutes(sess, 0),
        `${day.dayName} ${sess.type} label "${sess.durationLabel}" != estimate`
      );
    }
  }

  // Overload adds seconds to holding exercises only.
  const mon = WEEKLY_SCHEDULE[0].evening;
  const baseMin = estimateSessionMinutes(mon, 0);
  const boostedMin = estimateSessionMinutes(mon, 20);
  assert.ok(boostedMin > baseMin);
});

test('program checklist: 30 days from start date with correct today/past/future statuses', () => {
  const start = '2026-12-31';
  const checklist = buildThirtyDayChecklist(start, start, [], 30, 'split');
  assert.equal(checklist.length, 30);
  assert.equal(checklist[0].dateKey, '2026-12-31');
  assert.equal(checklist[29].dateKey, '2027-01-29');
  assert.equal(checklist[0].isToday, true);
  assert.equal(checklist[0].morning.status, 'pending');
  assert.equal(checklist[1].isFuture, true);
  assert.equal(checklist[1].morning.status, 'pending');

  // Invalid start date falls back to today.
  const fallback = buildThirtyDayChecklist('not-a-date', start, [], 30, 'split');
  assert.equal(fallback[0].dateKey, start);

  assert.equal(addDaysToKey('2026-12-31', 1), '2027-01-01');
  assert.equal(diffDaysKeys('2027-01-02', '2026-12-31'), 2);
  assert.equal(isValidDateKey('2026-02-30'), false);
  assert.equal(isValidDateKey('2026-12-31'), true);
});

test('missed sessions: within 48h are makeup-eligible, older misses expire, Sunday evening can rest', () => {
  const start = '2026-12-28'; // Monday
  const today = '2026-12-31'; // Thursday
  const logs = [
    makeLog('2026-12-28', 'morning'),
    makeLog('2026-12-28', 'evening'),
    makeLog('2026-12-29', 'morning'),
    makeLog('2026-12-31', 'morning'),
  ];
  const checklist = buildThirtyDayChecklist(start, today, logs, 30, 'split');
  const mon = checklist[0];
  const tue = checklist[1];
  const wed = checklist[2];
  const thu = checklist[3];

  assert.equal(mon.morning.status, 'completed');
  assert.equal(mon.evening.status, 'completed');
  assert.equal(tue.morning.status, 'completed');
  assert.equal(tue.evening.status, 'missed_makeup'); // 2 days late
  assert.equal(wed.morning.status, 'missed_makeup'); // 1 day late
  assert.equal(wed.evening.status, 'missed_makeup');
  assert.equal(thu.morning.status, 'completed');
  assert.equal(thu.evening.status, 'pending');

  const pending = getMissedSessionsNeedingMakeup(start, today, logs, 'split');
  assert.equal(pending.length, 3);
  assert.ok(pending.every((item) => item.daysLate <= 2));
  assert.ok(pending[0].ruleText.length > 20);

  // Older than 48h expires and is no longer counted as pending makeup.
  const laterChecklist = buildThirtyDayChecklist(start, '2027-01-04', logs, 30, 'split');
  assert.equal(laterChecklist[2].morning.status, 'missed_expired');
  assert.equal(laterChecklist[2].evening.status, 'missed_expired');

  // Sunday evening is optional rest, never a missed session.
  // 2027-01-03 is a Sunday.
  const sundayChecklist = buildThirtyDayChecklist('2026-12-28', '2027-01-06', [], 30, 'split');
  const sunday = sundayChecklist.find((d) => d.dateKey === '2027-01-03');
  assert.ok(sunday);
  assert.equal(sunday.dayId, 7);
  assert.equal(sunday.evening.status, 'optional_rest');
  assert.equal(sunday.morning.status, 'missed_expired');

  // Stats exclude optional rest from required sessions.
  const stats = getProgramStats(sundayChecklist);
  assert.ok(stats.restOptional >= 1);
  assert.equal(stats.totalRequiredSoFar, 19); // Dec 28 – Jan 6: 10 mornings + 9 evenings (Sunday evening is optional)
});

test('checklist rolls to the next 30-day cycle and makeup still works across the boundary', () => {
  const start = '2026-12-01';
  const today = '2026-12-31'; // exactly 30 days after start
  assert.equal(resolveChecklistAnchor(start, today), '2026-12-31');
  const checklist = buildThirtyDayChecklist(start, today, [], 30, 'split');
  assert.equal(checklist[0].dateKey, '2026-12-31');
  assert.equal(checklist[0].isToday, true);
  assert.equal(checklist.length, 30);

  // Yesterday's missed sessions belong to the previous cycle but are still makeup-eligible.
  const pending = getMissedSessionsNeedingMakeup(start, today, [], 'split');
  assert.ok(pending.some((p) => p.dateKey === '2026-12-30' && p.sessionType === 'evening'));
  assert.ok(pending.some((p) => p.dateKey === '2026-12-29' && p.sessionType === 'morning'));
  assert.equal(pending.some((p) => p.dateKey === '2026-12-28'), false);

  // Day 29 of a cycle stays in the first cycle.
  assert.equal(resolveChecklistAnchor(start, '2026-12-30'), '2026-12-01');
  // Future/invalid start dates fall back to today.
  assert.equal(resolveChecklistAnchor('2027-01-05', today), today);
  assert.equal(resolveChecklistAnchor('bad', today), today);
});

test('rollover keeps soft-reset working and completion rate never exceeds 100%', () => {
  // Day 31 of the programme: checklist rolls to a fresh cycle, yet missed days
  // from the previous cycle still trigger the soft-reset banner.
  const banner = getTodayMakeupBanner('2026-12-01', '2026-12-31', [], 'split');
  assert.ok(banner);
  assert.equal(banner.kind, 'soft_reset');
  if (banner.kind === 'soft_reset') {
    assert.ok(banner.consecutiveMissedDays >= 3);
  }

  // Completing every required session plus Sunday evening (optional) stays at 100%.
  const start = '2026-12-28';
  const today = '2027-01-04';
  const logs: CompletedSessionLog[] = [];
  for (let i = 0; i < 8; i += 1) {
    const date = addDaysToKey(start, i);
    logs.push(makeLog(date, 'morning'));
    logs.push(makeLog(date, 'evening'));
  }
  const checklist = buildThirtyDayChecklist(start, today, logs, 30, 'split');
  const stats = getProgramStats(checklist);
  assert.equal(stats.totalRequiredSoFar, 15); // 8 mornings + 7 evenings (Sunday evening optional)
  assert.equal(stats.completed, 15);
  assert.equal(stats.completedMakeup, 0);
  assert.equal(stats.completionRate, 100);
  assert.ok(stats.completionRate <= 100);
});

test('advance sessions are credited to their future date without touching today', () => {
  const today = '2026-12-31';
  const advanceLog = makeLog(today, 'morning', {
    dayId: 6 as DayId,
    forDate: '2027-01-02',
    isMakeup: false,
  });
  const checklist = buildThirtyDayChecklist(today, today, [advanceLog], 30, 'split');
  const todayCell = checklist.find((d) => d.dateKey === today);
  const futureCell = checklist.find((d) => d.dateKey === '2027-01-02');
  assert.ok(todayCell && futureCell);
  assert.equal(todayCell.morning.status, 'pending');
  assert.equal(futureCell.morning.status, 'completed');
  assert.equal(futureCell.morning.label, 'Đã tập trước');
});

test('upsertCompletedSession replaces the same effective date + type and keeps makeup flags', () => {
  const base = [
    makeLog('2026-12-30', 'morning', { forDate: '2026-12-30', isMakeup: false }),
    makeLog('2026-12-31', 'evening'),
  ];
  const replayed = makeLog('2026-12-31', 'morning', { id: 'new-1', totalSeconds: 1234 });
  const afterReplay = upsertCompletedSession(base, replayed);
  assert.equal(afterReplay.length, 3);

  const makeupFirst = makeLog('2026-12-31', 'evening', {
    id: 'mk-1',
    forDate: '2026-12-30',
    isMakeup: true,
  });
  const afterMakeup = upsertCompletedSession([makeLog('2026-12-30', 'evening')], makeupFirst);
  assert.equal(afterMakeup.length, 1);
  assert.equal(afterMakeup[0].isMakeup, true);
  assert.equal(afterMakeup[0].forDate, '2026-12-30');

  // Same day, different session types do not collide.
  const both = upsertCompletedSession(
    [makeLog('2026-12-31', 'morning')],
    makeLog('2026-12-31', 'evening')
  );
  assert.equal(both.length, 2);
});

test('makeup credits the missed date, updates calendar and streak', () => {
  const start = '2026-12-30';
  const today = '2026-12-31';
  const makeupLog = makeLog('2026-12-31', 'evening', {
    forDate: '2026-12-30',
    isMakeup: true,
  });
  const checklist = buildThirtyDayChecklist(start, today, [makeupLog], 30, 'split');
  const dec30 = checklist.find((d) => d.dateKey === '2026-12-30');
  assert.ok(dec30);
  assert.equal(dec30.evening.status, 'completed_makeup');
  assert.equal(dec30.morning.status, 'missed_makeup');

  const pending = getMissedSessionsNeedingMakeup(start, today, [makeupLog], 'split');
  assert.equal(
    pending.some((p) => p.dateKey === '2026-12-30' && p.sessionType === 'evening'),
    false
  );

  // Effective dates 30 & 31 => streak of 2 even though both logs have date 31.
  const logs = [makeupLog, makeLog('2026-12-31', 'morning')];
  assert.equal(calculateStreak(logs, today), 2);

  // On the following day, makeup is still credited to the original date.
  const nextDayChecklist = buildThirtyDayChecklist(start, '2027-01-01', logs, 30, 'split');
  assert.equal(
    nextDayChecklist.find((d) => d.dateKey === '2026-12-30')?.evening.status,
    'completed_makeup'
  );
});

test('today makeup banner prioritises pending makeup then soft reset after 3 missed days', () => {
  const start = '2026-12-29';
  const today = '2026-12-31';
  const banner = getTodayMakeupBanner(start, today, [], 'split');
  assert.ok(banner);
  assert.equal(banner.kind, 'makeup');
  if (banner.kind === 'makeup') {
    assert.ok(banner.pendingCount >= 4);
  }

  const resetBanner = getTodayMakeupBanner('2026-12-25', '2026-12-31', [], 'split');
  assert.ok(resetBanner);
  assert.equal(resetBanner.kind, 'soft_reset');

  const cleanBanner = getTodayMakeupBanner(today, today, [], 'split');
  assert.equal(cleanBanner, null);
});

test('storage normalize migrates legacy v1 state and sanitizes invalid entries', () => {
  const legacy = {
    habitsByDate: {
      '2026-12-31': ['water_morning', 'fasted_morning'],
      'bad-date': ['water_morning'],
    },
    completedSessions: [
      {
        id: 'old-1',
        date: '2026-12-31',
        dayId: 4,
        sessionType: 'morning',
        completedAt: '2026-12-31T01:00:00.000Z',
        totalSeconds: 900,
        overloadBonus: 0,
      },
      { id: 'bad', date: 'nope', dayId: 4, sessionType: 'morning' },
    ],
    customYoutubeUrls: { 'rkc-plank': 'https://youtu.be/dQw4w9WgXcQ' },
    facialTightSide: 'right',
    overloadBonusSeconds: 99,
    bodyMetrics: [
      { id: 'm1', date: '2026-12-31', waistCm: 82.4, weightKg: 70.1 },
      { id: 'm2', date: '2026-12-31', waistCm: 999, weightKg: 70 },
    ],
    voiceEnabled: false,
    rkcMaxHoldBestSeconds: 120,
  };

  const normalized = normalizeShadowPtState(legacy, '2026-12-31');
  assert.equal(normalized.programStartDate, '2026-12-31');
  assert.deepEqual(normalized.habitsByDate, { '2026-12-31': ['water_morning', 'fasted_morning'] });
  assert.equal(normalized.completedSessions.length, 1);
  assert.equal(normalized.overloadBonusSeconds, 30);
  assert.equal(normalized.bodyMetrics.length, 1);
  assert.equal(normalized.voiceEnabled, false);
  assert.equal(normalized.soundEnabled, true);
  assert.equal(normalized.facialTightSide, 'right');
  assert.equal(normalized.customYoutubeUrls['rkc-plank'], 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(normalized.rkcMaxHoldBestSeconds, 120);

  // Garbage input falls back safely to defaults.
  const fallback = normalizeShadowPtState('garbage', '2026-12-31');
  assert.equal(fallback.completedSessions.length, 0);
  assert.equal(fallback.programStartDate, '2026-12-31');
});

test('backup export/import round-trips state and rejects invalid files', () => {
  const state = getDefaultShadowPtState('2026-12-31');
  state.overloadBonusSeconds = 5;
  state.facialTightSide = 'left';
  state.habitsByDate['2026-12-31'] = ['water_morning'];
  state.bodyMetrics = [{ id: 'm1', date: '2026-12-31', waistCm: 82, weightKg: 70 }];
  state.completedSessions = [
    makeLog('2026-12-31', 'morning'),
    makeLog('2026-12-31', 'evening', { forDate: '2026-12-30', isMakeup: true }),
  ];

  const json = exportShadowPtStateJson(state);
  assert.match(json, /"app": "shadow-pt/);
  const imported = importShadowPtStateJson(json);
  assert.equal(imported.programStartDate, '2026-12-31');
  assert.equal(imported.overloadBonusSeconds, 5);
  assert.equal(imported.facialTightSide, 'left');
  assert.equal(imported.habitsByDate['2026-12-31']?.[0], 'water_morning');
  assert.equal(imported.bodyMetrics[0].waistCm, 82);
  assert.equal(imported.completedSessions.length, 2);
  assert.equal(imported.completedSessions[1].forDate, '2026-12-30');

  assert.throws(() => importShadowPtStateJson('not json'), /JSON/);
  assert.throws(() => importShadowPtStateJson('{"foo":1}'), /SHADOW PT/);
});

test('knowledge hub data is complete: categories, articles, tips, 7-day Vietnamese meal plan', () => {
  const ids = new Set<string>();
  for (const article of KNOWLEDGE_ARTICLES) {
    assert.ok(!ids.has(article.id), `duplicate article ${article.id}`);
    ids.add(article.id);
    assert.ok(article.title.length > 5);
    assert.ok(article.summary.length > 10);
    assert.ok(article.quickRules.length >= 2);
    assert.ok(article.sections.length >= 2);
    for (const section of article.sections) {
      assert.ok(section.heading.length > 3);
      assert.ok((section.body ?? '').length > 0 || (section.bullets?.length ?? 0) > 0);
    }
  }
  for (const category of KNOWLEDGE_CATEGORIES) {
    assert.ok(
      KNOWLEDGE_ARTICLES.some((a) => a.category === category),
      `no article for category ${category}`
    );
  }
  assert.ok(DAILY_TIPS.length >= 10);
  assert.equal(MEAL_PLAN_7_DAYS.length, 7);
  for (const day of MEAL_PLAN_7_DAYS) {
    assert.ok(day.breakfast.length > 5);
    assert.ok(day.lunch.length > 5);
    assert.ok(day.dinner.length > 5);
    assert.ok(day.snack.length > 3);
  }
  // Core-control & makeup policy knowledge exist.
  assert.ok(KNOWLEDGE_ARTICLES.some((a) => a.category === 'Core kiểm soát'));
  assert.ok(KNOWLEDGE_ARTICLES.some((a) => a.category === 'Quy tắc lịch & tập bù'));
  assert.ok(KNOWLEDGE_ARTICLES.some((a) => a.category === 'Dinh dưỡng'));
  assert.ok(KNOWLEDGE_ARTICLES.some((a) => a.category === 'Vận động hằng ngày'));
});

test('habits cover nutrition, movement, recovery and face/posture', () => {
  assert.ok(DAILY_HABITS.length >= 13);
  const categories = new Set(DAILY_HABITS.map((h) => h.category));
  assert.ok(categories.has('Dinh dưỡng'));
  assert.ok(categories.has('Vận động'));
  assert.ok(categories.has('Phục hồi'));
  assert.ok(categories.has('Mặt & Tư thế'));
  assert.ok(DAILY_HABITS.some((h) => h.id === 'daily_brisk_walk'));
  assert.ok(DAILY_HABITS.some((h) => h.id === 'protein_target'));
  assert.ok(DAILY_HABITS.some((h) => h.id === 'tongue_palate_breath'));
  assert.ok(DAILY_HABITS.some((h) => h.id === 'posture_break'));

  // Chewing/sleep cues adapt to the personalization side while keeping stable IDs.
  const leftHabits = getDailyHabits('left');
  const rightHabits = getDailyHabits('right');
  const unknownHabits = getDailyHabits('unknown');
  assert.deepEqual(
    leftHabits.map((h) => h.id),
    DAILY_HABITS.map((h) => h.id)
  );
  assert.deepEqual(
    rightHabits.map((h) => h.id),
    DAILY_HABITS.map((h) => h.id)
  );
  const chewLeft = leftHabits.find((h) => h.id === 'chew_both_sides')!;
  const chewRight = rightHabits.find((h) => h.id === 'chew_both_sides')!;
  const chewUnknown = unknownHabits.find((h) => h.id === 'chew_both_sides')!;
  assert.match(chewLeft.title, /bên phải/i);
  assert.match(chewLeft.detail, /nhai bên trái/i);
  assert.match(chewLeft.detail, /60\/40/);
  assert.match(chewRight.title, /bên trái/i);
  assert.match(chewRight.detail, /nhai bên phải/i);
  assert.doesNotMatch(chewUnknown.title, /bên (phải|trái)/i);
  assert.doesNotMatch(chewUnknown.detail, /bên (phải|trái)/i);
  assert.match(leftHabits.find((h) => h.id === 'sleep_back')!.detail, /bên trái/);

  // Single (default evening) schedule keeps stable IDs but adapts morning-specific habits.
  const singleHabits = getDailyHabits('left', 'single');
  const splitHabits = getDailyHabits('left', 'split');
  assert.deepEqual(singleHabits.map((h) => h.id), splitHabits.map((h) => h.id));
  assert.match(splitHabits.find((h) => h.id === 'water_morning')!.title, /tập sáng/);
  assert.match(splitHabits.find((h) => h.id === 'fasted_morning')!.title, /buổi sáng/);
  const singleWater = singleHabits.find((h) => h.id === 'water_morning')!;
  const singleFasted = singleHabits.find((h) => h.id === 'fasted_morning')!;
  assert.doesNotMatch(singleWater.title, /sáng/i);
  assert.match(singleWater.title, /tập tối/i);
  assert.doesNotMatch(singleFasted.title, /buổi sáng/);
  assert.match(singleFasted.title, /tối/i);
});

test('hybrid dynamic block: new exercises are scheduled, prescribed and unaffected by hold overload', () => {
  const ids = new Set(allExercises.map((e) => e.id));
  for (const id of [
    'tempo-pushup',
    'towel-sliding-row',
    'self-resisted-lateral-raise',
    'side-plank-hold',
    'dead-bug-control',
    'split-squat',
    'single-leg-glute-bridge',
  ]) {
    assert.ok(ids.has(id), `missing new exercise ${id}`);
  }

  const dynamicIds = new Set(
    allExercises.filter((e) => e.method === 'dynamic').map((e) => e.id)
  );
  assert.ok(dynamicIds.has('tempo-pushup'));
  assert.ok(dynamicIds.has('towel-sliding-row'));
  assert.ok(dynamicIds.has('dead-bug-control'));
  assert.ok(dynamicIds.has('split-squat'));
  assert.ok(dynamicIds.has('single-leg-glute-bridge'));

  for (const ex of allExercises) {
    if (ex.method !== 'dynamic') continue;
    assert.ok((ex.prescription ?? '').length > 10, `${ex.id} needs prescription`);
    assert.equal(getEffectiveHoldSeconds(ex, 15), ex.holdSeconds);
    assert.match(formatExerciseDose(ex), /Nghỉ/);
  }

  // RKC morning frequency lowered to at most 5 days/week for lower-back recovery.
  const morningRkcDays = WEEKLY_SCHEDULE.filter((d) =>
    d.morning.exercises.some((e) => e.id === 'rkc-plank')
  ).length;
  assert.ok(morningRkcDays <= 5 && morningRkcDays >= 4, `rkc mornings ${morningRkcDays}`);

  // Mon/Thu evening now includes dynamic push + towel row; Tue/Fri has lateral raise + single-leg bridge; Wed/Sat has split squat.
  for (const dayIdx of [0, 3]) {
    const ev = WEEKLY_SCHEDULE[dayIdx].evening.exercises.map((e) => e.id);
    assert.ok(ev.includes('tempo-pushup'));
    assert.ok(ev.includes('towel-sliding-row'));
  }
  for (const dayIdx of [1, 4]) {
    const ev = WEEKLY_SCHEDULE[dayIdx].evening.exercises.map((e) => e.id);
    assert.ok(ev.includes('self-resisted-lateral-raise'));
    assert.ok(ev.includes('single-leg-glute-bridge'));
    assert.ok(ev.includes('side-plank-hold'));
  }
  for (const dayIdx of [2, 5]) {
    const ev = WEEKLY_SCHEDULE[dayIdx].evening.exercises.map((e) => e.id);
    assert.ok(ev.includes('split-squat'));
  }
});

test('personal profile helpers compute BMI and protein target for 169cm / 63kg', () => {
  assert.equal(calculateBmi(169, 63), 22.1);
  const protein = getProteinTargetGrams(63);
  assert.equal(protein.min, 101);
  assert.equal(protein.max, 139);
  assert.equal(calculateBmi(0, 63), 0);

  const defaults = getDefaultShadowPtState('2027-01-01');
  assert.equal(defaults.heightCm, 169);
  assert.equal(defaults.startWeightKg, 63);
  assert.equal(defaults.programStartDate, '2027-01-01');

  const custom = normalizeShadowPtState(
    { heightCm: 175, startWeightKg: 70.5, programStartDate: '2027-01-01' },
    '2026-12-31'
  );
  assert.equal(custom.heightCm, 175);
  assert.equal(custom.startWeightKg, 70.5);
  assert.equal(custom.programStartDate, '2027-01-01');

  const fallback = normalizeShadowPtState({ heightCm: 50, startWeightKg: 999 }, '2026-12-31');
  assert.equal(fallback.heightCm, 169);
  assert.equal(fallback.startWeightKg, 63);
});

test('12-month roadmap article exists with 4 phases and a 2027 start date', () => {
  const article = KNOWLEDGE_ARTICLES.find((a) => a.id === 'year-roadmap-2027');
  assert.ok(article);
  assert.equal(article.category, 'Lộ trình 12 tháng');
  assert.ok(KNOWLEDGE_CATEGORIES.includes('Lộ trình 12 tháng'));
  const text = JSON.stringify(article);
  assert.match(text, /1\/1\/2027/);
  assert.match(text, /Tháng 1–2/);
  assert.match(text, /Tháng 3–5/);
  assert.match(text, /Tháng 6–9/);
  assert.match(text, /Tháng 10–12/);
  assert.match(text, /169cm/);
  assert.match(text, /63kg/);
  assert.match(text, /Mặt – Cổ – Dáng/);
  assert.match(text, /22–24 phút/);
});

test('daily face & posture block is scheduled every day with mobility work in the evening', () => {
  const dailyCoreFaceIds = [
    'temporalis-balance',
    'chin-tuck-wall',
    'wall-angel',
    'eye-relax-reset',
    'nasal-lip-posture',
  ];
  for (const day of WEEKLY_SCHEDULE) {
    const morningIds = day.morning.exercises.map((e) => e.id);
    for (const id of dailyCoreFaceIds) {
      assert.ok(morningIds.includes(id), `${day.dayName} morning missing ${id}`);
    }
    const hasMorningCombo = morningIds.includes('facial-morning-combo');
    const hasDeepCombo = morningIds.includes('facial-deep-combo');
    if (day.dayId === 7) {
      assert.ok(hasDeepCombo && !hasMorningCombo, 'Sunday uses the deep face combo');
    } else {
      assert.ok(hasMorningCombo, `${day.dayName} morning missing facial-morning-combo`);
    }
  }

  // Tue/Fri evenings include hip flexor stretch; Wed/Sat evenings include doorway chest stretch.
  for (const dayIdx of [1, 4]) {
    const ev = WEEKLY_SCHEDULE[dayIdx].evening.exercises.map((e) => e.id);
    assert.ok(ev.includes('hip-flexor-stretch'));
    assert.ok(!ev.includes('doorway-chest-stretch'));
  }
  for (const dayIdx of [2, 5]) {
    const ev = WEEKLY_SCHEDULE[dayIdx].evening.exercises.map((e) => e.id);
    assert.ok(ev.includes('doorway-chest-stretch'));
    assert.ok(!ev.includes('hip-flexor-stretch'));
  }

  for (const [id, method] of [
    ['wall-angel', 'dynamic'],
    ['chin-tuck-wall', 'facial'],
    ['temporalis-balance', 'facial'],
    ['eye-relax-reset', 'facial'],
    ['nasal-lip-posture', 'facial'],
    ['doorway-chest-stretch', 'mobility'],
    ['hip-flexor-stretch', 'mobility'],
  ] as const) {
    const ex = allExercises.find((e) => e.id === id);
    assert.ok(ex, `missing exercise ${id}`);
    assert.equal(ex.method, method);
    assert.equal(getEffectiveHoldSeconds(ex, 15), ex.holdSeconds, `${id} must ignore overload`);
  }
  const wallAngel = allExercises.find((e) => e.id === 'wall-angel');
  assert.ok(wallAngel?.prescription && wallAngel.prescription.length > 10);
  assert.match(wallAngel.prescription, /5–6 nhịp/);
  assert.equal(formatExerciseDose(wallAngel!).includes('Nghỉ'), true);

  // Per-side labels use the right unit (hands vs legs vs body sides).
  const byId = new Map(allExercises.map((e) => [e.id, e]));
  assert.equal(formatSideLabel(byId.get('doorway-chest-stretch')!, 'Trái'), 'Bên Trái');
  assert.equal(formatSideLabel(byId.get('side-plank-hold')!, 'Phải'), 'Bên Phải');
  assert.equal(formatSideLabel(byId.get('split-squat')!, 'Trái'), 'Chân Trái');
  assert.equal(formatSideLabel(byId.get('single-leg-glute-bridge')!, 'Phải'), 'Chân Phải');
  assert.equal(formatSideLabel(byId.get('self-resisted-bicep-curl')!, 'Trái'), 'Tay Trái');
  assert.match(formatExerciseDose(byId.get('doorway-chest-stretch')!), /mỗi bên/);
  assert.match(formatExerciseDose(byId.get('split-squat')!), /mỗi chân/);
  assert.match(formatExerciseDose(byId.get('self-resisted-bicep-curl')!), /mỗi tay/);
});

test('facial personalization defaults to left-chewer, preserves explicit unknown, and personalizes temporalis', () => {
  const defaults = getDefaultShadowPtState('2027-01-01');
  assert.equal(defaults.facialTightSide, 'left');

  const explicitUnknown = normalizeShadowPtState(
    { facialTightSide: 'unknown' },
    '2026-12-31'
  );
  assert.equal(explicitUnknown.facialTightSide, 'unknown');

  // Legacy v1 state without newer fields still loads safely.
  const legacy = normalizeShadowPtState(
    {
      completedSessions: [makeLog('2027-01-01', 'morning')],
      habitsByDate: { '2027-01-01': ['water_morning'] },
    },
    '2026-12-31'
  );
  assert.equal(legacy.facialTightSide, 'left');
  assert.equal(legacy.completedSessions.length, 1);
  assert.equal(legacy.heightCm, 169);
  assert.equal(legacy.startWeightKg, 63);

  const morningCombo = WEEKLY_SCHEDULE[0].morning.exercises.find(
    (e) => e.id === 'facial-morning-combo'
  );
  assert.ok(morningCombo);
  const morningLeft = getPersonalizedExercise(morningCombo, 'left', 0);
  const morningLeftSteps = morningLeft.steps.join(' ');
  assert.match(morningLeftSteps, /bên TRÁI 35s/);
  assert.match(morningLeftSteps, /bên PHẢI 15s/);
  assert.match(morningLeftSteps, /ưu tiên bên PHẢI/);
  assert.match(morningLeft.hackCue, /bên TRÁI 60s/);

  const temporalis = allExercises.find((e) => e.id === 'temporalis-balance');
  assert.ok(temporalis);
  const tempLeftSteps = getPersonalizedExercise(temporalis, 'left', 0).steps.join(' ');
  assert.match(tempLeftSteps, /thái dương bên TRÁI 25s/);
  assert.match(tempLeftSteps, /bên PHẢI 5s/);
  const tempRightSteps = getPersonalizedExercise(temporalis, 'right', 0).steps.join(' ');
  assert.match(tempRightSteps, /thái dương bên PHẢI 25s/);
  assert.match(tempRightSteps, /bên TRÁI 5s/);
});

test('portable backup code round-trips state, accepts raw JSON, and rejects invalid input', async () => {
  const state = getDefaultShadowPtState('2027-01-01');
  state.facialTightSide = 'left';
  state.overloadBonusSeconds = 5;
  state.completedSessions = [
    makeLog('2027-01-01', 'morning', { totalSeconds: 1234 }),
    makeLog('2027-01-02', 'evening', { forDate: '2027-01-01', isMakeup: true }),
  ];
  state.habitsByDate['2027-01-01'] = ['water_morning', 'chew_both_sides'];
  state.bodyMetrics = [
    { id: 'm1', date: '2027-01-01', waistCm: 81.5, weightKg: 62.8, note: 'ăn đủ đạm' },
  ];
  state.customYoutubeUrls['stomach-vacuum'] = 'https://youtu.be/abcDEF12345';

  const code = await encodeBackupCode(state);
  assert.match(code, /^SPT1Z\.[A-Za-z0-9_-]+$/);

  // Codes copied from chat/notes may contain line breaks — they are ignored.
  const wrapped = code.slice(0, 30) + '\n  ' + code.slice(30);
  const decoded = await decodeBackupCode(wrapped);
  assert.equal(decoded.programStartDate, '2027-01-01');
  assert.equal(decoded.facialTightSide, 'left');
  assert.equal(decoded.overloadBonusSeconds, 5);
  assert.equal(decoded.completedSessions.length, 2);
  assert.equal(decoded.completedSessions[1].forDate, '2027-01-01');
  assert.equal(decoded.habitsByDate['2027-01-01']?.[1], 'chew_both_sides');
  assert.equal(decoded.bodyMetrics[0].note, 'ăn đủ đạm');
  assert.equal(decoded.customYoutubeUrls['stomach-vacuum'], 'https://youtu.be/abcDEF12345');

  // Raw JSON backup text pasted into the same box also works.
  const fromJson = await decodeBackupCode(exportShadowPtStateJson(state));
  assert.equal(fromJson.completedSessions.length, 2);

  // Uncompressed SPT1. fallback (for browsers without CompressionStream) also decodes.
  const plainCode =
    'SPT1.' + Buffer.from(exportShadowPtStateJson(state), 'utf8').toString('base64url');
  const fromPlain = await decodeBackupCode(plainCode);
  assert.equal(fromPlain.completedSessions.length, 2);
  assert.equal(fromPlain.bodyMetrics[0].note, 'ăn đủ đạm');

  await assert.rejects(() => decodeBackupCode(''), /Chưa dán/);
  await assert.rejects(() => decodeBackupCode('not-a-code'), /SPT1Z/);
  await assert.rejects(() => decodeBackupCode('SPT1Z.%%%'), /không hợp lệ/);
  await assert.rejects(() => decodeBackupCode(code.slice(0, code.length - 6)), /lỗi|JSON|SHADOW/);
});

test('backup reminder triggers when never backed up or older than 7 days', () => {
  const now = Date.parse('2027-01-10T08:00:00.000Z');
  assert.equal(shouldRemindBackup(null, now), true);
  assert.equal(shouldRemindBackup('not-a-date', now), true);
  assert.equal(shouldRemindBackup('2027-01-03T08:00:00.000Z', now), false); // exactly 7 days
  assert.equal(shouldRemindBackup('2027-01-03T07:59:00.000Z', now), true); // just over 7 days
  assert.equal(shouldRemindBackup('2027-01-10T09:00:00.000Z', now), false); // future clock skew
});

test('face & posture knowledge covers left-chewer, temple limits, jawline and posture', () => {
  assert.ok(KNOWLEDGE_CATEGORIES.includes('Mặt & Tư thế'));
  assert.ok(!(KNOWLEDGE_CATEGORIES as string[]).includes('Lệch mặt'));
  const byId = new Map(KNOWLEDGE_ARTICLES.map((a) => [a.id, a]));
  const facial = byId.get('facial-asymmetry');
  const sculpt = byId.get('face-sculpt-jawline');
  const posture = byId.get('posture-forward-head');
  assert.ok(facial && sculpt && posture);
  for (const article of [facial!, sculpt!, posture!]) {
    assert.equal(article.category, 'Mặt & Tư thế');
    assert.ok(article.sections.length >= 4);
  }
  const facialText = JSON.stringify(facial);
  assert.match(facialText, /nhai bên trái/i);
  assert.match(facialText, /60\/40/);
  assert.match(facialText, /thái dương/i);
  const sculptText = JSON.stringify(sculpt);
  assert.match(sculptText, /xương/i);
  assert.match(sculptText, /mỡ toàn thân/i);
  assert.match(sculptText, /20-20-20/);
  const postureText = JSON.stringify(posture);
  assert.match(postureText, /Chin Tuck/);
  assert.match(postureText, /Wall Angel/);
  assert.match(postureText, /45–60 phút/);
});

test('single mode default merges morning + evening into one evening session without duplicates', () => {
  const defaults = getDefaultShadowPtState('2027-01-01');
  assert.equal(defaults.scheduleMode, 'single');
  assert.deepEqual(getScheduledSessionTypes(), ['evening']);
  assert.deepEqual(getScheduledSessionTypes('single'), ['evening']);
  assert.deepEqual(getScheduledSessionTypes('split'), ['morning', 'evening']);
  assert.equal(getTimeAwareContext(new Date(2027, 0, 1, 7, 0)).highlightedSession, 'evening');
  assert.equal(buildThirtyDayChecklist('2026-12-28', '2026-12-31', [], 30)[0].morning.status, 'not_scheduled');
  assert.equal(formatSessionLabel('evening', 'single'), 'Buổi tối tổng hợp');
  assert.equal(formatSessionLabel('evening', 'split'), 'Ca Tối');
  assert.equal(formatSessionLabel('morning', 'split'), 'Ca Sáng');

  for (const day of WEEKLY_SCHEDULE) {
    const merged = buildMergedSessionPlan(day);
    const expectedIds = new Set(
      [...day.morning.exercises, ...day.evening.exercises].map((e) => e.id)
    );
    const mergedIds = merged.exercises.map((e) => e.id);

    assert.equal(merged.type, 'evening');
    assert.equal(merged.timeWindow, '18:00 – 20:00');
    assert.match(merged.title, /Buổi Tối Tổng Hợp/);
    assert.equal(merged.exercises.length, expectedIds.size, `${day.dayName} dropped/duplicated exercises`);
    assert.equal(new Set(mergedIds).size, mergedIds.length, `${day.dayName} duplicate merged ids`);
    for (const id of expectedIds) {
      assert.ok(mergedIds.includes(id), `${day.dayName} merged missing ${id}`);
    }
    assert.equal(merged.optionalRest, day.evening.optionalRest === true);
    assert.ok(merged.warmup.length >= 2);
    assert.ok(merged.cooldown.length >= 1);

    // Duration label is derived from the same estimator and stays in the one-evening budget.
    const minutes = estimateSessionMinutes(merged, 0);
    assert.equal(merged.durationLabel, `${minutes} phút`);
    assert.equal(
      Number(merged.durationLabel.match(/(\d+)\s*phút/)?.[1]),
      minutes,
      `${day.dayName} merged label mismatch`
    );
    if (day.dayId === 7) {
      assert.ok(minutes >= 30 && minutes <= 45, `Sunday merged ${minutes}m`);
    } else {
      assert.ok(minutes >= 50 && minutes <= 57, `${day.dayName} merged ${minutes}m`);
    }

    // Per-side sets expand to unique engine segment IDs.
    const segments = buildWorkoutSegments(merged.exercises, 'left', 0);
    assert.equal(new Set(segments.map((s) => s.id)).size, segments.length);

    // getSessionPlan exposes the same derived merged plan in single mode.
    const viaHelper = getSessionPlan(day.dayId, 'evening', 'single');
    assert.deepEqual(viaHelper.exercises.map((e) => e.id), mergedIds);
    assert.equal(
      getSessionPlan(day.dayId, 'morning', 'split').title,
      day.morning.title
    );
  }

  // Sunday has the same vacuum in both halves: keep the higher-dose version once.
  const sunday = buildMergedSessionPlan(WEEKLY_SCHEDULE[6]);
  const sundayVacuums = sunday.exercises.filter((e) => e.id === 'stomach-vacuum');
  assert.equal(sundayVacuums.length, 1);
  assert.equal(sundayVacuums[0].sets, 4);
  assert.match(sundayVacuums[0].nameVi, /Chuyên sâu/);

  // Ordering: evening main work first, then morning core + face block, evening wind-down last.
  const monday = buildMergedSessionPlan(WEEKLY_SCHEDULE[0]);
  assert.equal(monday.exercises[0].id, 'tempo-pushup');
  assert.equal(monday.exercises[monday.exercises.length - 1].id, 'nasal-lip-posture');
  const wednesdayIds = buildMergedSessionPlan(WEEKLY_SCHEDULE[2]).exercises.map((e) => e.id);
  assert.ok(
    wednesdayIds.indexOf('facial-morning-combo') <
      wednesdayIds.indexOf('facial-evening-tmj')
  );
  assert.ok(
    wednesdayIds.indexOf('facial-evening-tmj') <
      wednesdayIds.indexOf('doorway-chest-stretch')
  );
  assert.equal(wednesdayIds[wednesdayIds.length - 1], 'doorway-chest-stretch');
  const sundayIds = sunday.exercises.map((e) => e.id);
  assert.equal(sundayIds[sundayIds.length - 1], 'facial-evening-tmj');
  assert.ok(sundayIds.indexOf('full-body-decompression-stretch') > sundayIds.indexOf('nasal-lip-posture'));
});

test('schedule mode defaults to single, migrates safely and round-trips through backup code', async () => {
  const legacy = normalizeShadowPtState(
    { completedSessions: [makeLog('2027-01-01', 'evening')] },
    '2026-12-31'
  );
  assert.equal(legacy.scheduleMode, 'single');
  assert.equal(legacy.completedSessions.length, 1);

  assert.equal(
    normalizeShadowPtState({ scheduleMode: 'split' }, '2026-12-31').scheduleMode,
    'split'
  );
  assert.equal(
    normalizeShadowPtState({ scheduleMode: 'weird' }, '2026-12-31').scheduleMode,
    'single'
  );

  const state = getDefaultShadowPtState('2027-01-01');
  state.scheduleMode = 'split';
  state.completedSessions = [
    makeLog('2027-01-01', 'evening', { scheduleMode: 'single' }),
    makeLog('2027-01-02', 'morning', { scheduleMode: 'split' }),
  ];
  const decodedJson = importShadowPtStateJson(exportShadowPtStateJson(state));
  assert.equal(decodedJson.scheduleMode, 'split');
  assert.equal(decodedJson.completedSessions[0].scheduleMode, 'single');
  assert.equal(decodedJson.completedSessions[1].scheduleMode, 'split');

  const decodedCode = await decodeBackupCode(await encodeBackupCode(state));
  assert.equal(decodedCode.scheduleMode, 'split');
  assert.equal(decodedCode.completedSessions[0].scheduleMode, 'single');
});

test('single mode time context always highlights the evening merged session', () => {
  const morning = getTimeAwareContext(new Date(2027, 0, 1, 7, 0, 0), 'single');
  assert.equal(morning.highlightedSession, 'evening');
  assert.equal(morning.isInsideIdealWindow, false);
  assert.equal(morning.secondsToTarget, 11 * 3600);
  assert.equal(morning.targetWindowLabel, '18:00 – 20:00');
  assert.match(morning.headline, /tổng hợp/i);
  assert.doesNotMatch(morning.headline, /Ca Sáng/);

  const evening = getTimeAwareContext(new Date(2027, 0, 1, 19, 0, 0), 'single');
  assert.equal(evening.highlightedSession, 'evening');
  assert.equal(evening.isInsideIdealWindow, true);
  assert.equal(evening.secondsToTarget, 3600);
  assert.match(evening.headline, /Giờ vàng buổi tối/);

  const late = getTimeAwareContext(new Date(2027, 0, 1, 22, 0, 0), 'single');
  assert.equal(late.highlightedSession, 'evening');
  assert.equal(late.isInsideIdealWindow, false);
  assert.equal(late.secondsToTarget, 20 * 3600);
  assert.match(late.headline, /tổng hợp/i);
});

test('single mode checklist, stats, makeup and mode switching stay consistent', () => {
  const start = '2026-12-28'; // Monday
  const today = '2026-12-31'; // Thursday
  const logs = [makeLog('2026-12-28', 'evening', { scheduleMode: 'single' })];
  const checklist = buildThirtyDayChecklist(start, today, logs, 30, 'single');

  for (const day of checklist) {
    assert.equal(day.morning.status, 'not_scheduled');
    assert.equal(day.morning.isScheduled, false);
    assert.equal(day.evening.isScheduled, true);
  }
  const mon = checklist.find((d) => d.dateKey === '2026-12-28')!;
  const tue = checklist.find((d) => d.dateKey === '2026-12-29')!;
  const wed = checklist.find((d) => d.dateKey === '2026-12-30')!;
  const thu = checklist.find((d) => d.dateKey === '2026-12-31')!;
  assert.equal(mon.evening.status, 'completed');
  assert.equal(tue.evening.status, 'missed_makeup');
  assert.equal(wed.evening.status, 'missed_makeup');
  assert.equal(thu.evening.status, 'pending');

  // Only one makeup item per missed day (no phantom morning misses).
  const pending = getMissedSessionsNeedingMakeup(start, today, logs, 'single');
  assert.equal(pending.length, 2);
  for (const item of pending) {
    assert.equal(item.sessionType, 'evening');
    assert.match(item.sessionTitle, /Buổi Tối Tổng Hợp/);
    assert.match(item.ruleTitle, /Buổi tối tổng hợp/);
    assert.match(item.ruleText, /48 giờ/);
  }
  const rule = getMakeupRuleText('evening', '2026-12-30', 1, 'single');
  assert.match(rule.ruleTitle, /Buổi tối tổng hợp/);
  const banner = getTodayMakeupBanner(start, today, logs, 'single');
  assert.ok(banner && banner.kind === 'makeup');
  if (banner && banner.kind === 'makeup') {
    assert.equal(banner.pendingCount, 2);
    assert.equal(banner.item.sessionType, 'evening');
  }

  // Sunday merged session in single mode is optional rest and excluded from required count.
  const pastSunday = buildThirtyDayChecklist('2026-12-28', '2027-01-06', [], 30, 'single');
  const sunday = pastSunday.find((d) => d.dateKey === '2027-01-03');
  assert.ok(sunday);
  assert.equal(sunday.dayId, 7);
  assert.equal(sunday.morning.status, 'not_scheduled');
  assert.equal(sunday.evening.status, 'optional_rest');
  assert.equal(sunday.evening.isRestOptional, true);
  const sundayStats = getProgramStats(pastSunday);
  assert.equal(sundayStats.restOptional, 1);
  assert.equal(sundayStats.totalRequiredSoFar, 9); // Dec 28 – Jan 6: 10 days minus optional Sunday

  // Completing every required single session yields 100%.
  const singleLogs: CompletedSessionLog[] = [
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-04',
  ].map((date) => makeLog(date, 'evening', { scheduleMode: 'single' }));
  const fullChecklist = buildThirtyDayChecklist('2026-12-28', '2027-01-04', singleLogs, 30, 'single');
  const fullStats = getProgramStats(fullChecklist);
  assert.equal(fullStats.totalRequiredSoFar, 7);
  assert.equal(fullStats.completed, 7);
  assert.equal(fullStats.completionRate, 100);

  // Consecutive missed days ignore the optional Sunday and only need the evening slot.
  assert.equal(getConsecutiveMissedDays('2026-12-28', today, [], 90, 'single'), 3);
  assert.equal(getConsecutiveMissedDays('2027-01-03', '2027-01-04', [], 90, 'single'), 0);
  const resetBanner = getTodayMakeupBanner('2026-12-25', today, [], 'single');
  assert.ok(resetBanner && resetBanner.kind === 'soft_reset');

  // Optional-only Sunday is skipped (not treated as a break) when counting missed days.
  assert.equal(getConsecutiveMissedDays('2026-12-28', '2027-01-05', [], 90, 'single'), 7);
  const crossSundayBanner = getTodayMakeupBanner('2026-12-28', '2027-01-05', [], 'single');
  assert.ok(crossSundayBanner && crossSundayBanner.kind === 'soft_reset');
  if (crossSundayBanner && crossSundayBanner.kind === 'soft_reset') {
    assert.equal(crossSundayBanner.consecutiveMissedDays, 7);
  }
  const crossSundayStats = getProgramStats(
    buildThirtyDayChecklist('2026-12-28', '2027-01-05', [], 30, 'single')
  );
  assert.equal(crossSundayStats.consecutiveMissedDays, 7);

  // Log matching across modes: split morning-only does not satisfy single;
  // a combined single-mode log satisfies both slots when switching back to split.
  const splitMorningOnly = makeLog('2026-12-29', 'morning', { scheduleMode: 'split' });
  assert.equal(
    getChecklistSessionStatus('2026-12-29', today, 'evening', [splitMorningOnly], 'single')
      .status,
    'missed_makeup'
  );
  const legacyEvening = makeLog('2026-12-29', 'evening');
  assert.equal(
    getChecklistSessionStatus('2026-12-29', today, 'evening', [legacyEvening], 'single')
      .status,
    'completed'
  );
  const combined = makeLog('2026-12-30', 'evening', { scheduleMode: 'single' });
  const splitView = buildThirtyDayChecklist(start, today, [combined], 30, 'split');
  const dec30 = splitView.find((d) => d.dateKey === '2026-12-30')!;
  assert.equal(dec30.morning.status, 'completed');
  assert.equal(dec30.evening.status, 'completed');
  const splitMorning = makeLog('2026-12-30', 'morning', { scheduleMode: 'split' });
  const splitMorningView = buildThirtyDayChecklist(start, today, [splitMorning], 30, 'split');
  const dec30MorningOnly = splitMorningView.find((d) => d.dateKey === '2026-12-30')!;
  assert.equal(dec30MorningOnly.morning.status, 'completed');
  assert.equal(dec30MorningOnly.evening.status, 'missed_makeup');

  // Shared log matcher: combined log covers both slots; a split slate cannot erase it.
  assert.equal(logSatisfiesSession(combined, 'morning', 'split'), true);
  assert.equal(logSatisfiesSession(combined, 'evening', 'split'), true);
  assert.equal(logSatisfiesSession(combined, 'evening', 'single'), true);
  for (const incoming of [
    makeLog('2026-12-30', 'evening', { scheduleMode: 'split' }),
    makeLog('2026-12-30', 'morning', { scheduleMode: 'split' }),
  ]) {
    const afterReplay = upsertCompletedSession([combined], incoming);
    assert.equal(afterReplay.length, 1);
    assert.equal(afterReplay[0].scheduleMode, 'single');
    const replayView = buildThirtyDayChecklist(start, today, afterReplay, 30, 'split');
    const dec30Replay = replayView.find((d) => d.dateKey === '2026-12-30')!;
    assert.equal(dec30Replay.morning.status, 'completed');
    assert.equal(dec30Replay.evening.status, 'completed');
  }
  // A combined replay supersedes both split-slot logs for that day.
  const splitDayLogs = [
    makeLog('2026-12-30', 'morning', { scheduleMode: 'split' }),
    makeLog('2026-12-30', 'evening', { scheduleMode: 'split' }),
  ];
  const afterCombinedReplay = upsertCompletedSession(
    splitDayLogs,
    makeLog('2026-12-30', 'evening', { scheduleMode: 'single' })
  );
  assert.equal(afterCombinedReplay.length, 1);
  assert.equal(afterCombinedReplay[0].scheduleMode, 'single');
  const combinedReplayView = buildThirtyDayChecklist(start, today, afterCombinedReplay, 30, 'split');
  const dec30CombinedReplay = combinedReplayView.find((d) => d.dateKey === '2026-12-30')!;
  assert.equal(dec30CombinedReplay.morning.status, 'completed');
  assert.equal(dec30CombinedReplay.evening.status, 'completed');
});
