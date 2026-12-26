import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Applause } from './applause';
import { MusicService } from './music.service';
import {
  areNeighbors,
  Board,
  collapseAndRefill,
  countCandyCanes,
  createBoard,
  damageCandyCanes,
  findHitCandyCanes,
  findMatches,
  hasPossibleMove,
  isObstacle,
  LEVELS,
  OBSTACLE,
  Position,
  removeMatches,
  shuffleBoard,
  swapTiles,
  TILE_NAMES,
} from './board-logic';

@Component({
  selector: 'app-game-board',
  templateUrl: './game-board.html',
  styleUrl: './game-board.scss',
})
export class GameBoard {
  private readonly destroyRef = inject(DestroyRef);
  private readonly applause = new Applause();
  private readonly music = inject(MusicService);

  protected readonly tileNames = TILE_NAMES;
  protected readonly obstacle = OBSTACLE;
  protected readonly levelIndex = signal(0);
  protected readonly level = computed(() => LEVELS[this.levelIndex()]);
  protected readonly levelCount = LEVELS.length;
  protected readonly levelComplete = signal(false);
  protected readonly levelFailed = signal(false);
  protected readonly caneDamage = signal<Record<string, number>>({});
  protected readonly remainingCandyCaneCells = computed(() => countCandyCanes(this.board()));
  protected readonly totalCandyCaneCells = computed(() =>
    this.level().canes.reduce((total, cane) => total + cane.length, 0),
  );
  protected readonly progressScore = computed(() => {
    const targetScore = this.level().targetScore;
    return targetScore === null
      ? this.totalCandyCaneCells() - this.remainingCandyCaneCells()
      : Math.min(this.score(), targetScore);
  });
  protected readonly progressMaximum = computed(() =>
    this.level().targetScore ?? this.totalCandyCaneCells(),
  );
  protected readonly progressPercent = computed(() => {
    const maximum = this.progressMaximum();
    return maximum === 0 ? 0 : Math.min((this.progressScore() / maximum) * 100, 100);
  });
  protected readonly board = signal<Board>(createBoard(8, 8, Math.random, LEVELS[0].canes));
  protected readonly selected = signal<Position | null>(null);
  protected readonly clearing = signal<string[]>([]);
  protected readonly falling = signal(false);
  protected readonly score = signal(0);
  protected readonly moves = signal(0);
  protected readonly busy = signal(false);
  protected readonly musicOn = this.music.on;
  protected readonly musicLoading = this.music.loading;
  protected readonly message = signal('Level 1: Erreiche 500 Punkte! Tausche zwei benachbarte Quadrate.');

  private pointerStart: Position | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.applause.stop());
  }

  protected async toggleMusic(): Promise<void> {
    if (!(await this.music.toggle())) {
      this.message.set('Hintergrundmusik wird von diesem Browser nicht unterstützt.');
    }
  }

  protected onPointerDown(row: number, col: number): void {
    if (!this.busy()) this.pointerStart = { row, col };
  }

  protected onPointerUp(event: PointerEvent, row: number, col: number): void {
    const start = this.pointerStart;
    this.pointerStart = null;
    if (this.busy() || !start) return;

    const hitTile = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('.tile');
    const end = hitTile?.dataset['row'] && hitTile?.dataset['col']
      ? { row: Number(hitTile.dataset['row']), col: Number(hitTile.dataset['col']) }
      : { row, col };
    if (start.row === end.row && start.col === end.col) {
      this.activateCell(end);
    } else if (areNeighbors(start, end)) {
      void this.tryMove(start, end);
    } else {
      this.selected.set(end);
    }
  }

  protected onPointerCancel(): void {
    this.pointerStart = null;
  }

  protected onKeyboardClick(event: MouseEvent, row: number, col: number): void {
    if (event.detail === 0) this.activateCell({ row, col });
  }

  protected isSelected(row: number, col: number): boolean {
    const selected = this.selected();
    return selected?.row === row && selected.col === col;
  }

  protected cellKey(row: number, col: number): string {
    return `${row},${col}`;
  }

  protected caneClass(row: number, col: number): string {
    const board = this.board();
    if (!isObstacle(board[row][col])) return '';

    const classes = ['candy-cane'];
    if (col === 0 || !isObstacle(board[row][col - 1])) classes.push('candy-cane-start');
    if (col === board[row].length - 1 || !isObstacle(board[row][col + 1])) classes.push('candy-cane-end');
    if (this.caneDamage()[this.cellKey(row, col)] > 0) classes.push('candy-cane-cracked');
    return classes.join(' ');
  }

  protected restart(): void {
    this.startLevel(0);
    this.message.set('Level 1: Erreiche 500 Punkte! Tausche zwei benachbarte Quadrate.');
  }

  protected retryLevel(): void {
    if (this.levelFailed()) this.startLevel(this.levelIndex());
  }

  protected nextLevel(): void {
    if (!this.levelComplete()) return;

    const nextIndex = this.levelIndex() + 1;
    if (nextIndex >= LEVELS.length) {
      this.restart();
      return;
    }
    this.startLevel(nextIndex);
  }

  private startLevel(index: number): void {
    const level = LEVELS[index];
    this.levelIndex.set(index);
    this.levelComplete.set(false);
    this.levelFailed.set(false);
    this.caneDamage.set({});
    this.board.set(createBoard(8, 8, Math.random, level.canes));
    this.selected.set(null);
    this.clearing.set([]);
    this.falling.set(false);
    this.score.set(0);
    this.moves.set(0);
    this.busy.set(false);

    const goal =
      level.targetScore === null
        ? `Level ${index + 1}: Zerbrich alle Zuckerstangen`
        : `Level ${index + 1}: Erreiche ${level.targetScore} Punkte`;
    this.message.set(level.maxMoves === null ? `${goal}!` : `${goal} in höchstens ${level.maxMoves} Zügen!`);
  }

  private activateCell(cell: Position): void {
    if (this.busy() || this.levelComplete() || this.levelFailed()) return;
    const selected = this.selected();
    if (!selected) {
      this.selected.set(cell);
      return;
    }
    if (selected.row === cell.row && selected.col === cell.col) {
      this.selected.set(null);
      return;
    }
    if (areNeighbors(selected, cell)) {
      void this.tryMove(selected, cell);
      return;
    }
    this.selected.set(cell);
  }

  private async tryMove(first: Position, second: Position): Promise<void> {
    if (this.busy() || this.levelComplete() || this.levelFailed()) return;
    this.selected.set(null);
    const swapped = swapTiles(this.board(), first, second);
    if (isObstacle(this.board()[first.row][first.col]) || isObstacle(this.board()[second.row][second.col])) {
      this.message.set('Zuckerstangen sind Hindernisse – tausche zwei Quadrate!');
      return;
    }
    const initialMatches = findMatches(swapped);
    if (initialMatches.length === 0) {
      this.message.set('Da ist noch kein Dreier dabei – versuch es noch einmal!');
      return;
    }

    void this.applause.play();
    this.busy.set(true);
    this.message.set('Toll! Die Quadrate verbinden sich!');
    this.moves.update((moves) => moves + 1);
    this.board.set(swapped);
    await this.wait(120);

    let matches = findMatches(this.board());
    while (matches.length > 0) {
      const hitCanes = findHitCandyCanes(this.board(), matches);
      const caneDamage = damageCandyCanes(this.caneDamage(), hitCanes);
      this.caneDamage.set(caneDamage.damage);
      const cellsToClear = [...matches, ...caneDamage.broken];
      this.clearing.set(cellsToClear.map(({ row, col }) => this.cellKey(row, col)));
      this.score.update((score) => score + matches.length * 10 + caneDamage.broken.length * 30);
      if (caneDamage.broken.length > 0) {
        this.message.set(`Zuckerstange zerbrochen! +${caneDamage.broken.length * 30} Bonuspunkte!`);
      } else if (hitCanes.length > 0) {
        this.message.set('Zuckerstange angeknackst! Noch ein Treffer zum Zerbrechen.');
      }
      await this.wait(600);
      this.board.set(removeMatches(this.board(), cellsToClear));
      this.clearing.set([]);
      await this.wait(80);

      this.falling.set(true);
      this.board.set(collapseAndRefill(this.board()));
      await this.wait(240);
      this.falling.set(false);
      matches = findMatches(this.board());
      if (matches.length > 0) void this.applause.play();
    }

    const targetScore = this.level().targetScore;
    const scoreTargetReached = targetScore !== null && this.score() >= targetScore;
    const allCandyCanesBroken = targetScore === null && this.remainingCandyCaneCells() === 0;
    if (scoreTargetReached || allCandyCanesBroken) {
      this.levelComplete.set(true);
      this.message.set(
        this.levelIndex() === this.levelCount - 1
          ? 'Geschafft! Du hast alle Level abgeschlossen!'
          : `Level ${this.levelIndex() + 1} geschafft! Weiter geht es mit den Zuckerstangen.`,
      );
    } else if (this.level().maxMoves !== null && this.moves() >= this.level().maxMoves!) {
      this.levelFailed.set(true);
      this.message.set(`Keine Züge mehr übrig – Level ${this.levelIndex() + 1} verloren!`);
    } else {
      const noCanesRemain = !this.board().some((row) => row.some(isObstacle));
      if (!hasPossibleMove(this.board())) {
        const shuffled = shuffleBoard(this.board());
        this.board.set(shuffled);
        const caneMessage = noCanesRemain ? ' Alle Zuckerstangen sind zerbrochen!' : '';
        this.message.set(`Das Brett wurde gemischt – such dir einen neuen Zug!${caneMessage}`);
      } else if (noCanesRemain) {
        this.message.set('Alle Zuckerstangen sind zerbrochen! Finde den nächsten Dreier.');
      } else {
        this.message.set('Gut gemacht! Finde den nächsten Dreier.');
      }
    }
    this.busy.set(false);
  }

  private wait(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}
