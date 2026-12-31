import test from 'node:test';
import assert from 'node:assert/strict';
import { WEEKLY_SCHEDULE, DAILY_HABITS } from './workoutData';
import {
  DAILY_TIPS,
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  MEAL_PLAN_7_DAYS,
} from './knowledgeData';
import {
  calculateBmi,
  calculateStreak,
  estimateSessionDurationSeconds,
  estimateSessionMinutes,
  formatExerciseDose,
  getEffectiveHoldSeconds,
  getPersonalizedExercise,
  getProteinTargetGrams,
  upsertCompletedSession,
} from './scheduleLogic';
import {
  addDaysToKey,
  buildThirtyDayChecklist,
  diffDaysKeys,
  getMissedSessionsNeedingMakeup,
  getProgramStats,
  getTodayMakeupBanner,
  isValidDateKey,
  resolveChecklistAnchor,
} from './progressCalendar';
import {
  exportShadowPtStateJson,
  getDefaultShadowPtState,
  importShadowPtStateJson,
  normalizeShadowPtState,
} from './storage';
import type { CompletedSessionLog, DayId, SessionType } from './types';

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
    assert.ok((ex.benefit ?? '').length > 10, `${ex.id} missing benefit`);
    assert.ok((ex.breathingCue ?? '').length > 5, `${ex.id} missing breathingCue`);
  }

  // Unique exercise IDs resolve to one canonical video id.
  const byId = new Map<string, string>();
  const idsByVideo = new Map<string, Set<string>>();
  for (const ex of allExercises) {
    const prev = byId.get(ex.id);
    if (prev) assert.equal(prev, ex.defaultVideoId, `conflicting video for ${ex.id}`);
    byId.set(ex.id, ex.defaultVideoId ?? '');
    const set = idsByVideo.get(ex.defaultVideoId ?? '') ?? new Set<string>();
    set.add(ex.id);
    idsByVideo.set(ex.defaultVideoId ?? '', set);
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
    assert.ok(morningMin >= 12 && morningMin <= 20, `${day.dayName} morning ${morningMin}m`);
    assert.ok(eveningMin >= 18 && eveningMin <= 35, `${day.dayName} evening ${eveningMin}m`);

    // Adding warm-up/cooldown must make the estimate longer than raw exercise time.
    const rawSeconds = estimateSessionDurationSeconds(day.morning.exercises, 0);
    assert.ok(estimateSessionMinutes(day.morning, 0) * 60 >= rawSeconds);
  }

  // Overload adds seconds to holding exercises only.
  const mon = WEEKLY_SCHEDULE[0].evening;
  const baseMin = estimateSessionMinutes(mon, 0);
  const boostedMin = estimateSessionMinutes(mon, 20);
  assert.ok(boostedMin > baseMin);
});

test('program checklist: 30 days from start date with correct today/past/future statuses', () => {
  const start = '2026-12-31';
  const checklist = buildThirtyDayChecklist(start, start, []);
  assert.equal(checklist.length, 30);
  assert.equal(checklist[0].dateKey, '2026-12-31');
  assert.equal(checklist[29].dateKey, '2027-01-29');
  assert.equal(checklist[0].isToday, true);
  assert.equal(checklist[0].morning.status, 'pending');
  assert.equal(checklist[1].isFuture, true);
  assert.equal(checklist[1].morning.status, 'pending');

  // Invalid start date falls back to today.
  const fallback = buildThirtyDayChecklist('not-a-date', start, []);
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
  const checklist = buildThirtyDayChecklist(start, today, logs);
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

  const pending = getMissedSessionsNeedingMakeup(start, today, logs);
  assert.equal(pending.length, 3);
  assert.ok(pending.every((item) => item.daysLate <= 2));
  assert.ok(pending[0].ruleText.length > 20);

  // Older than 48h expires and is no longer counted as pending makeup.
  const laterChecklist = buildThirtyDayChecklist(start, '2027-01-04', logs);
  assert.equal(laterChecklist[2].morning.status, 'missed_expired');
  assert.equal(laterChecklist[2].evening.status, 'missed_expired');

  // Sunday evening is optional rest, never a missed session.
  // 2027-01-03 is a Sunday.
  const sundayChecklist = buildThirtyDayChecklist('2026-12-28', '2027-01-06', []);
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
  const checklist = buildThirtyDayChecklist(start, today, []);
  assert.equal(checklist[0].dateKey, '2026-12-31');
  assert.equal(checklist[0].isToday, true);
  assert.equal(checklist.length, 30);

  // Yesterday's missed sessions belong to the previous cycle but are still makeup-eligible.
  const pending = getMissedSessionsNeedingMakeup(start, today, []);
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
  const banner = getTodayMakeupBanner('2026-12-01', '2026-12-31', []);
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
  const checklist = buildThirtyDayChecklist(start, today, logs);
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
  const checklist = buildThirtyDayChecklist(today, today, [advanceLog]);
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
  const checklist = buildThirtyDayChecklist(start, today, [makeupLog]);
  const dec30 = checklist.find((d) => d.dateKey === '2026-12-30');
  assert.ok(dec30);
  assert.equal(dec30.evening.status, 'completed_makeup');
  assert.equal(dec30.morning.status, 'missed_makeup');

  const pending = getMissedSessionsNeedingMakeup(start, today, [makeupLog]);
  assert.equal(
    pending.some((p) => p.dateKey === '2026-12-30' && p.sessionType === 'evening'),
    false
  );

  // Effective dates 30 & 31 => streak of 2 even though both logs have date 31.
  const logs = [makeupLog, makeLog('2026-12-31', 'morning')];
  assert.equal(calculateStreak(logs, today), 2);

  // On the following day, makeup is still credited to the original date.
  const nextDayChecklist = buildThirtyDayChecklist(start, '2027-01-01', logs);
  assert.equal(
    nextDayChecklist.find((d) => d.dateKey === '2026-12-30')?.evening.status,
    'completed_makeup'
  );
});

test('today makeup banner prioritises pending makeup then soft reset after 3 missed days', () => {
  const start = '2026-12-29';
  const today = '2026-12-31';
  const banner = getTodayMakeupBanner(start, today, []);
  assert.ok(banner);
  assert.equal(banner.kind, 'makeup');
  if (banner.kind === 'makeup') {
    assert.ok(banner.pendingCount >= 4);
  }

  const resetBanner = getTodayMakeupBanner('2026-12-25', '2026-12-31', []);
  assert.ok(resetBanner);
  assert.equal(resetBanner.kind, 'soft_reset');

  const cleanBanner = getTodayMakeupBanner(today, today, []);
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

test('habits cover nutrition, movement and recovery', () => {
  assert.ok(DAILY_HABITS.length >= 10);
  const categories = new Set(DAILY_HABITS.map((h) => h.category));
  assert.ok(categories.has('Dinh dưỡng'));
  assert.ok(categories.has('Vận động'));
  assert.ok(categories.has('Phục hồi'));
  assert.ok(DAILY_HABITS.some((h) => h.id === 'daily_brisk_walk'));
  assert.ok(DAILY_HABITS.some((h) => h.id === 'protein_target'));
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
});
