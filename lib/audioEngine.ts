import type { WorkoutCueEvent } from './workoutEngine';
import {
  COMPLETE_SPEECH,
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

export function primeAudioEngine(): void {
  getAudioContext();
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
    utterance.rate = 1.02;
    // Slightly brighter pitch for a warm, sweet girlfriend-coach tone.
    utterance.pitch = 1.08;

    const voices = synth.getVoices();
    const viVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith('vi')
    );
    const viVoice =
      viVoices.find((v) => v.lang.toLowerCase().includes('vn')) ?? viVoices[0];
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
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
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
          // If the setup sentence for this exact exercise is still playing,
          // queue the action+cheer instead of cutting the posture guide off.
          const followPrep =
            lastPrepExerciseId === ev.exerciseId &&
            Date.now() - lastPrepAt < 8000;
          speakVietnamese(text, { interrupt: !followPrep });
          lastPrepExerciseId = '';
        }
        break;
      }
      case 'beep_halfway':
        if (options.soundEnabled) playHalfwayBeep();
        if (options.voiceEnabled) {
          // Queue after any in-flight posture/action sentence instead of cutting it off.
          speakVietnamese(buildHalfwaySpeech(ev.exerciseId, ev.setNumber), {
            interrupt: false,
          });
        }
        break;
      case 'tone_rest': {
        if (options.soundEnabled) playRestTone();
        const isNewExercise = ev.nextExerciseId !== ev.fromExerciseId;
        if (options.voiceEnabled) {
          lastRestNextExerciseId = isNewExercise ? ev.nextExerciseId : '';
          lastRestAt = Date.now();
          speakVietnamese(
            buildRestSpeech(
              ev.nextExerciseId,
              ev.nextExerciseName,
              ev.nextSide,
              ev.nextSetNumber,
              ev.nextTotalSets,
              !isNewExercise
            )
          );
        }
        break;
      }
      case 'speak_prep': {
        if (options.soundEnabled) playCountdownBeep(2);
        if (options.voiceEnabled) {
          const now = Date.now();
          lastPrepAt = now;
          lastPrepExerciseId = ev.exerciseId;
          // The rest preview already read the full setup for this new exercise;
          // keep the 5s prepare cue short so it does not repeat or get cut off.
          const setupReadInRest =
            lastRestNextExerciseId === ev.exerciseId && now - lastRestAt < 60000;
          if (setupReadInRest) lastRestNextExerciseId = '';
          speakVietnamese(
            setupReadInRest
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
                )
          );
        }
        break;
      }
      case 'fanfare_complete':
        if (options.soundEnabled) playCompleteFanfare();
        if (options.voiceEnabled) {
          speakVietnamese(COMPLETE_SPEECH);
        }
        break;
    }
  }
}
