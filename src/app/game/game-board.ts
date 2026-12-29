import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Applause } from './applause';
import { MusicService } from './music.service';
import {
  areNeighbors,
  Board,
  collapseAndRefill,
  countCandyCanes,
  CraftedBooster,
  createBoard,
  damageCandyCanes,
  findHitCandyCanes,
  findMatches,
  findSpecialMatch,
  hasPossibleMove,
  isObstacle,
  isCandyCane,
  LEVELS,
  OBSTACLE,
  STONE,
  Position,
  removeMatches,
  shuffleBoard,
  swapTiles,
  TILE_NAMES,
} from './board-logic';

type BoosterType = CraftedBooster;
type BoosterInventory = Record<BoosterType, number>;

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
  protected readonly stone = STONE;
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
  protected readonly board = signal<Board>(createBoard(8, 8, Math.random, LEVELS[0].canes, LEVELS[0].stones));
  protected readonly selected = signal<Position | null>(null);
  protected readonly clearing = signal<string[]>([]);
  protected readonly falling = signal(false);
  protected readonly score = signal(0);
  protected readonly moves = signal(0);
  protected readonly busy = signal(false);
  protected readonly applauseOn = signal(true);
  protected readonly boosterMode = signal<BoosterType | null>(null);
  protected readonly boosters = signal<BoosterInventory>({ bomb: 2, propeller: 2, drill: 2 });
  protected readonly musicOn = this.music.on;
  protected readonly musicLoading = this.music.loading;
  protected readonly message = signal('Level 1: Erreiche 500 Punkte! Tausche zwei benachbarte Quadrate.');

  private pointerStart: Position | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.applause.stop());

    const requestedLevel = Number(new URLSearchParams(window.location.search).get('level'));
    if (Number.isInteger(requestedLevel) && requestedLevel >= 1 && requestedLevel <= LEVELS.length) {
      this.startLevel(requestedLevel - 1);
    }
  }

  protected async toggleMusic(): Promise<void> {
    if (!(await this.music.toggle())) {
      this.message.set('Hintergrundmusik wird von diesem Browser nicht unterstützt.');
    }
  }

  protected toggleApplause(): void {
    const enabled = !this.applauseOn();
    this.applauseOn.set(enabled);
    if (!enabled) this.applause.stop();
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

  protected selectBooster(type: BoosterType): void {
    if (this.levelIndex() < 5 || this.busy() || this.levelComplete() || this.levelFailed() || this.boosters()[type] < 1) return;
    this.boosterMode.update((selected) => selected === type ? null : type);
    this.selected.set(null);
    const labels: Record<BoosterType, string> = {
      bomb: 'Bombe ausgewählt – wähle ein Feld.',
      propeller: 'Propeller ausgewählt – wähle ein Zielfeld.',
      drill: 'Bohrer ausgewählt – wähle eine Spalte.',
    };
    this.message.set(this.boosterMode() ? labels[type] : 'Booster abgebrochen.');
  }

  protected boosterCount(type: BoosterType): number {
    return this.boosters()[type];
  }

  protected isBoosterSelected(type: BoosterType): boolean {
    return this.boosterMode() === type;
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
    if (!isCandyCane(board[row][col])) return '';

    const classes = ['candy-cane'];
    if (col === 0 || !isCandyCane(board[row][col - 1])) classes.push('candy-cane-start');
    if (col === board[row].length - 1 || !isCandyCane(board[row][col + 1])) classes.push('candy-cane-end');
    if (this.caneDamage()[this.cellKey(row, col)] > 0) classes.push('candy-cane-cracked');
    return classes.join(' ');
  }

  protected restart(): void {
    this.startLevel(0);
    this.message.set('Level 1: Erreiche 500 Punkte! Tausche zwei benachbarte Quadrate.');
  }

  protected retryLevel(): void {
    if (this.levelFailed()) this.repeatLevel();
  }

  protected repeatLevel(): void {
    if (this.busy()) return;
    this.startLevel(this.levelIndex());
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
    const random = index === 9 ? this.createDeterministicRandom(10) : Math.random;
    let newBoard = createBoard(8, 8, random, level.canes, level.stones);
    // Auch der erste Spielstand muss mindestens einen gültigen Zug anbieten.
    if (!hasPossibleMove(newBoard)) newBoard = shuffleBoard(newBoard, random);
    this.board.set(newBoard);
    this.selected.set(null);
    this.clearing.set([]);
    this.falling.set(false);
    this.score.set(0);
    this.moves.set(0);
    this.busy.set(false);
    this.boosterMode.set(null);
    const startingBoosters = index >= 6 ? 0 : 2;
    const inventory: BoosterInventory = { bomb: startingBoosters, propeller: startingBoosters, drill: startingBoosters };
    if (index === 9) {
      const types: BoosterType[] = ['bomb', 'propeller', 'drill'];
      inventory[types[Math.floor(Math.random() * types.length)]] = 1;
    }
    this.boosters.set(inventory);

    const goal =
      level.targetScore === null
        ? `Level ${index + 1}: Zerbrich alle Zuckerstangen`
        : `Level ${index + 1}: Erreiche ${level.targetScore} Punkte`;
    const hint = index === 4
      ? ' Die Steine bleiben unzerstörbar und bilden eine Mauer.'
      : index === 5
        ? ' Hier entstehen Booster durch Spezial-Matches.'
        : index === 6
          ? ' Keine Start-Booster: Stelle sie zuerst durch Spezial-Matches her.'
          : index === 7
          ? ' Matches erzeugen ein Echo in der anderen Kammer.'
          : index === 8
          ? ' Nach jedem Zug drehen sich die vier Kammern.'
            : index === 9
              ? ' Umspiele die Stein-Festung. Ein zufälliger Booster hilft dir dabei.'
              : '';
    this.message.set(level.maxMoves === null ? `${goal}!${hint}` : `${goal} in höchstens ${level.maxMoves} Zügen!${hint}`);
  }

  private activateCell(cell: Position): void {
    if (this.busy() || this.levelComplete() || this.levelFailed()) return;
    if (this.boosterMode()) {
      void this.useBooster(cell);
      return;
    }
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
    const specialMatch = findSpecialMatch(swapped);
    const initialMatches = this.uniquePositions([...findMatches(swapped), ...(specialMatch?.cells ?? [])]);
    if (initialMatches.length === 0) {
      this.message.set('Da ist noch kein Dreier dabei – versuch es noch einmal!');
      return;
    }

    if (this.applauseOn()) void this.applause.play();
    this.busy.set(true);
    this.message.set('Toll! Die Quadrate verbinden sich!');
    this.moves.update((moves) => moves + 1);
    this.board.set(swapped);
    await this.wait(120);

    await this.resolveMatches(initialMatches, this.levelIndex() >= 5 ? specialMatch?.type : undefined);
    if (this.levelIndex() === 8 && this.remainingCandyCaneCells() > 0) {
      this.rotateChambers();
      await this.wait(240);
      await this.resolveMatches();
    }
    this.finishTurn();
    this.busy.set(false);
  }

  private async useBooster(cell: Position): Promise<void> {
    const type = this.boosterMode();
    if (!type || this.board()[cell.row]?.[cell.col] === undefined) return;

    const sourceCells = this.boosterCells(type, cell);
    const effectCells = this.uniquePositions([...sourceCells, ...this.echoCells(sourceCells)]);
    const board = this.board();
    const directCanes = sourceCells.filter(({ row, col }) => isCandyCane(board[row][col]));
    const hitCanes = this.filterLevelTenGateHits(
      sourceCells,
      [...findHitCandyCanes(board, sourceCells), ...directCanes],
    );
    const caneDamage = damageCandyCanes(this.caneDamage(), hitCanes);
    const cellsToClear = effectCells.filter(({ row, col }) => !isObstacle(board[row][col]));
    cellsToClear.push(...caneDamage.broken);

    this.boosterMode.set(null);
    this.boosters.update((inventory) => ({ ...inventory, [type]: inventory[type] - 1 }));
    this.caneDamage.set(caneDamage.damage);
    this.busy.set(true);
    this.selected.set(null);
    this.clearing.set(cellsToClear.map(({ row, col }) => this.cellKey(row, col)));
    this.score.update((score) => score + cellsToClear.length * 5 + caneDamage.broken.length * 30);
    this.message.set(type === 'bomb' ? 'BOOM! Die Bombe räumt den Bereich frei!' : type === 'propeller'
      ? 'Der Propeller fliegt durch Reihe und Spalte!' : 'Der Bohrer fräst eine ganze Spalte frei!');
    await this.wait(600);
    this.board.set(removeMatches(board, cellsToClear));
    this.clearing.set([]);
    await this.wait(80);
    this.falling.set(true);
    this.board.set(collapseAndRefill(this.board()));
    await this.wait(240);
    this.falling.set(false);
    await this.resolveMatches();
    this.finishTurn();
    this.busy.set(false);
  }

  private boosterCells(type: BoosterType, center: Position): Position[] {
    const cells: Position[] = [];
    const bounds = this.levelIndex() === 8 ? this.chamberBounds(center) : null;
    const add = (row: number, col: number): void => {
      if (bounds && (row < bounds.row || row > bounds.maxRow || col < bounds.col || col > bounds.maxCol)) return;
      if (row >= 0 && row < this.board().length && col >= 0 && col < this.board()[0].length) cells.push({ row, col });
    };
    if (type === 'bomb') {
      for (let row = center.row - 1; row <= center.row + 1; row++) {
        for (let col = center.col - 1; col <= center.col + 1; col++) add(row, col);
      }
    } else if (type === 'propeller') {
      for (let col = bounds?.col ?? 0; col <= (bounds?.maxCol ?? this.board()[0].length - 1); col++) add(center.row, col);
      for (let row = bounds?.row ?? 0; row <= (bounds?.maxRow ?? this.board().length - 1); row++) add(row, center.col);
    } else {
      for (let row = bounds?.row ?? 0; row <= (bounds?.maxRow ?? this.board().length - 1); row++) add(row, center.col);
    }
    return cells;
  }

  private chamberBounds(center: Position): { row: number; col: number; maxRow: number; maxCol: number } {
    return {
      row: center.row < 4 ? 0 : 5,
      maxRow: center.row < 4 ? 2 : 7,
      col: center.col < 4 ? 0 : 5,
      maxCol: center.col < 4 ? 2 : 7,
    };
  }

  private rotateChambers(): void {
    const rotated = this.board().map((row) => row.slice());
    for (const bounds of [
      { row: 0, col: 0, maxRow: 2, maxCol: 2 },
      { row: 0, col: 5, maxRow: 2, maxCol: 7 },
      { row: 5, col: 0, maxRow: 7, maxCol: 2 },
      { row: 5, col: 5, maxRow: 7, maxCol: 7 },
    ]) {
      const positions: Position[] = [];
      for (let row = bounds.row; row <= bounds.maxRow; row++) {
        for (let col = bounds.col; col <= bounds.maxCol; col++) {
          if (!isObstacle(this.board()[row][col])) positions.push({ row, col });
        }
      }
      const values = positions.map(({ row, col }) => this.board()[row][col]);
      positions.forEach(({ row, col }, index) => {
        rotated[row][col] = values[(index + 1) % values.length];
      });
    }
    this.board.set(rotated);
  }

  private async resolveMatches(firstMatches: Position[] = [], craftedBooster?: CraftedBooster): Promise<void> {
    let matches = firstMatches.length > 0 ? firstMatches : findMatches(this.board());
    if (craftedBooster) {
      this.boosters.update((inventory) => ({ ...inventory, [craftedBooster]: inventory[craftedBooster] + 1 }));
      const labels: Record<CraftedBooster, string> = {
        bomb: 'Bombe hergestellt! +1 Booster',
        propeller: 'Propeller hergestellt! +1 Booster',
        drill: 'Bohrer hergestellt! +1 Booster',
      };
      this.message.set(labels[craftedBooster]);
    }
    while (matches.length > 0) {
      const hitCanes = this.filterLevelTenGateHits(matches, findHitCandyCanes(this.board(), matches));
      const caneDamage = damageCandyCanes(this.caneDamage(), hitCanes);
      this.caneDamage.set(caneDamage.damage);
      const echoMatches = this.echoCells(matches).filter(({ row, col }) => !isObstacle(this.board()[row][col]));
      const cellsToClear = this.uniquePositions([...matches, ...echoMatches, ...caneDamage.broken]);
      this.clearing.set(cellsToClear.map(({ row, col }) => this.cellKey(row, col)));
      this.score.update((score) => score + (matches.length + echoMatches.length) * 10 + caneDamage.broken.length * 30);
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
      if (matches.length > 0 && this.applauseOn()) void this.applause.play();
    }
  }

  private finishTurn(): void {
    const targetScore = this.level().targetScore;
    const scoreTargetReached = targetScore !== null && this.score() >= targetScore;
    const allCandyCanesBroken = targetScore === null && this.remainingCandyCaneCells() === 0;
    if (scoreTargetReached || allCandyCanesBroken) {
      this.levelComplete.set(true);
      this.message.set(this.levelIndex() === this.levelCount - 1
        ? 'Geschafft! Du hast alle Level abgeschlossen!'
        : `Level ${this.levelIndex() + 1} geschafft! Weiter geht es mit den Zuckerstangen.`);
    } else if (this.level().maxMoves !== null && this.moves() >= this.level().maxMoves!) {
      this.levelFailed.set(true);
      this.message.set(`Keine Züge mehr übrig – Level ${this.levelIndex() + 1} verloren!`);
    } else {
      const noCanesRemain = !this.board().some((row) => row.some(isObstacle));
      if (!hasPossibleMove(this.board())) {
        const random = this.levelIndex() === 9
          ? this.createDeterministicRandom(10 + this.moves())
          : Math.random;
        this.board.set(shuffleBoard(this.board(), random));
        this.message.set('Das Brett wurde gemischt – such dir einen neuen Zug!');
      } else if (noCanesRemain) {
        this.message.set('Alle Zuckerstangen sind zerbrochen! Finde den nächsten Dreier.');
      } else {
        this.message.set('Gut gemacht! Finde den nächsten Dreier.');
      }
    }
  }

  private createDeterministicRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 0x100000000;
    };
  }

  private echoCells(cells: Position[]): Position[] {
    if (this.levelIndex() !== 7) return [];
    return cells.map(({ row, col }) => ({ row, col: this.board()[0].length - 1 - col }));
  }

  private filterLevelTenGateHits(sourceCells: Position[], hitCanes: Position[]): Position[] {
    if (this.levelIndex() !== 9) return hitCanes;
    const openings = [{ row: 1, col: 2 }, { row: 1, col: 5 }, { row: 5, col: 1 }, { row: 5, col: 6 }];
    return hitCanes.filter((cane) => openings.some((opening) =>
      areNeighbors(opening, cane) && sourceCells.some((cell) => cell.row === opening.row && cell.col === opening.col),
    ));
  }

  private uniquePositions(positions: Position[]): Position[] {
    const seen = new Set<string>();
    return positions.filter((position) => {
      const key = this.cellKey(position.row, position.col);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private wait(milliseconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }
}
