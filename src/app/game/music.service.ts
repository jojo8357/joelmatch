import { Injectable, signal } from '@angular/core';
import { BackgroundMusic } from './background-music';

// Gemeinsame Hintergrundmusik fuer Titelseite und Spiel:
// Sie laeuft weiter, wenn man von der Titelseite ins Spiel wechselt.
@Injectable({ providedIn: 'root' })
export class MusicService {
  private readonly music = new BackgroundMusic();

  readonly on = signal(false);
  readonly loading = signal(false);

  /** Schaltet die Musik ein oder aus. Gibt false zurueck, wenn der Browser keine Musik kann. */
  async toggle(): Promise<boolean> {
    if (this.loading()) return true;
    if (this.on()) {
      this.music.stop();
      this.on.set(false);
      return true;
    }

    this.loading.set(true);
    const started = await this.music.start();
    this.on.set(started);
    this.loading.set(false);
    return started;
  }
}
