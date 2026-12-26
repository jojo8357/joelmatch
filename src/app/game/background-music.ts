interface SongStep {
  melody: number | null;
  bass: number | null;
}

export class BackgroundMusic {
  private static readonly SONG: SongStep[] = [
    { melody: 76, bass: 48 },
    { melody: 79, bass: null },
    { melody: 83, bass: null },
    { melody: 79, bass: null },
    { melody: 81, bass: 43 },
    { melody: 79, bass: null },
    { melody: 76, bass: null },
    { melody: 72, bass: null },
    { melody: 74, bass: 45 },
    { melody: 77, bass: null },
    { melody: 81, bass: null },
    { melody: 77, bass: null },
    { melody: 79, bass: 40 },
    { melody: 76, bass: null },
    { melody: 74, bass: null },
    { melody: 72, bass: null },
  ];

  private static readonly STEP_LENGTH = 60 / 112 / 2;

  private context: AudioContext | null = null;
  private volume: GainNode | null = null;
  private timer: number | null = null;
  private nextStepTime = 0;
  private stepIndex = 0;
  private playing = false;

  async start(): Promise<boolean> {
    if (typeof window === 'undefined' || !window.AudioContext) return false;

    try {
      if (!this.context) {
        this.context = new window.AudioContext();
        this.volume = this.context.createGain();
        this.volume.gain.value = 0.12;
        this.volume.connect(this.context.destination);
      }

      this.playing = true;
      await this.context.resume();
      this.volume!.gain.cancelScheduledValues(this.context.currentTime);
      this.volume!.gain.setValueAtTime(0.12, this.context.currentTime);
      this.nextStepTime = this.context.currentTime + 0.05;
      this.stepIndex = 0;
      this.scheduleAhead();
      this.timer = window.setInterval(() => this.scheduleAhead(), 100);
      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }

    if (!this.context || !this.volume) return;
    const now = this.context.currentTime;
    this.volume.gain.cancelScheduledValues(now);
    this.volume.gain.setValueAtTime(Math.max(this.volume.gain.value, 0.0001), now);
    this.volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    const context = this.context;
    window.setTimeout(() => {
      if (!this.playing && context.state === 'running') void context.suspend();
    }, 140);
  }

  private scheduleAhead(): void {
    if (!this.context || !this.volume || !this.playing) return;

    while (this.nextStepTime < this.context.currentTime + 0.25) {
      const step = BackgroundMusic.SONG[this.stepIndex];
      if (step.melody !== null) this.playNote(step.melody, this.nextStepTime, 0.19, 'triangle', 0.34);
      if (step.bass !== null) this.playNote(step.bass, this.nextStepTime, 0.32, 'sine', 0.38);
      this.nextStepTime += BackgroundMusic.STEP_LENGTH;
      this.stepIndex = (this.stepIndex + 1) % BackgroundMusic.SONG.length;
    }
  }

  private playNote(
    midiNote: number,
    startTime: number,
    duration: number,
    wave: OscillatorType,
    loudness: number,
  ): void {
    const oscillator = this.context!.createOscillator();
    const noteVolume = this.context!.createGain();
    const frequency = 440 * 2 ** ((midiNote - 69) / 12);

    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    noteVolume.gain.setValueAtTime(0.0001, startTime);
    noteVolume.gain.exponentialRampToValueAtTime(loudness, startTime + 0.025);
    noteVolume.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(noteVolume);
    noteVolume.connect(this.volume!);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  }
}
