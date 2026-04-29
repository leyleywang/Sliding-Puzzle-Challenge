import { BLOCK_TYPES, DIRECTIONS, COLORS } from './constants.js';

class Block {
    constructor(type, x, y, id) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.id = id;
        this.selected = false;
        this.animationX = 0;
        this.animationY = 0;
        this.isAnimating = false;
    }

    getShape() {
        switch (this.type) {
            case BLOCK_TYPES.HORIZONTAL_BAR:
                return [
                    [1, 1, 1]
                ];
            case BLOCK_TYPES.VERTICAL_BAR:
                return [
                    [1],
                    [1],
                    [1]
                ];
            case BLOCK_TYPES.L_SHAPE:
                return [
                    [1, 0],
                    [1, 0],
                    [1, 1]
                ];
            case BLOCK_TYPES.L_SHAPE_ROTATED:
                return [
                    [0, 1],
                    [0, 1],
                    [1, 1]
                ];
            case BLOCK_TYPES.SQUARE:
                return [
                    [1, 1],
                    [1, 1]
                ];
            default:
                return [[1]];
        }
    }

    getCells() {
        const shape = this.getShape();
        const cells = [];
        for (let dy = 0; dy < shape.length; dy++) {
            for (let dx = 0; dx < shape[dy].length; dx++) {
                if (shape[dy][dx] === 1) {
                    cells.push({
                        x: this.x + dx,
                        y: this.y + dy
                    });
                }
            }
        }
        return cells;
    }

    canMove(direction, grid, blocks) {
        const cells = this.getCells();
        const { x: dx, y: dy } = direction;

        for (const cell of cells) {
            const newX = cell.x + dx;
            const newY = cell.y + dy;

            if (newX < 0 || newX >= grid.cols || newY < 0 || newY >= grid.rows) {
                return false;
            }

            if (grid.cells[newY][newX] !== 0) {
                return false;
            }
        }

        const newCells = cells.map(cell => ({
            x: cell.x + dx,
            y: cell.y + dy
        }));

        for (const otherBlock of blocks) {
            if (otherBlock.id === this.id) continue;
            
            const otherCells = otherBlock.getCells();
            for (const otherCell of otherCells) {
                for (const newCell of newCells) {
                    if (newCell.x === otherCell.x && newCell.y === otherCell.y) {
                        return false;
                    }
                }
            }
        }

        return true;
    }

    move(direction) {
        const { x: dx, y: dy } = direction;
        this.x += dx;
        this.y += dy;
    }

    getColor() {
        switch (this.type) {
            case BLOCK_TYPES.HORIZONTAL_BAR:
                return COLORS.blockHorizontal;
            case BLOCK_TYPES.VERTICAL_BAR:
                return COLORS.blockVertical;
            case BLOCK_TYPES.L_SHAPE:
            case BLOCK_TYPES.L_SHAPE_ROTATED:
                return COLORS.blockLShape;
            case BLOCK_TYPES.SQUARE:
                return COLORS.blockSquare;
            default:
                return COLORS.blockDefault;
        }
    }
}

class BlockManager {
    constructor() {
        this.blocks = [];
        this.selectedBlock = null;
        this.nextBlockId = 1;
    }

    createBlock(type, x, y) {
        const block = new Block(type, x, y, this.nextBlockId++);
        this.blocks.push(block);
        return block;
    }

    clearBlocks() {
        this.blocks = [];
        this.selectedBlock = null;
        this.nextBlockId = 1;
    }

    getBlockAtPosition(gridX, gridY) {
        for (const block of this.blocks) {
            const cells = block.getCells();
            for (const cell of cells) {
                if (cell.x === gridX && cell.y === gridY) {
                    return block;
                }
            }
        }
        return null;
    }

    selectBlock(block) {
        if (this.selectedBlock) {
            this.selectedBlock.selected = false;
        }
        this.selectedBlock = block;
        if (block) {
            block.selected = true;
        }
    }

    moveSelectedBlock(direction, grid) {
        if (!this.selectedBlock || this.selectedBlock.isAnimating) {
            return false;
        }

        if (this.selectedBlock.canMove(direction, grid, this.blocks)) {
            this.selectedBlock.move(direction);
            return true;
        }
        return false;
    }

    getMovableDirections(block, grid) {
        const directions = [];
        for (const [name, dir] of Object.entries(DIRECTIONS)) {
            if (block.canMove(dir, grid, this.blocks)) {
                directions.push(name);
            }
        }
        return directions;
    }
}

export const blockManager = new BlockManager();
