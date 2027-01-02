import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { auditAllPoseMotions } from './poseAudit';
import { buildRightHandedBasis } from './pose3d';
import { POSE_MEDIA } from './poseMedia';
import { COACH_ALL_CLIP_PATHS, COACH_AUDIO_EXERCISES, hasExerciseAudio } from './coachAudioManifest';
import { getCoachAudioPath, getPoseImagePath, withBasePath } from './assetPath';
import { selectVietnameseFemaleVoice } from './audioEngine';
import { sanitizeForVietnameseTts } from './exerciseCoaching';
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
