import type { WorkoutCueEvent } from './workoutEngine';
import { getCoachAudioPath } from './assetPath';
import { hasExerciseAudio } from './coachAudioManifest';
import {
  COMPLETE_SPEECH,
  RESUME_SPEECH,
  buildAfterRestPrepSpeech,
  buildHalfwaySpeech,
  buildPrepSpeech,
  buildRestSpeech,
  buildStartSpeech,
} from './exerciseCoaching';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  volume = 0.22,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}

// ---------------------------------------------------------------------------
// Pre-rendered cloned girlfriend-PT HTML5 <audio> sequential queue
// ---------------------------------------------------------------------------
interface QueuedBatch {
  urls: string[];
  fallbackText: string;
}

let sharedPlayer: HTMLAudioElement | null = null;
let clipQueue: QueuedBatch[] = [];
let activeUrls: string[] = [];
let activeFallbackText = '';
let isPlayingClip = false;
let queueGeneration = 0;

function ensureSharedPlayer(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedPlayer) {
    try {
      sharedPlayer = new Audio();
      sharedPlayer.preload = 'auto';
      sharedPlayer.setAttribute('playsinline', 'true');
    } catch {
      return null;
    }
  }
  return sharedPlayer;
}

function clearClipQueue(): void {
  queueGeneration += 1;
  clipQueue = [];
  activeUrls = [];
  activeFallbackText = '';
  isPlayingClip = false;
  if (sharedPlayer) {
    try {
      sharedPlayer.onended = null;
      sharedPlayer.onerror = null;
      sharedPlayer.pause();
      sharedPlayer.currentTime = 0;
    } catch {
      // Ignore media reset errors
    }
  }
}

function pumpClipQueue(gen: number): void {
  if (gen !== queueGeneration) return;

  if (activeUrls.length === 0) {
    const nextBatch = clipQueue.shift();
    if (!nextBatch) {
      isPlayingClip = false;
      activeFallbackText = '';
      return;
    }
    activeUrls = [...nextBatch.urls];
    activeFallbackText = nextBatch.fallbackText;
  }

  const player = ensureSharedPlayer();
  if (!player) {
    const fallback = activeFallbackText;
    clearClipQueue();
    if (fallback) speakVietnamese(fallback, { interrupt: false });
    return;
  }

  const nextUrl = activeUrls.shift();
  if (!nextUrl) {
    pumpClipQueue(gen);
    return;
  }

  isPlayingClip = true;
  let settled = false;

  const handleClipFailure = () => {
    if (settled || gen !== queueGeneration) return;
    settled = true;
    const fallback = activeFallbackText;
    activeUrls = [];
    isPlayingClip = false;
    if (fallback) speakVietnamese(fallback, { interrupt: false });
    pumpClipQueue(gen);
  };

  player.onended = () => {
    if (settled || gen !== queueGeneration) return;
    settled = true;
    pumpClipQueue(gen);
  };
  player.onerror = handleClipFailure;

  try {
    player.src = nextUrl;
    const playPromise = player.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(handleClipFailure);
    }
  } catch {
    handleClipFailure();
  }
}

export function playCoachSequence(
  relativeClipPaths: string[],
  fallbackText: string,
  options: { interrupt?: boolean } = {}
): void {
  const interrupt = options.interrupt !== false;
  lastSpeechText = fallbackText;

  // In environments without HTML5 Audio (SSR / Node unit tests) or empty clip list,
  // delegate directly to browser female SpeechSynthesis.
  const player = ensureSharedPlayer();
  if (!player || relativeClipPaths.length === 0) {
    speakVietnamese(fallbackText, { interrupt });
    return;
  }

  if (interrupt) {
    stopSpeech();
  }

  const urls = relativeClipPaths.map((rel) => getCoachAudioPath(rel));
  clipQueue.push({ urls, fallbackText });

  if (!isPlayingClip) {
    pumpClipQueue(queueGeneration);
  }
}

export function primeAudioEngine(): void {
  getAudioContext();
  // Touch shared <audio> element during a user gesture so iOS/Android allow
  // subsequent hands-free timer audio playback without autoplay blocking.
  const player = ensureSharedPlayer();
  if (player && !isPlayingClip) {
    try {
      player.load();
    } catch {
      // Ignore
    }
  }
}

export function playCountdownBeep(secondsLeft: number): void {
  const freq = secondsLeft === 1 ? 880 : 660;
  playTone(freq, 0.14, 'triangle', 0.24);
}

export function playStartChime(): void {
  playTone(587.33, 0.14, 'triangle', 0.25, 0);
  playTone(880, 0.28, 'sine', 0.28, 0.1);
}

export function playHalfwayBeep(): void {
  playTone(740, 0.1, 'sine', 0.2, 0);
  playTone(740, 0.1, 'sine', 0.2, 0.14);
}

export function playRestTone(): void {
  playTone(523.25, 0.16, 'sine', 0.2, 0);
  playTone(392.0, 0.24, 'sine', 0.18, 0.14);
}

export function playCompleteFanfare(): void {
  playTone(523.25, 0.16, 'triangle', 0.24, 0);
  playTone(659.25, 0.16, 'triangle', 0.24, 0.14);
  playTone(783.99, 0.18, 'triangle', 0.25, 0.28);
  playTone(1046.5, 0.42, 'sine', 0.28, 0.44);
}

let lastPrepAt = 0;
let lastPrepExerciseId = '';
let lastRestNextExerciseId = '';
let lastRestAt = 0;
let lastSpeechText = '';

export function getLastSpokenText(): string {
  return lastSpeechText;
}

export interface MinimalVoiceInfo {
  lang: string;
  name?: string;
}

const FEMALE_VOICE_RE =
  /(hoai\s*my|hoaimy|linh|mai|ngoc|thu|chi|my\b|nu\b|nữ|female|woman|google\s+tiếng\s+việt)/i;
const MALE_VOICE_RE = /(nam\s*minh|namminh|\ban\b|minh\b|male|man|nam\b)/i;

/**
 * Selects the best Vietnamese female voice from SpeechSynthesis voices.
 * Strictly prefers known female Vietnamese voices and avoids male voices when alternatives exist.
 */
export function selectVietnameseFemaleVoice<T extends MinimalVoiceInfo>(
  voices: T[]
): T | undefined {
  const viVoices = voices.filter((v) =>
    (v.lang || '').toLowerCase().startsWith('vi')
  );
  if (viVoices.length === 0) return undefined;

  const explicitFemale = viVoices.find((v) =>
    FEMALE_VOICE_RE.test(v.name || '')
  );
  if (explicitFemale) return explicitFemale;

  const nonMale = viVoices.find((v) => !MALE_VOICE_RE.test(v.name || ''));
  if (nonMale) return nonMale;

  return viVoices.find((v) => v.lang.toLowerCase().includes('vn')) ?? viVoices[0];
}

export function speakVietnamese(
  text: string,
  options: { interrupt?: boolean } = {}
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    const interrupt = options.interrupt !== false;
    if (interrupt) synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = 1.0;
    // Slightly warmer/brighter pitch for the girlfriend-coach fallback tone.
    utterance.pitch = 1.1;

    const voices = synth.getVoices();
    const viVoice = selectVietnameseFemaleVoice(voices);
    if (viVoice) {
      utterance.voice = viVoice;
    }

    lastSpeechText = text;
    synth.speak(utterance);
  } catch {
    // Graceful silent fallback when SpeechSynthesis is unavailable
  }
}

export function stopSpeech(): void {
  clearClipQueue();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

function cheerClipIndex(seed: number): number {
  return Math.abs(Math.floor(seed)) % 3;
}

function sideClip(side?: 'Trái' | 'Phải'): string[] {
  if (side === 'Trái') return ['sys/side-left.mp3'];
  if (side === 'Phải') return ['sys/side-right.mp3'];
  return [];
}

/** Plays the full girlfriend-PT posture setup for an exercise on demand. */
export function playExerciseGuideAudio(
  exerciseId: string,
  side?: 'Trái' | 'Phải'
): void {
  const fallback = buildPrepSpeech(exerciseId, '', side, 1, 1);
  if (!hasExerciseAudio(exerciseId)) {
    speakVietnamese(fallback, { interrupt: true });
    return;
  }
  playCoachSequence(
    [...sideClip(side), `ex/${exerciseId}/setup.mp3`],
    fallback,
    { interrupt: true }
  );
}

/** Plays the sweet resume cue when continuing a paused workout. */
export function playResumeAudio(): void {
  playCoachSequence(['sys/resume.mp3'], RESUME_SPEECH, { interrupt: true });
}

export function dispatchWorkoutCues(
  events: WorkoutCueEvent[],
  options: { soundEnabled: boolean; voiceEnabled: boolean }
): void {
  for (const ev of events) {
    switch (ev.type) {
      case 'beep_countdown':
        if (options.soundEnabled) playCountdownBeep(ev.secondsLeft);
        break;
      case 'chime_start': {
        if (options.soundEnabled) playStartChime();
        if (options.voiceEnabled) {
          const text = buildStartSpeech(
            ev.exerciseId,
            ev.exerciseName,
            ev.side,
            ev.setNumber
          );
          const followPrep =
            lastPrepExerciseId === ev.exerciseId &&
            Date.now() - lastPrepAt < 8000;
          lastPrepExerciseId = '';
          const workSec = ev.phaseSeconds ?? 25;
          const includeCheer = !followPrep && workSec >= 24;
          const clips = hasExerciseAudio(ev.exerciseId)
            ? includeCheer
              ? [
                  `ex/${ev.exerciseId}/action.mp3`,
                  `ex/${ev.exerciseId}/cheer-${cheerClipIndex(ev.setNumber - 1)}.mp3`,
                ]
              : [`ex/${ev.exerciseId}/action.mp3`]
            : [];
          playCoachSequence(clips, text, { interrupt: !followPrep });
        }
        break;
      }
      case 'beep_halfway':
        if (options.soundEnabled) playHalfwayBeep();
        if (options.voiceEnabled) {
          const text = buildHalfwaySpeech(ev.exerciseId, ev.setNumber);
          const workSec = ev.phaseSeconds ?? 25;
          const includeCheer = workSec >= 26;
          const clips = hasExerciseAudio(ev.exerciseId)
            ? includeCheer
              ? [
                  `ex/${ev.exerciseId}/halfway.mp3`,
                  `ex/${ev.exerciseId}/cheer-${cheerClipIndex(ev.setNumber + 1)}.mp3`,
                ]
              : [`ex/${ev.exerciseId}/halfway.mp3`]
            : [];
          playCoachSequence(clips, text, { interrupt: false });
        }
        break;
      case 'tone_rest': {
        if (options.soundEnabled) playRestTone();
        const isNewExercise = ev.nextExerciseId !== ev.fromExerciseId;
        if (options.voiceEnabled) {
          const restSec = ev.phaseSeconds ?? 20;
          const canReadSetupInRest = isNewExercise && restSec >= 12;
          lastRestNextExerciseId = canReadSetupInRest ? ev.nextExerciseId : '';
          lastRestAt = Date.now();
          const text = buildRestSpeech(
            ev.nextExerciseId,
            ev.nextExerciseName,
            ev.nextSide,
            ev.nextSetNumber,
            ev.nextTotalSets,
            !canReadSetupInRest
          );
          let clips: string[] = [];
          if (hasExerciseAudio(ev.nextExerciseId)) {
            if (canReadSetupInRest) {
              clips = [
                'sys/rest-next.mp3',
                ...sideClip(ev.nextSide),
                `ex/${ev.nextExerciseId}/setup.mp3`,
              ];
            } else if (isNewExercise) {
              clips = ['sys/rest-next.mp3', ...sideClip(ev.nextSide)];
            } else {
              clips = ['sys/rest-same.mp3', ...sideClip(ev.nextSide)];
            }
          }
          playCoachSequence(clips, text, { interrupt: true });
        }
        break;
      }
      case 'speak_prep': {
        if (options.soundEnabled) playCountdownBeep(2);
        if (options.voiceEnabled) {
          const now = Date.now();
          lastPrepAt = now;
          lastPrepExerciseId = ev.exerciseId;
          const setupReadInRest =
            lastRestNextExerciseId === ev.exerciseId && now - lastRestAt < 60000;
          if (setupReadInRest) lastRestNextExerciseId = '';
          const text = setupReadInRest
            ? buildAfterRestPrepSpeech(
                ev.exerciseName,
                ev.side,
                ev.setNumber,
                ev.totalSets
              )
            : buildPrepSpeech(
                ev.exerciseId,
                ev.exerciseName,
                ev.side,
                ev.setNumber,
                ev.totalSets
              );
          let clips: string[] = [];
          if (setupReadInRest) {
            clips = [...sideClip(ev.side), 'sys/prep-short.mp3'];
          } else if (hasExerciseAudio(ev.exerciseId)) {
            clips = [...sideClip(ev.side), `ex/${ev.exerciseId}/setup.mp3`];
          }
          playCoachSequence(clips, text, { interrupt: true });
        }
        break;
      }
      case 'fanfare_complete':
        if (options.soundEnabled) playCompleteFanfare();
        if (options.voiceEnabled) {
          playCoachSequence(['sys/complete.mp3'], COMPLETE_SPEECH, {
            interrupt: true,
          });
        }
        break;
    }
  }
}
