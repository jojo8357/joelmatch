export class Applause {
  private static readonly SOUND_FILE = '/sounds/applaus.mp3';
  // Lautstaerke: 0 = stumm, 1 = volle Lautstaerke
  private static readonly VOLUME = 0.4;
  // So lange (in Millisekunden) wird der Applaus gespielt
  private static readonly DURATION = 2000;

  private audio: HTMLAudioElement | null = null;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;

  async play(): Promise<void> {
    if (typeof Audio === 'undefined') return;

    const audio = (this.audio ??= new Audio(Applause.SOUND_FILE));
    if (!audio.paused && !audio.ended) return;

    audio.volume = Applause.VOLUME;
    audio.currentTime = 0;
    try {
      await audio.play();
      this.clearTimer();
      this.stopTimer = setTimeout(() => {
        audio.pause();
        audio.currentTime = 0;
        this.stopTimer = null;
      }, Applause.DURATION);
    } catch {
      audio.pause();
      audio.currentTime = 0;
    }
  }

  stop(): void {
    this.clearTimer();
    if (!this.audio) return;
    this.audio.pause();
    this.audio.currentTime = 0;
    this.audio = null;
  }

  private clearTimer(): void {
    if (this.stopTimer !== null) clearTimeout(this.stopTimer);
    this.stopTimer = null;
  }
}
