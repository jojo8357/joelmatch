import { describe, expect, it } from 'vitest';
import {
  Board,
  collapseAndRefill,
  countCandyCanes,
  createBoard,
  damageCandyCanes,
  findHitCandyCanes,
  findMatches,
  findSpecialMatch,
  ensurePossibleMove,
  hasPossibleMove,
  isObstacle,
  LEVELS,
  OBSTACLE,
  STONE,
  removeMatches,
  shuffleBoard,
  swapTiles,
} from './board-logic';

describe('board logic', () => {
  it('creates a board without ready-made matches', () => {
    const board = createBoard(8, 8, () => 0);

    expect(board).toHaveLength(8);
    expect(board.every((row) => row.length === 8)).toBe(true);
    expect(findMatches(board)).toEqual([]);
    expect(board[4]).toEqual(Array(8).fill(OBSTACLE));
  });

  it('starts level one without candy canes and adds them in level two', () => {
    const firstLevelBoard = createBoard(8, 8, () => 0, LEVELS[0].canes);
    const secondLevelBoard = createBoard(8, 8, () => 0, LEVELS[1].canes);

    expect(LEVELS[0].targetScore).toBe(500);
    expect(LEVELS[1].targetScore).toBeNull();
    expect(LEVELS[0].maxMoves).toBeNull();
    expect(LEVELS[1].maxMoves).toBe(10);
    expect(LEVELS[2].targetScore).toBeNull();
    expect(LEVELS[2].maxMoves).toBe(10);
    expect(countCandyCanes(createBoard(8, 8, () => 0, LEVELS[2].canes))).toBe(28);
    expect(LEVELS[3].targetScore).toBe(500);
    expect(LEVELS[3].stones).toHaveLength(10);
    expect(LEVELS[4].targetScore).toBeNull();
    expect(LEVELS[4].maxMoves).toBe(10);
    expect(LEVELS[4].stones).toHaveLength(8);
    expect(countCandyCanes(createBoard(8, 8, () => 0, LEVELS[4].canes, LEVELS[4].stones))).toBe(13);
    expect(LEVELS[5].maxMoves).toBe(2);
    expect(LEVELS[5].stones).toHaveLength(16);
    expect(countCandyCanes(createBoard(8, 8, () => 0, LEVELS[5].canes, LEVELS[5].stones))).toBe(14);
    expect(LEVELS[6].maxMoves).toBe(10);
    expect(LEVELS[6].stones).toHaveLength(12);
    expect(LEVELS[7].maxMoves).toBe(10);
    expect(LEVELS[7].stones).toHaveLength(16);
    expect(LEVELS[8].maxMoves).toBe(11);
    expect(LEVELS[8].stones).toHaveLength(28);
    expect(LEVELS[9].maxMoves).toBe(7);
    expect(LEVELS[9].stones).toHaveLength(28);
    expect(countCandyCanes(createBoard(8, 8, () => 0, LEVELS[9].canes, LEVELS[9].stones))).toBe(4);
    expect(firstLevelBoard.flat().filter((tile) => tile === OBSTACLE)).toHaveLength(0);
    expect(countCandyCanes(secondLevelBoard)).toBe(32);
    expect(secondLevelBoard.slice(4).every((row) => row.every((tile) => tile === OBSTACLE))).toBe(true);
  });

  it('finds horizontal and vertical matches only once', () => {
    const board: Board = [
      ['rot', 'gelb', 'blau', 'gelb'],
      ['gruen', 'blau', 'blau', 'blau'],
      ['gelb', 'rot', 'blau', 'gruen'],
      ['gruen', 'gelb', 'gruen', 'rot'],
    ];

    expect(findMatches(board)).toHaveLength(5);
    expect(removeMatches(board, findMatches(board))).toEqual([
      ['rot', 'gelb', null, 'gelb'],
      ['gruen', null, null, null],
      ['gelb', 'rot', null, 'gruen'],
      ['gruen', 'gelb', 'gruen', 'rot'],
    ]);
  });

  it('recognizes the three booster crafting patterns', () => {
    const fourRow: Board = [
      ['rot', 'rot', 'rot', 'rot'],
      ['gelb', 'blau', 'gruen', 'gelb'],
      ['blau', 'gruen', 'gelb', 'blau'],
      ['gruen', 'gelb', 'blau', 'gruen'],
    ];
    const square: Board = [
      ['rot', 'rot', 'blau', 'gelb'],
      ['rot', 'rot', 'gelb', 'blau'],
      ['blau', 'gelb', 'gruen', 'gruen'],
      ['gelb', 'blau', 'gruen', 'gelb'],
    ];
    const double: Board = [
      ['gelb', 'rot', 'blau', 'gruen'],
      ['rot', 'rot', 'rot', 'gelb'],
      ['blau', 'rot', 'gruen', 'blau'],
      ['gruen', 'gelb', 'blau', 'gelb'],
    ];

    expect(findSpecialMatch(fourRow)?.type).toBe('bomb');
    expect(findSpecialMatch(square)?.type).toBe('propeller');
    expect(findSpecialMatch(double)?.type).toBe('drill');
  });

  it('lets tiles fall down and fills empty spaces', () => {
    const board: Board = [
      [null, 'rot'],
      ['blau', null],
      ['gruen', 'gelb'],
    ];

    expect(collapseAndRefill(board, () => 0)).toEqual([
      ['gelb', 'gelb'],
      ['blau', 'rot'],
      ['gruen', 'gelb'],
    ]);
  });

  it('keeps candy canes in place while tiles fall on either side', () => {
    const board: Board = [
      [null],
      ['blau'],
      [OBSTACLE],
      [null],
      ['gruen'],
    ];

    expect(collapseAndRefill(board, () => 0)).toEqual([
      ['gelb'],
      ['blau'],
      [OBSTACLE],
      ['gelb'],
      ['gruen'],
    ]);
  });

  it('does not count candy canes as matches', () => {
    const board: Board = [['gelb', 'gelb', OBSTACLE, 'gelb']];

    expect(findMatches(board)).toEqual([]);
  });

  it('keeps stone blocks as indestructible obstacles', () => {
    const board = createBoard(2, 2, () => 0, [], [{ row: 0, col: 1 }]);

    expect(board[0][1]).toBe(STONE);
    expect(isObstacle(board[0][1])).toBe(true);
    expect(countCandyCanes(board)).toBe(0);
  });

  it('finds and clears an entire horizontal candy cane next to a match', () => {
    const board: Board = [
      ['rot', 'rot', 'rot', 'blau'],
      [OBSTACLE, OBSTACLE, OBSTACLE, 'gelb'],
      ['gelb', 'blau', 'gruen', 'rot'],
    ];

    expect(findHitCandyCanes(board, findMatches(board))).toEqual([
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
    ]);
  });

  it('takes two matches to break a whole candy cane row', () => {
    const caneCells = Array.from({ length: 8 }, (_, col) => ({ row: 4, col }));
    const firstHit = damageCandyCanes({}, caneCells);
    const secondHit = damageCandyCanes(firstHit.damage, caneCells);

    expect(firstHit.broken).toEqual([]);
    expect(Object.values(firstHit.damage)).toEqual(Array(8).fill(1));
    expect(secondHit.broken).toEqual(caneCells);
  });

  it('does not allow a possible move by swapping through a candy cane', () => {
    const board: Board = [['gelb', 'gelb', OBSTACLE, 'gelb']];

    expect(hasPossibleMove(board)).toBe(false);
  });

  it('repairs a board without a move with a guaranteed playable pattern', () => {
    const board: Board = [
      ['rot', 'blau', 'gruen'],
      ['gruen', 'rot', 'blau'],
    ];

    expect(hasPossibleMove(board)).toBe(false);
    expect(hasPossibleMove(ensurePossibleMove(board))).toBe(true);
  });

  it('keeps remaining candy canes in place when the board is mixed', () => {
    const board: Board = [
      ['gelb', 'rot', 'blau', 'gruen'],
      [OBSTACLE, OBSTACLE, 'gelb', 'rot'],
      ['blau', 'gruen', 'rot', 'gelb'],
      ['rot', 'blau', 'gruen', 'gelb'],
    ];

    const shuffled = shuffleBoard(board, () => 0);

    expect(shuffled[1].slice(0, 2)).toEqual([OBSTACLE, OBSTACLE]);
    expect(shuffled.flat().filter((tile) => tile === OBSTACLE)).toHaveLength(2);
  });

  it('swaps two tiles without changing the original board', () => {
    const board: Board = [['blau', 'gruen']];

    expect(swapTiles(board, { row: 0, col: 0 }, { row: 0, col: 1 })).toEqual([
      ['gruen', 'blau'],
    ]);
    expect(board).toEqual([['blau', 'gruen']]);
  });
});
