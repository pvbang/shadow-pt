import type { WorkoutCueEvent } from './workoutEngine';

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

export function speakVietnamese(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = 1.03;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    const viVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith('vi')
    );
    if (viVoice) {
      utterance.voice = viVoice;
    }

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
      case 'chime_start':
        if (options.soundEnabled) playStartChime();
        if (options.voiceEnabled) {
          const sideText = ev.side ? ` bên ${ev.side}` : '';
          const verb = ev.isDynamic ? 'Bắt đầu tập' : 'Bắt đầu giữ';
          speakVietnamese(`${verb}${sideText}! ${ev.hackCue}`);
        }
        break;
      case 'beep_halfway':
        if (options.soundEnabled) playHalfwayBeep();
        if (options.voiceEnabled) {
          speakVietnamese('Đã qua nửa thời gian! Giữ chắc nhịp thở.');
        }
        break;
      case 'tone_rest':
        if (options.soundEnabled) playRestTone();
        if (options.voiceEnabled) {
          speakVietnamese(`Thả lỏng nghỉ ngơi. Tiếp theo: ${ev.nextLabel}`);
        }
        break;
      case 'speak_prep':
        if (options.soundEnabled) playCountdownBeep(2);
        if (options.voiceEnabled) {
          const sideText = ev.side ? `, bên ${ev.side}` : '';
          speakVietnamese(
            `Chuẩn bị vào tư thế: ${ev.exerciseName}${sideText}. Hiệp ${ev.setNumber}.`
          );
        }
        break;
      case 'fanfare_complete':
        if (options.soundEnabled) playCompleteFanfare();
        if (options.voiceEnabled) {
          speakVietnamese('Xuất sắc! Bạn đã hoàn thành trọn vẹn buổi tập hôm nay.');
        }
        break;
    }
  }
}
