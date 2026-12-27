import { describe, expect, it } from 'vitest';
import {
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
    expect(LEVELS[1].maxMoves).toBe(15);
    expect(LEVELS[2].targetScore).toBeNull();
    expect(LEVELS[2].maxMoves).toBe(20);
    expect(countCandyCanes(createBoard(8, 8, () => 0, LEVELS[2].canes))).toBe(28);
    expect(LEVELS[3].targetScore).toBe(500);
    expect(LEVELS[3].stones).toHaveLength(10);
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
