import { Component, signal } from '@angular/core';
import { GameBoard } from './game/game-board';
import { TitleScreen } from './title-screen/title-screen';

@Component({
  imports: [GameBoard, TitleScreen],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  // false = Titelseite, true = Spiel
  protected readonly playing = signal(false);
}
