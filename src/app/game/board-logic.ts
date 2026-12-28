export const TILE_TYPES = ['gelb', 'rot', 'blau', 'gruen'] as const;
export const OBSTACLE = 'zuckerstange' as const;
export const STONE = 'stein' as const;
export const CANE_HITS_NEEDED = 2;
export type ColorTile = (typeof TILE_TYPES)[number];

export interface CandyCane {
  row: number;
  col: number;
  length: number;
}

export const CANDY_CANES: CandyCane[] = [
  { row: 4, col: 0, length: 8 },
  { row: 5, col: 0, length: 8 },
  { row: 6, col: 0, length: 8 },
  { row: 7, col: 0, length: 8 },
];

export const DOUBLE_CROSSES: CandyCane[] = [
  { row: 0, col: 3, length: 2 },
  { row: 1, col: 3, length: 2 },
  { row: 2, col: 3, length: 2 },
  { row: 3, col: 0, length: 8 },
  { row: 4, col: 0, length: 8 },
  { row: 5, col: 3, length: 2 },
  { row: 6, col: 3, length: 2 },
  { row: 7, col: 3, length: 2 },
];

export const STONE_BLOCKS: Position[] = [
  { row: 0, col: 1 },
  { row: 0, col: 6 },
  { row: 1, col: 3 },
  { row: 2, col: 1 },
  { row: 2, col: 6 },
  { row: 3, col: 3 },
  { row: 4, col: 1 },
  { row: 5, col: 6 },
  { row: 6, col: 2 },
  { row: 7, col: 5 },
];

// Eine dauerhafte, versetzte Steinmauer: Die Zuckerstangen liegen in den
// offenen Bereichen wie Schleusen und müssen nacheinander geöffnet werden.
export const STONE_GATE_STONES: Position[] = [
  { row: 0, col: 3 },
  { row: 1, col: 3 },
  { row: 2, col: 3 },
  { row: 3, col: 4 },
  { row: 4, col: 4 },
  { row: 5, col: 4 },
  { row: 6, col: 3 },
  { row: 7, col: 3 },
];

export const STONE_GATE_CANES: CandyCane[] = [
  { row: 1, col: 4, length: 3 },
  { row: 3, col: 0, length: 4 },
  { row: 5, col: 5, length: 3 },
  { row: 7, col: 0, length: 3 },
];

// Level 6: Zwei Steinflanken bilden enge Korridore, in denen die Booster
// besonders wertvoll sind.
export const BOOSTER_ARENA_STONES: Position[] = [
  { row: 0, col: 2 }, { row: 0, col: 5 },
  { row: 1, col: 2 }, { row: 1, col: 5 },
  { row: 2, col: 2 }, { row: 2, col: 5 },
  { row: 3, col: 3 }, { row: 3, col: 4 },
  { row: 4, col: 3 }, { row: 4, col: 4 },
  { row: 5, col: 3 }, { row: 5, col: 4 },
  { row: 6, col: 2 }, { row: 6, col: 5 },
  { row: 7, col: 2 }, { row: 7, col: 5 },
];

export const BOOSTER_ARENA_CANES: CandyCane[] = [
  { row: 1, col: 0, length: 2 },
  { row: 1, col: 6, length: 2 },
  { row: 4, col: 0, length: 3 },
  { row: 4, col: 5, length: 3 },
  { row: 6, col: 0, length: 2 },
  { row: 6, col: 6, length: 2 },
];

export const BOOSTER_WORKSHOP_STONES: Position[] = [
  { row: 0, col: 1 }, { row: 0, col: 6 }, { row: 1, col: 1 }, { row: 1, col: 6 },
  { row: 2, col: 3 }, { row: 2, col: 4 }, { row: 5, col: 3 }, { row: 5, col: 4 },
  { row: 6, col: 1 }, { row: 6, col: 6 }, { row: 7, col: 1 }, { row: 7, col: 6 },
];

export const BOOSTER_WORKSHOP_CANES: CandyCane[] = [
  { row: 2, col: 0, length: 3 }, { row: 2, col: 5, length: 3 },
  { row: 5, col: 0, length: 3 }, { row: 5, col: 5, length: 3 },
];

export const ECHO_LABYRINTH_STONES: Position[] = Array.from({ length: 8 }, (_, row) => [
  { row, col: 3 }, { row, col: 4 },
]).flat();

export const ECHO_LABYRINTH_CANES: CandyCane[] = [
  { row: 1, col: 0, length: 3 }, { row: 1, col: 5, length: 3 },
  { row: 5, col: 0, length: 3 }, { row: 5, col: 5, length: 3 },
];

export const STONE_CAROUSEL_STONES: Position[] = [
  ...Array.from({ length: 8 }, (_, row) => [{ row, col: 3 }, { row, col: 4 }]).flat(),
  ...[3, 4].flatMap((row) => [0, 1, 2, 5, 6, 7].map((col) => ({ row, col }))),
];

export const STONE_CAROUSEL_CANES: CandyCane[] = [
  { row: 1, col: 0, length: 2 }, { row: 1, col: 6, length: 2 },
  { row: 6, col: 0, length: 2 }, { row: 6, col: 6, length: 2 },
];

// Level 10: eine zentrale, unzerstörbare Stein-Festung. Die vier Seiten sind
// bewusst offen, damit Matches rund um den Innenhof geplant werden können.
export const STONE_SEAL_STONES: Position[] = [
  { row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 1, col: 0 }, { row: 2, col: 0 }, { row: 2, col: 1 }, { row: 2, col: 2 },
  { row: 0, col: 5 }, { row: 0, col: 6 }, { row: 0, col: 7 }, { row: 1, col: 7 }, { row: 2, col: 5 }, { row: 2, col: 6 }, { row: 2, col: 7 },
  { row: 5, col: 0 }, { row: 5, col: 2 }, { row: 6, col: 0 }, { row: 6, col: 2 }, { row: 7, col: 0 }, { row: 7, col: 1 }, { row: 7, col: 2 },
  { row: 5, col: 5 }, { row: 5, col: 7 }, { row: 6, col: 5 }, { row: 6, col: 7 }, { row: 7, col: 5 }, { row: 7, col: 6 }, { row: 7, col: 7 },
];

export const STONE_SEAL_CANES: CandyCane[] = [
  { row: 1, col: 1, length: 1 }, { row: 1, col: 6, length: 1 },
  { row: 6, col: 1, length: 1 }, { row: 6, col: 6, length: 1 },
];

export interface LevelConfig {
  targetScore: number | null;
  canes: CandyCane[];
  stones: Position[];
  // Wie viele Zuege man hoechstens hat (null = unbegrenzt)
  maxMoves: number | null;
}

export const LEVELS: LevelConfig[] = [
  { targetScore: 500, canes: [], stones: [], maxMoves: null },
  { targetScore: null, canes: CANDY_CANES, stones: [], maxMoves: 10 },
  { targetScore: null, canes: DOUBLE_CROSSES, stones: [], maxMoves: 10 },
  { targetScore: 500, canes: [], stones: STONE_BLOCKS, maxMoves: null },
  { targetScore: null, canes: STONE_GATE_CANES, stones: STONE_GATE_STONES, maxMoves: 10 },
  { targetScore: null, canes: BOOSTER_ARENA_CANES, stones: BOOSTER_ARENA_STONES, maxMoves: 2 },
  { targetScore: null, canes: BOOSTER_WORKSHOP_CANES, stones: BOOSTER_WORKSHOP_STONES, maxMoves: 10 },
  { targetScore: null, canes: ECHO_LABYRINTH_CANES, stones: ECHO_LABYRINTH_STONES, maxMoves: 10 },
  { targetScore: null, canes: STONE_CAROUSEL_CANES, stones: STONE_CAROUSEL_STONES, maxMoves: 11 },
  { targetScore: null, canes: STONE_SEAL_CANES, stones: STONE_SEAL_STONES, maxMoves: 7 },
];

export const TILE_NAMES: Record<ColorTile | typeof OBSTACLE | typeof STONE, string> = {
  gelb: 'Gelbes Quadrat',
  rot: 'Rotes Quadrat',
  blau: 'Blaues Quadrat',
  gruen: 'Grünes Quadrat',
  [OBSTACLE]: 'Zuckerstange',
  [STONE]: 'Steinblock',
};

export type Tile = ColorTile | typeof OBSTACLE | typeof STONE | null;
export type Board = Tile[][];

export type CraftedBooster = 'bomb' | 'propeller' | 'drill';

export interface SpecialMatch {
  type: CraftedBooster;
  cells: Position[];
}

export interface Position {
  row: number;
  col: number;
}

export function createBoard(
  rows = 8,
  columns = 8,
  random: () => number = Math.random,
  canes: CandyCane[] = CANDY_CANES,
  stones: Position[] = [],
): Board {
  const board: Board = Array.from({ length: rows }, () => Array<Tile>(columns).fill(null));

  for (const { row, col, length } of canes) {
    if (!Number.isInteger(row) || !Number.isInteger(col) || !Number.isInteger(length) || length < 1) continue;
    if (row < 0 || row >= rows) continue;
    for (let offset = 0; offset < length; offset++) {
      const caneCol = col + offset;
      if (caneCol >= 0 && caneCol < columns) board[row][caneCol] = OBSTACLE;
    }
  }

  for (const { row, col } of stones) {
    if (row >= 0 && row < rows && col >= 0 && col < columns && board[row][col] === null) {
      board[row][col] = STONE;
    }
  }

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      if (isObstacle(board[row][col])) continue;
      const choices = TILE_TYPES.filter((tile) => {
        const makesHorizontalMatch =
          col >= 2 && board[row][col - 1] === tile && board[row][col - 2] === tile;
        const makesVerticalMatch =
          row >= 2 && board[row - 1][col] === tile && board[row - 2][col] === tile;
        return !makesHorizontalMatch && !makesVerticalMatch;
      });
      board[row][col] = choices[randomIndex(choices.length, random)];
    }
  }

  return board;
}

export function areNeighbors(first: Position, second: Position): boolean {
  return Math.abs(first.row - second.row) + Math.abs(first.col - second.col) === 1;
}

export function swapTiles(board: Board, first: Position, second: Position): Board {
  const swapped = board.map((row) => row.slice());
  const firstTile = swapped[first.row][first.col];
  swapped[first.row][first.col] = swapped[second.row][second.col];
  swapped[second.row][second.col] = firstTile;
  return swapped;
}

export function findMatches(board: Board): Position[] {
  const rows = board.length;
  const columns = board[0]?.length ?? 0;
  const matched = new Set<number>();

  for (let row = 0; row < rows; row++) {
    let start = 0;
    while (start < columns) {
      const tile = board[row][start];
      let end = start + 1;
      while (tile !== null && !isObstacle(tile) && end < columns && board[row][end] === tile) end++;
      if (tile !== null && !isObstacle(tile) && end - start >= 3) {
        for (let col = start; col < end; col++) matched.add(row * columns + col);
      }
      start = end;
    }
  }

  for (let col = 0; col < columns; col++) {
    let start = 0;
    while (start < rows) {
      const tile = board[start][col];
      let end = start + 1;
      while (tile !== null && !isObstacle(tile) && end < rows && board[end][col] === tile) end++;
      if (tile !== null && !isObstacle(tile) && end - start >= 3) {
        for (let row = start; row < end; row++) matched.add(row * columns + col);
      }
      start = end;
    }
  }

  return [...matched].map((cell) => ({
    row: Math.floor(cell / columns),
    col: cell % columns,
  }));
}

/** Erkennt die drei besonderen Match-Muster, aus denen Booster entstehen. */
export function findSpecialMatch(board: Board): SpecialMatch | null {
  const rows = board.length;
  const columns = board[0]?.length ?? 0;

  // Kreuz bzw. T: zwei Dreierreihen treffen sich in einem Stein.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const tile = board[row][col];
      if (!isColorTile(tile)) continue;
      if (lineLength(board, row, col, 0, 1) >= 3 && lineLength(board, row, col, 1, 0) >= 3) {
        return { type: 'drill', cells: findMatches(board) };
      }
    }
  }

  // Vier gleiche Steine in einer Reihe erzeugen eine Bombe.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const tile = board[row][col];
      if (!isColorTile(tile)) continue;
      if (lineLength(board, row, col, 0, 1) >= 4 || lineLength(board, row, col, 1, 0) >= 4) {
        return { type: 'bomb', cells: findMatches(board) };
      }
    }
  }

  // Ein 2x2-Quadrat ist selbst ein gültiges Match, auch ohne Dreierreihe.
  for (let row = 0; row < rows - 1; row++) {
    for (let col = 0; col < columns - 1; col++) {
      const tile = board[row][col];
      if (isColorTile(tile) && board[row][col + 1] === tile && board[row + 1][col] === tile && board[row + 1][col + 1] === tile) {
        return {
          type: 'propeller',
          cells: [
            { row, col },
            { row, col: col + 1 },
            { row: row + 1, col },
            { row: row + 1, col: col + 1 },
          ],
        };
      }
    }
  }

  return null;
}

export function removeMatches(board: Board, matches: Position[]): Board {
  const cleared = board.map((row) => row.slice());
  for (const { row, col } of matches) cleared[row][col] = null;
  return cleared;
}

export function collapseAndRefill(
  board: Board,
  random: () => number = Math.random,
): Board {
  const rows = board.length;
  const columns = board[0]?.length ?? 0;
  const fallen: Board = Array.from({ length: rows }, () => Array<Tile>(columns).fill(null));

  for (let col = 0; col < columns; col++) {
    let segmentStart = 0;
    while (segmentStart < rows) {
      if (isObstacle(board[segmentStart][col])) {
        fallen[segmentStart][col] = board[segmentStart][col];
        segmentStart++;
        continue;
      }

      let segmentEnd = segmentStart;
      while (segmentEnd < rows && !isObstacle(board[segmentEnd][col])) segmentEnd++;

      const kept: ColorTile[] = [];
      for (let row = segmentEnd - 1; row >= segmentStart; row--) {
        const tile = board[row][col];
        if (tile !== null && !isObstacle(tile)) kept.push(tile);
      }

      let keptIndex = 0;
      for (let row = segmentEnd - 1; row >= segmentStart; row--) {
        fallen[row][col] = kept[keptIndex++] ?? TILE_TYPES[randomIndex(TILE_TYPES.length, random)];
      }
      segmentStart = segmentEnd;
    }
  }

  return fallen;
}

export function findHitCandyCanes(board: Board, matches: Position[]): Position[] {
  const rows = board.length;
  const columns = board[0]?.length ?? 0;
  const hitCells = new Set<number>();

  for (const { row, col } of matches) {
    for (const neighbor of [
      { row: row - 1, col },
      { row: row + 1, col },
      { row, col: col - 1 },
      { row, col: col + 1 },
    ]) {
      if (
        neighbor.row < 0 || neighbor.row >= rows || neighbor.col < 0 || neighbor.col >= columns ||
        !isCandyCane(board[neighbor.row][neighbor.col])
      ) continue;

      let start = neighbor.col;
      let end = neighbor.col;
      while (start > 0 && isCandyCane(board[neighbor.row][start - 1])) start--;
      while (end + 1 < columns && isCandyCane(board[neighbor.row][end + 1])) end++;
      for (let caneCol = start; caneCol <= end; caneCol++) {
        hitCells.add(neighbor.row * columns + caneCol);
      }
    }
  }

  return [...hitCells].sort((first, second) => first - second).map((cell) => ({
    row: Math.floor(cell / columns),
    col: cell % columns,
  }));
}

export function damageCandyCanes(
  damage: Record<string, number>,
  hitCanes: Position[],
): { damage: Record<string, number>; broken: Position[] } {
  const updatedDamage = { ...damage };
  const broken: Position[] = [];
  const seen = new Set<string>();

  for (const cell of hitCanes) {
    const key = `${cell.row},${cell.col}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const hits = (updatedDamage[key] ?? 0) + 1;
    if (hits >= CANE_HITS_NEEDED) {
      delete updatedDamage[key];
      broken.push(cell);
    } else {
      updatedDamage[key] = hits;
    }
  }

  return { damage: updatedDamage, broken };
}

export function countCandyCanes(board: Board): number {
  return board.flat().filter(isCandyCane).length;
}

export function isCandyCane(tile: Tile): tile is typeof OBSTACLE {
  return tile === OBSTACLE;
}

export function isObstacle(tile: Tile): tile is typeof OBSTACLE | typeof STONE {
  return tile === OBSTACLE || tile === STONE;
}

export function hasPossibleMove(board: Board): boolean {
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < (board[row]?.length ?? 0); col++) {
      if (isObstacle(board[row][col])) continue;
      const here = { row, col };
      for (const neighbor of [{ row, col: col + 1 }, { row: row + 1, col }]) {
        if (neighbor.row >= board.length || neighbor.col >= (board[row]?.length ?? 0)) continue;
        if (isObstacle(board[neighbor.row][neighbor.col])) continue;
        if (findMatches(swapTiles(board, here, neighbor)).length > 0) return true;
      }
    }
  }
  return false;
}

/** Stellt im Notfall ein konkretes Dreier-Zugmuster in einen freien Bereich. */
export function ensurePossibleMove(board: Board): Board {
  if (hasPossibleMove(board)) return board;

  const repaired = board.map((row) => row.slice());
  for (let row = 0; row < repaired.length - 1; row++) {
    for (let col = 0; col < (repaired[row]?.length ?? 0) - 2; col++) {
      const positions = [
        { row, col },
        { row, col: col + 1 },
        { row, col: col + 2 },
        { row: row + 1, col: col + 2 },
      ];
      if (positions.every(({ row: positionRow, col: positionCol }) => !isObstacle(repaired[positionRow][positionCol]))) {
        repaired[row][col] = 'rot';
        repaired[row][col + 1] = 'rot';
        repaired[row][col + 2] = 'blau';
        repaired[row + 1][col + 2] = 'rot';
        return repaired;
      }
    }
  }

  return repaired;
}

export function shuffleBoard(board: Board, random: () => number = Math.random): Board {
  const rows = board.length;
  const columns = board[0]?.length ?? 0;
  const canes: CandyCane[] = [];
  const stones: Position[] = [];

  for (let row = 0; row < rows; row++) {
    let col = 0;
    while (col < columns) {
      if (board[row][col] === STONE) {
        stones.push({ row, col });
        col++;
        continue;
      }
      if (!isCandyCane(board[row][col])) {
        col++;
        continue;
      }
      const start = col;
      while (col < columns && isCandyCane(board[row][col])) col++;
      canes.push({ row, col: start, length: col - start });
    }
  }

  let shuffled = board;
  for (let attempt = 0; attempt < 100; attempt++) {
    shuffled = createBoard(rows, columns, random, canes, stones);
    if (hasPossibleMove(shuffled)) return shuffled;
  }
  return ensurePossibleMove(shuffled);
}

function randomIndex(length: number, random: () => number): number {
  return Math.min(Math.floor(random() * length), length - 1);
}

function isColorTile(tile: Tile): tile is ColorTile {
  return tile !== null && (TILE_TYPES as readonly string[]).includes(tile);
}

function lineLength(board: Board, row: number, col: number, rowStep: number, colStep: number): number {
  const tile = board[row][col];
  if (!isColorTile(tile)) return 0;
  let length = 1;
  for (const direction of [-1, 1]) {
    let nextRow = row + rowStep * direction;
    let nextCol = col + colStep * direction;
    while (nextRow >= 0 && nextRow < board.length && nextCol >= 0 && nextCol < board[0].length && board[nextRow][nextCol] === tile) {
      length++;
      nextRow += rowStep * direction;
      nextCol += colStep * direction;
    }
  }
  return length;
}
