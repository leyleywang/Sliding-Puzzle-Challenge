import { BLOCK_TYPES, CELL_TYPES } from './constants.js';

class Level {
    constructor(id, name, grid, blocks, start, end, optimalMoves, description = '') {
        this.id = id;
        this.name = name;
        this.grid = grid;
        this.blocks = blocks;
        this.start = start;
        this.end = end;
        this.optimalMoves = optimalMoves;
        this.description = description;
    }
}

const createEmptyGrid = (cols, rows) => {
    const grid = [];
    for (let y = 0; y < rows; y++) {
        grid[y] = [];
        for (let x = 0; x < cols; x++) {
            grid[y][x] = CELL_TYPES.EMPTY;
        }
    }
    return grid;
};

export const LEVELS = [
    new Level(
        1,
        '初识通道',
        (() => {
            const grid = createEmptyGrid(6, 6);
            grid[2][0] = CELL_TYPES.START;
            grid[2][5] = CELL_TYPES.END;
            for (let x = 0; x < 6; x++) {
                if (x !== 2 && x !== 3) {
                    grid[0][x] = CELL_TYPES.WALL;
                    grid[5][x] = CELL_TYPES.WALL;
                }
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 1, y: 2 }
        ],
        { x: 0, y: 2 },
        { x: 5, y: 2 },
        0,
        '将水平长条方块移动到合适位置，连接起点和终点'
    ),

    new Level(
        2,
        '双方向选择',
        (() => {
            const grid = createEmptyGrid(6, 6);
            grid[0][0] = CELL_TYPES.START;
            grid[5][5] = CELL_TYPES.END;
            grid[1][2] = CELL_TYPES.WALL;
            grid[2][2] = CELL_TYPES.WALL;
            grid[3][3] = CELL_TYPES.WALL;
            grid[4][3] = CELL_TYPES.WALL;
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 0, y: 1 },
            { type: BLOCK_TYPES.VERTICAL_BAR, x: 3, y: 2 }
        ],
        { x: 0, y: 0 },
        { x: 5, y: 5 },
        2,
        '合理利用两个方块，连接对角起点和终点'
    ),

    new Level(
        3,
        'L形挑战',
        (() => {
            const grid = createEmptyGrid(6, 6);
            grid[0][2] = CELL_TYPES.START;
            grid[5][3] = CELL_TYPES.END;
            for (let y = 0; y < 6; y++) {
                if (y !== 2 && y !== 3) {
                    grid[y][2] = CELL_TYPES.WALL;
                    grid[y][3] = CELL_TYPES.WALL;
                }
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.L_SHAPE, x: 0, y: 0 },
            { type: BLOCK_TYPES.L_SHAPE_ROTATED, x: 4, y: 0 }
        ],
        { x: 2, y: 0 },
        { x: 3, y: 5 },
        3,
        '使用L形方块连接垂直通道'
    ),

    new Level(
        4,
        '冰面初试',
        (() => {
            const grid = createEmptyGrid(7, 6);
            grid[0][0] = CELL_TYPES.START;
            grid[0][6] = CELL_TYPES.END;
            for (let x = 1; x < 6; x++) {
                grid[0][x] = CELL_TYPES.ICE;
            }
            grid[1][3] = CELL_TYPES.WALL;
            grid[2][3] = CELL_TYPES.WALL;
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.SQUARE, x: 2, y: 1 },
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 0, y: 3 }
        ],
        { x: 0, y: 0 },
        { x: 6, y: 0 },
        2,
        '冰面会让能量球一直滑动，需要方块阻挡'
    ),

    new Level(
        5,
        '传送门初体验',
        (() => {
            const grid = createEmptyGrid(7, 6);
            grid[0][0] = CELL_TYPES.START;
            grid[5][6] = CELL_TYPES.END;
            grid[2][2] = CELL_TYPES.PORTAL_A;
            grid[3][5] = CELL_TYPES.PORTAL_B;
            for (let y = 0; y < 6; y++) {
                grid[y][3] = CELL_TYPES.WALL;
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.VERTICAL_BAR, x: 0, y: 1 },
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 4, y: 3 }
        ],
        { x: 0, y: 0 },
        { x: 6, y: 5 },
        2,
        '传送门可以瞬间传送能量球到配对的位置'
    ),

    new Level(
        6,
        '单向通行',
        (() => {
            const grid = createEmptyGrid(7, 6);
            grid[0][0] = CELL_TYPES.START;
            grid[5][6] = CELL_TYPES.END;
            grid[2][3] = CELL_TYPES.ONE_WAY_RIGHT;
            grid[3][4] = CELL_TYPES.ONE_WAY_DOWN;
            for (let x = 2; x < 5; x++) {
                grid[1][x] = CELL_TYPES.WALL;
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 0, y: 1 },
            { type: BLOCK_TYPES.L_SHAPE, x: 2, y: 3 },
            { type: BLOCK_TYPES.VERTICAL_BAR, x: 6, y: 2 }
        ],
        { x: 0, y: 0 },
        { x: 6, y: 5 },
        3,
        '单向块只能从箭头方向通过，反向会被阻挡'
    ),

    new Level(
        7,
        '复杂迷宫',
        (() => {
            const grid = createEmptyGrid(7, 7);
            grid[0][0] = CELL_TYPES.START;
            grid[6][6] = CELL_TYPES.END;
            grid[1][1] = CELL_TYPES.PORTAL_A;
            grid[5][2] = CELL_TYPES.PORTAL_B;
            grid[3][4] = CELL_TYPES.ICE;
            grid[3][5] = CELL_TYPES.ICE;
            grid[3][6] = CELL_TYPES.ICE;
            for (let x = 1; x < 4; x++) {
                grid[2][x] = CELL_TYPES.WALL;
            }
            for (let y = 3; y < 6; y++) {
                grid[y][3] = CELL_TYPES.WALL;
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 0, y: 1 },
            { type: BLOCK_TYPES.VERTICAL_BAR, x: 4, y: 0 },
            { type: BLOCK_TYPES.SQUARE, x: 2, y: 4 },
            { type: BLOCK_TYPES.L_SHAPE, x: 5, y: 5 }
        ],
        { x: 0, y: 0 },
        { x: 6, y: 6 },
        5,
        '结合所有机制的复杂关卡，需要巧妙规划'
    ),

    new Level(
        8,
        '方块组合',
        (() => {
            const grid = createEmptyGrid(7, 6);
            grid[0][0] = CELL_TYPES.START;
            grid[5][6] = CELL_TYPES.END;
            grid[2][3] = CELL_TYPES.ONE_WAY_RIGHT;
            for (let y = 0; y < 6; y++) {
                if (y !== 2 && y !== 3) {
                    grid[y][2] = CELL_TYPES.WALL;
                    grid[y][4] = CELL_TYPES.WALL;
                }
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 0, y: 2 },
            { type: BLOCK_TYPES.L_SHAPE, x: 5, y: 0 },
            { type: BLOCK_TYPES.SQUARE, x: 5, y: 4 }
        ],
        { x: 0, y: 0 },
        { x: 6, y: 5 },
        4,
        '组合不同形状的方块创造通路'
    ),

    new Level(
        9,
        '冰面迷宫',
        (() => {
            const grid = createEmptyGrid(7, 7);
            grid[0][0] = CELL_TYPES.START;
            grid[6][6] = CELL_TYPES.END;
            grid[0][1] = CELL_TYPES.ICE;
            grid[0][2] = CELL_TYPES.ICE;
            grid[1][2] = CELL_TYPES.ICE;
            grid[2][2] = CELL_TYPES.ICE;
            grid[3][2] = CELL_TYPES.ICE;
            grid[3][3] = CELL_TYPES.ICE;
            grid[3][4] = CELL_TYPES.ICE;
            grid[4][4] = CELL_TYPES.ICE;
            grid[5][4] = CELL_TYPES.ICE;
            grid[5][5] = CELL_TYPES.ICE;
            grid[5][6] = CELL_TYPES.ICE;
            grid[4][2] = CELL_TYPES.WALL;
            grid[5][2] = CELL_TYPES.WALL;
            grid[6][2] = CELL_TYPES.WALL;
            grid[4][3] = CELL_TYPES.WALL;
            grid[6][3] = CELL_TYPES.WALL;
            grid[6][4] = CELL_TYPES.WALL;
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.SQUARE, x: 1, y: 3 },
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 1, y: 5 },
            { type: BLOCK_TYPES.VERTICAL_BAR, x: 6, y: 1 }
        ],
        { x: 0, y: 0 },
        { x: 6, y: 6 },
        3,
        '在冰面迷宫中，方块的位置决定了滑行的终点'
    ),

    new Level(
        10,
        '终极挑战',
        (() => {
            const grid = createEmptyGrid(8, 7);
            grid[0][0] = CELL_TYPES.START;
            grid[6][7] = CELL_TYPES.END;
            grid[1][2] = CELL_TYPES.PORTAL_A;
            grid[5][5] = CELL_TYPES.PORTAL_B;
            grid[3][3] = CELL_TYPES.ONE_WAY_DOWN;
            grid[4][4] = CELL_TYPES.ICE;
            grid[4][5] = CELL_TYPES.ICE;
            for (let x = 0; x < 3; x++) {
                grid[2][x] = CELL_TYPES.WALL;
            }
            for (let y = 2; y < 5; y++) {
                grid[y][4] = CELL_TYPES.WALL;
            }
            for (let x = 5; x < 8; x++) {
                grid[2][x] = CELL_TYPES.WALL;
            }
            return grid;
        })(),
        [
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 0, y: 1 },
            { type: BLOCK_TYPES.VERTICAL_BAR, x: 3, y: 0 },
            { type: BLOCK_TYPES.L_SHAPE, x: 0, y: 3 },
            { type: BLOCK_TYPES.SQUARE, x: 5, y: 3 },
            { type: BLOCK_TYPES.HORIZONTAL_BAR, x: 5, y: 5 }
        ],
        { x: 0, y: 0 },
        { x: 7, y: 6 },
        6,
        '所有机制的综合挑战，展示你的解谜能力！'
    )
];

export const getLevelById = (id) => {
    return LEVELS.find(level => level.id === id) || null;
};

export const getTotalLevels = () => {
    return LEVELS.length;
};
