import { Component, inject, output } from '@angular/core';
import { ColorTile } from '../game/board-logic';
import { MusicService } from '../game/music.service';

interface FloatingStone {
  color: ColorTile;
  left: number;
  top: number;
  size: number;
  delay: number;
}

@Component({
  selector: 'app-title-screen',
  templateUrl: './title-screen.html',
  styleUrl: './title-screen.scss',
})
export class TitleScreen {
  readonly play = output<void>();
  protected readonly music = inject(MusicService);

  // Schwebende Spielsteine im Hintergrund (Position in %, Groesse in px, Verzoegerung in s)
  protected readonly stones: FloatingStone[] = [
    { color: 'gelb', left: 8, top: 12, size: 64, delay: 0 },
    { color: 'rot', left: 82, top: 9, size: 56, delay: 1.2 },
    { color: 'blau', left: 12, top: 70, size: 72, delay: 0.6 },
    { color: 'gruen', left: 84, top: 62, size: 52, delay: 1.8 },
    { color: 'rot', left: 68, top: 85, size: 40, delay: 2.4 },
    { color: 'gruen', left: 25, top: 38, size: 36, delay: 3 },
    { color: 'blau', left: 72, top: 34, size: 32, delay: 0.9 },
    { color: 'gelb', left: 34, top: 88, size: 44, delay: 2 },
  ];
}
