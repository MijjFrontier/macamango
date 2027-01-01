import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.72,
  muteStorageKey: 'tiro_al_mango_muted',
  defaultSfxMinGapMs: 45,
});

let loaded = false;
let bgmStarted = false;

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_tropical.mp3',
  stretch: 'assets/audio/sfx_stretch.wav',
  launch: 'assets/audio/sfx_launch.wav',
  plof: 'assets/audio/sfx_plof.wav',
  thud: 'assets/audio/sfx_thud.wav',
  wasp: 'assets/audio/sfx_wasp.wav',
  explosion: 'assets/audio/sfx_explosion.wav',
  wind: 'assets/audio/sfx_wind.wav',
  smoke: 'assets/audio/sfx_smoke.wav',
  star: 'assets/audio/sfx_star.wav',
  victory: 'assets/audio/sfx_victory.wav',
  defeat: 'assets/audio/sfx_defeat.wav',
  click: 'assets/audio/sfx_click.wav',
  heal: 'assets/audio/sfx_heal.wav',
  iron_clang: 'assets/audio/sfx_iron_clang.wav',
};

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    await audio.load(TRACKS);
  } catch {
    // Graceful fallback if an audio file fails to decode
  }
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
  }
}

export function playSfx(
  key: keyof typeof TRACKS,
  opts?: { volume?: number; rate?: number; jitter?: number },
): void {
  audio.unlock();
  audio.playSfx(key, opts);
}

export function toggleMute(): boolean {
  const next = audio.toggleMute();
  return next;
}

export function isMuted(): boolean {
  return audio.isMuted();
}
