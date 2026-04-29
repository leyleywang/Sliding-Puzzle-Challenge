import { DIRECTIONS, CELL_TYPES, COLORS, ANIMATION } from './constants.js';
import { blockManager } from './blocks.js';

class EnergyBall {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.pixelX = 0;
        this.pixelY = 0;
        this.isMoving = false;
        this.direction = null;
        this.trail = [];
        this.maxTrailLength = ANIMATION.trailLength;
        this.speed = ANIMATION.ballMoveSpeed;
    }

    init(startX, startY, cellSize) {
        this.x = startX;
        this.y = startY;
        this.pixelX = startX * cellSize + cellSize / 2;
        this.pixelY = startY * cellSize + cellSize / 2;
        this.trail = [];
        this.isMoving = false;
        this.direction = null;
    }

    startMoving(direction) {
        this.direction = direction;
        this.isMoving = true;
    }

    stopMoving() {
        this.isMoving = false;
        this.direction = null;
    }

    updateTrail() {
        this.trail.unshift({
            x: this.pixelX,
            y: this.pixelY
        });
        
        if (this.trail.length > this.maxTrailLength) {
            this.trail.pop();
        }
    }

    getNextPosition(direction) {
        return {
            x: this.x + direction.x,
            y: this.y + direction.y
        };
    }

    canMoveTo(x, y, grid, blocks) {
        if (x < 0 || x >= grid.cols || y < 0 || y >= grid.rows) {
            return false;
        }

        const cellType = grid.cells[y][x];
        if (cellType === CELL_TYPES.WALL) {
            return false;
        }

        for (const block of blocks) {
            const cells = block.getCells();
            for (const cell of cells) {
                if (cell.x === x && cell.y === y) {
                    return false;
                }
            }
        }

        return true;
    }

    canPassOneWay(x, y, direction, grid) {
        const cellType = grid.cells[y][x];
        
        if (cellType === CELL_TYPES.ONE_WAY_UP && direction !== DIRECTIONS.UP) {
            return false;
        }
        if (cellType === CELL_TYPES.ONE_WAY_DOWN && direction !== DIRECTIONS.DOWN) {
            return false;
        }
        if (cellType === CELL_TYPES.ONE_WAY_LEFT && direction !== DIRECTIONS.LEFT) {
            return false;
        }
        if (cellType === CELL_TYPES.ONE_WAY_RIGHT && direction !== DIRECTIONS.RIGHT) {
            return false;
        }
        
        return true;
    }

    checkPortal(x, y, grid) {
        const cellType = grid.cells[y][x];
        if (cellType === CELL_TYPES.PORTAL_A) {
            return this.findPortalTarget(grid, CELL_TYPES.PORTAL_B);
        }
        if (cellType === CELL_TYPES.PORTAL_B) {
            return this.findPortalTarget(grid, CELL_TYPES.PORTAL_A);
        }
        return null;
    }

    findPortalTarget(grid, targetType) {
        for (let y = 0; y < grid.rows; y++) {
            for (let x = 0; x < grid.cols; x++) {
                if (grid.cells[y][x] === targetType) {
                    return { x, y };
                }
            }
        }
        return null;
    }

    isOnIce(x, y, grid) {
        return grid.cells[y][x] === CELL_TYPES.ICE;
    }

    isEndPoint(x, y, grid) {
        return grid.cells[y][x] === CELL_TYPES.END;
    }

    moveTo(x, y, cellSize) {
        this.x = x;
        this.y = y;
        this.pixelX = x * cellSize + cellSize / 2;
        this.pixelY = y * cellSize + cellSize / 2;
    }

    draw(ctx, cellSize) {
        if (!cellSize || cellSize <= 0) return;

        for (let i = 0; i < this.trail.length; i++) {
            const trail = this.trail[i];
            const radius = Math.max(1, (cellSize * 0.2) * (1 - i * 0.15));
            
            ctx.beginPath();
            ctx.arc(trail.x, trail.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = COLORS.trail[Math.min(i, COLORS.trail.length - 1)];
            ctx.fill();
        }

        const ballRadius = Math.max(1, cellSize * 0.2);
        const glowRadius = Math.max(ballRadius + 1, ballRadius * 2);
        
        const gradient = ctx.createRadialGradient(
            this.pixelX, this.pixelY, 0,
            this.pixelX, this.pixelY, glowRadius
        );
        gradient.addColorStop(0, COLORS.ballGlow);
        gradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
        
        ctx.beginPath();
        ctx.arc(this.pixelX, this.pixelY, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.pixelX, this.pixelY, ballRadius, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.ball;
        ctx.fill();

        const innerGradient = ctx.createRadialGradient(
            this.pixelX - ballRadius * 0.3, this.pixelY - ballRadius * 0.3, 0,
            this.pixelX, this.pixelY, ballRadius
        );
        innerGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        innerGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.beginPath();
        ctx.arc(this.pixelX, this.pixelY, ballRadius, 0, Math.PI * 2);
        ctx.fillStyle = innerGradient;
        ctx.fill();
    }
}

export const energyBall = new EnergyBall();
