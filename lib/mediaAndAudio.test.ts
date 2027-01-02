import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { auditAllPoseMotions } from './poseAudit';
import { buildRightHandedBasis } from './pose3d';
import { POSE_MEDIA } from './poseMedia';
import { COACH_ALL_CLIP_PATHS, COACH_AUDIO_EXERCISES, hasExerciseAudio } from './coachAudioManifest';
import { getCoachAudioPath, getPoseImagePath, withBasePath } from './assetPath';
import { dispatchWorkoutCues, selectVietnameseFemaleVoice } from './audioEngine';
import {
  COACH_SYSTEM_SCRIPTS,
  COMPLETE_SPEECH,
  EXERCISE_COACHING,
  RESUME_SPEECH,
  sanitizeForVietnameseTts,
} from './exerciseCoaching';
import { WEEKLY_SCHEDULE } from './workoutData';
import type { PoseKey } from './types';

const REPO_ROOT = process.cwd();

test('all 40 3D pose motions pass biomechanical audit with zero issues', () => {
  const issues = auditAllPoseMotions();
  assert.deepEqual(issues, [], `Unexpected pose audit issues:\n${issues.map((i) => `${i.poseKey} f${i.frameIndex} ${i.code}: ${i.message}`).join('\n')}`);
});

test('all 40 pose media entries exist as valid non-empty WebP files on disk', () => {
  const keys = Object.keys(POSE_MEDIA) as PoseKey[];
  assert.equal(keys.length, 40, 'Expected exactly 40 unique pose keys');

  for (const key of keys) {
    const filePath = path.join(REPO_ROOT, 'public', 'poses', `${key}.webp`);
    assert.ok(fs.existsSync(filePath), `Missing pose image: ${filePath}`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 4096, `Pose image too small (${buf.length}B): ${key}`);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${key}.webp missing RIFF header`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${key}.webp missing WEBP header`);
  }
});

test('all 41 scheduled exercises and system clips exist as non-empty MP3 files on disk', () => {
  const uniqueIds = [
    ...new Set(
      WEEKLY_SCHEDULE.flatMap((d) => [
        ...d.morning.exercises.map((e) => e.id),
        ...d.evening.exercises.map((e) => e.id),
      ])
    ),
  ];

  for (const id of uniqueIds) {
    assert.ok(hasExerciseAudio(id), `Missing exercise audio manifest entry for ${id}`);
  }
  assert.ok(COACH_AUDIO_EXERCISES.length >= 41);
  assert.ok(COACH_ALL_CLIP_PATHS.length >= 250);

  for (const rel of COACH_ALL_CLIP_PATHS) {
    const full = path.join(REPO_ROOT, 'public', 'audio', 'coach', rel);
    assert.ok(fs.existsSync(full), `Missing coach audio clip: ${rel}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 512, `Coach audio clip too small (${stat.size}B): ${rel}`);
  }
});

test('withBasePath and static asset helpers work for local root and GitHub Pages /shadow-pt', () => {
  assert.equal(withBasePath('/poses/rkc-plank.webp', ''), '/poses/rkc-plank.webp');
  assert.equal(withBasePath('poses/rkc-plank.webp', ''), '/poses/rkc-plank.webp');
  assert.equal(withBasePath('/poses/rkc-plank.webp', '/shadow-pt'), '/shadow-pt/poses/rkc-plank.webp');
  assert.equal(withBasePath('/poses/rkc-plank.webp', '/shadow-pt/'), '/shadow-pt/poses/rkc-plank.webp');
  assert.equal(withBasePath('/poses/rkc-plank.webp', '/'), '/poses/rkc-plank.webp');

  assert.equal(getPoseImagePath('rkc-plank', '/shadow-pt'), '/shadow-pt/poses/rkc-plank.webp');
  assert.equal(getCoachAudioPath('ex/rkc-plank/setup.mp3', '/shadow-pt'), '/shadow-pt/audio/coach/ex/rkc-plank/setup.mp3');
  assert.equal(getCoachAudioPath('/sys/complete.mp3', ''), '/audio/coach/sys/complete.mp3');
});

test('selectVietnameseFemaleVoice strictly prefers female Vietnamese voices over male voices', () => {
  const voices = [
    { lang: 'en-US', name: 'Samantha' },
    { lang: 'vi-VN', name: 'Microsoft NamMinh Online (Natural) - Vietnamese (Vietnam)' },
    { lang: 'vi-VN', name: 'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)' },
  ];
  const picked = selectVietnameseFemaleVoice(voices);
  assert.equal(picked?.name, 'Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)');

  const appleVoices = [
    { lang: 'vi-VN', name: 'An' },
    { lang: 'vi-VN', name: 'Linh' },
  ];
  assert.equal(selectVietnameseFemaleVoice(appleVoices)?.name, 'Linh');

  assert.equal(selectVietnameseFemaleVoice([{ lang: 'en-US', name: 'Alex' }]), undefined);
});

test('sanitizeForVietnameseTts normalizes symbols and English fitness terms without corrupting Vietnamese diacritics', () => {
  const out = sanitizeForVietnameseTts('Giữ RKC plank 45°, cách sàn 3cm, rồi làm chin tuck và Y-T-W 100%.');
  assert.doesNotMatch(out, /RKC|plank|45°|3cm|chin tuck|Y-T-W|100%|chữ chữ/i);
  assert.match(out, /45 độ/);
  assert.match(out, /xăng-ti-mét/);
  assert.match(out, /thu cằm lùi ngang/);
  assert.match(out, /một trăm phần trăm/);

  // Unicode-aware boundaries must never corrupt Vietnamese words starting with T/V/Y (Từ, Vào, Tăng, Vùng, Tạm)
  const vn = sanitizeForVietnameseTts(
    'Vào tư thế, từ từ tăng lực, vùng thái dương, tạm dừng, tạo chữ W lên chữ Y và chữ V.'
  );
  assert.equal(
    vn,
    'Vào tư thế, từ từ tăng lực, vùng thái dương, tạm dừng, tạo chữ vê đúp lên chữ y dài và chữ vê.'
  );
});

test('buildRightHandedBasis always returns a strictly right-handed orthonormal frame (det = +1)', () => {
  const cases: Array<[[number, number, number], [number, number, number]]> = [
    [[0, 0, 1], [0, 1, 0]],
    [[0, 0, -1], [0, 1, 0]],
    [[1, 0, 0], [0, 1, 0]],
    [[0, 1, 0], [0, 1, 0]], // collinear fallback
    [[0, -1, 0], [1, 0, 0]],
    [[0.6, 0.5, -0.6], [0, 1, 0]],
  ];
  for (const [y, hint] of cases) {
    const b = buildRightHandedBasis(y, hint);
    assert.ok(b.det > 0.999, `Expected det=+1 for right-handed basis, got ${b.det}`);
  }
});

test('all 40 pose media entries use verified real-human PT photos with valid panel labels', () => {
  const entries = Object.values(POSE_MEDIA);
  assert.equal(entries.length, 40);
  for (const entry of entries) {
    assert.equal(entry.kind, 'photo', `${entry.key} must use real-human PT photo`);
    assert.ok(
      entry.panelLabels.length >= 1 && entry.panelLabels.length <= 3,
      `${entry.key} expected 1..3 panelLabels, got ${entry.panelLabels.length}`
    );
  }
});

test('all coach voice scripts avoid forbidden addressing and stay within non-cutoff word budgets', () => {
  const checkText = (label: string, text: string, maxWords: number) => {
    assert.doesNotMatch(text, /anh\s+thương/i, `${label} must not contain "anh thương"`);
    assert.doesNotMatch(text, /anh\s+iu/i, `${label} must not contain "anh iu" (VieNeu G2P reads "ưu")`);
    const words = sanitizeForVietnameseTts(text).split(/\s+/).filter(Boolean).length;
    assert.ok(
      words <= maxWords,
      `${label} too long (${words} words > ${maxWords}): ${text}`
    );
  };

  checkText('COMPLETE_SPEECH', COMPLETE_SPEECH, 34);
  checkText('RESUME_SPEECH', RESUME_SPEECH, 20);
  for (const [id, text] of Object.entries(COACH_SYSTEM_SCRIPTS)) {
    checkText(`sys/${id}`, text, id === 'complete' ? 34 : 20);
  }
  for (const [exId, coaching] of Object.entries(EXERCISE_COACHING)) {
    checkText(`ex/${exId}/setup`, coaching.voice.setup, 32);
    checkText(`ex/${exId}/action`, coaching.voice.action, 20);
    checkText(`ex/${exId}/halfway`, coaching.voice.halfway, 16);
    coaching.voice.cheers.forEach((c, idx) => {
      checkText(`ex/${exId}/cheer-${idx}`, c, 14);
    });
  }
});

test('short 5s rest / side-switch never piles setup or action clips into the rest window', () => {
  const spoken: string[] = [];
  const synth = {
    cancel() {},
    speak(u: { text: string }) {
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
    const options = { soundEnabled: false, voiceEnabled: true };
    // Short 5s rest before a NEW exercise must NOT read full setup during rest,
    // so subsequent speak_prep still reads full setup cleanly into work.
    dispatchWorkoutCues(
      [
        {
          type: 'tone_rest',
          fromExerciseId: 'facial-morning-combo',
          nextLabel: 'Xoa ấm thái dương',
          nextExerciseId: 'temporalis-balance',
          nextExerciseName: 'Xoa ấm thái dương',
          nextSetNumber: 1,
          nextTotalSets: 4,
          phaseSeconds: 5,
        },
      ],
      options
    );
    dispatchWorkoutCues(
      [
        {
          type: 'speak_prep',
          exerciseId: 'temporalis-balance',
          exerciseName: 'Xoa ấm thái dương',
          hackCue: '',
          setNumber: 1,
          totalSets: 4,
          phaseSeconds: 5,
        },
      ],
      options
    );
    assert.equal(spoken.length, 2);
    assert.ok(!spoken[0].includes(EXERCISE_COACHING['temporalis-balance'].voice.setup));
    assert.ok(spoken[1].includes(EXERCISE_COACHING['temporalis-balance'].voice.setup));
  } finally {
    if (prevWindow === undefined) delete g.window;
    else g.window = prevWindow;
    if (prevUtterance === undefined) delete g.SpeechSynthesisUtterance;
    else g.SpeechSynthesisUtterance = prevUtterance;
  }
});
