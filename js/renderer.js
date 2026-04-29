import { CELL_SIZE, CELL_TYPES, COLORS, DIRECTIONS } from './constants.js';
import { blockManager } from './blocks.js';
import { energyBall } from './energyBall.js';

class Renderer {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.cellSize = CELL_SIZE;
        this.grid = null;
        this.selectedCell = null;
    }

    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
    }

    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
    }

    setCellSize(size) {
        this.cellSize = size;
    }

    setGrid(grid) {
        this.grid = grid;
    }

    clear() {
        if (!this.ctx) return;
        this.ctx.fillStyle = COLORS.bgSecondary;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid() {
        if (!this.grid || !this.ctx) return;

        const padding = 2;
        const cellSizeWithPadding = this.cellSize;
        const gridStartX = (this.canvas.width - this.grid.cols * cellSizeWithPadding) / 2;
        const gridStartY = (this.canvas.height - this.grid.rows * cellSizeWithPadding) / 2;

        for (let y = 0; y < this.grid.rows; y++) {
            for (let x = 0; x < this.grid.cols; x++) {
                const cellX = gridStartX + x * cellSizeWithPadding;
                const cellY = gridStartY + y * cellSizeWithPadding;
                const cellType = this.grid.cells[y][x];

                this.drawCell(cellX, cellY, cellType, x, y);
            }
        }
    }

    drawCell(x, y, cellType, gridX, gridY) {
        const ctx = this.ctx;
        const size = this.cellSize - 2;
        const padding = 1;

        ctx.save();

        switch (cellType) {
            case CELL_TYPES.EMPTY:
                ctx.fillStyle = COLORS.cellEmpty;
                break;
            case CELL_TYPES.WALL:
                ctx.fillStyle = COLORS.cellWall;
                break;
            case CELL_TYPES.START:
                ctx.fillStyle = COLORS.start;
                break;
            case CELL_TYPES.END:
                ctx.fillStyle = COLORS.end;
                break;
            case CELL_TYPES.PORTAL_A:
                this.drawPortal(x + padding, y + padding, size, COLORS.portalA, 'A');
                return;
            case CELL_TYPES.PORTAL_B:
                this.drawPortal(x + padding, y + padding, size, COLORS.portalB, 'B');
                return;
            case CELL_TYPES.ONE_WAY_UP:
                this.drawOneWay(x + padding, y + padding, size, COLORS.oneWay, DIRECTIONS.UP);
                return;
            case CELL_TYPES.ONE_WAY_DOWN:
                this.drawOneWay(x + padding, y + padding, size, COLORS.oneWay, DIRECTIONS.DOWN);
                return;
            case CELL_TYPES.ONE_WAY_LEFT:
                this.drawOneWay(x + padding, y + padding, size, COLORS.oneWay, DIRECTIONS.LEFT);
                return;
            case CELL_TYPES.ONE_WAY_RIGHT:
                this.drawOneWay(x + padding, y + padding, size, COLORS.oneWay, DIRECTIONS.RIGHT);
                return;
            case CELL_TYPES.ICE:
                this.drawIce(x + padding, y + padding, size);
                return;
            default:
                ctx.fillStyle = COLORS.cellEmpty;
        }

        ctx.fillRect(x + padding, y + padding, size, size);
        ctx.strokeStyle = COLORS.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + padding, y + padding, size, size);

        if (cellType === CELL_TYPES.START || cellType === CELL_TYPES.END) {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const text = cellType === CELL_TYPES.START ? 'S' : 'E';
            ctx.fillText(text, x + this.cellSize / 2, y + this.cellSize / 2);
        }

        ctx.restore();
    }

    drawPortal(x, y, size, color, label) {
        const ctx = this.ctx;
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const radius = size * 0.35;

        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.5, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.bgTertiary;
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, centerX, centerY);

        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = COLORS.cellEmpty;
        ctx.fillRect(x - 1, y - 1, size + 2, size + 2);
        ctx.strokeStyle = COLORS.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 1, y - 1, size + 2, size + 2);
        ctx.restore();
    }

    drawOneWay(x, y, size, color, direction) {
        const ctx = this.ctx;
        const centerX = x + size / 2;
        const centerY = y + size / 2;

        ctx.fillStyle = COLORS.cellEmpty;
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = COLORS.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, size, size);

        ctx.save();
        ctx.translate(centerX, centerY);

        let rotation = 0;
        if (direction === DIRECTIONS.RIGHT) rotation = 0;
        else if (direction === DIRECTIONS.DOWN) rotation = Math.PI / 2;
        else if (direction === DIRECTIONS.LEFT) rotation = Math.PI;
        else if (direction === DIRECTIONS.UP) rotation = -Math.PI / 2;

        ctx.rotate(rotation);

        const arrowSize = size * 0.5;
        ctx.beginPath();
        ctx.moveTo(-arrowSize / 2, 0);
        ctx.lineTo(arrowSize / 2, 0);
        ctx.lineTo(arrowSize / 4, -arrowSize / 3);
        ctx.moveTo(arrowSize / 2, 0);
        ctx.lineTo(arrowSize / 4, arrowSize / 3);

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.restore();
    }

    drawIce(x, y, size) {
        const ctx = this.ctx;
        const centerX = x + size / 2;
        const centerY = y + size / 2;

        const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
        gradient.addColorStop(0, '#e0f7ff');
        gradient.addColorStop(0.5, '#b3e5fc');
        gradient.addColorStop(1, '#80deea');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = COLORS.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, size, size);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(x + size * 0.1, y + size * 0.9);
        ctx.lineTo(x + size * 0.4, y + size * 0.5);
        ctx.lineTo(x + size * 0.3, y + size * 0.3);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + size * 0.6, y + size * 0.2);
        ctx.lineTo(x + size * 0.8, y + size * 0.4);
        ctx.lineTo(x + size * 0.9, y + size * 0.6);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.moveTo(centerX - 8, centerY);
        ctx.lineTo(centerX, centerY - 14);
        ctx.lineTo(centerX + 8, centerY);
        ctx.lineTo(centerX, centerY + 14);
        ctx.closePath();
        ctx.fill();
    }

    drawBlocks() {
        if (!this.grid || !this.ctx) return;

        const cellSizeWithPadding = this.cellSize;
        const gridStartX = (this.canvas.width - this.grid.cols * cellSizeWithPadding) / 2;
        const gridStartY = (this.canvas.height - this.grid.rows * cellSizeWithPadding) / 2;

        for (const block of blockManager.blocks) {
            this.drawBlock(block, gridStartX, gridStartY);
        }
    }

    drawBlock(block, gridStartX, gridStartY) {
        const ctx = this.ctx;
        const cells = block.getCells();
        const color = block.getColor();
        const padding = 4;

        ctx.save();

        for (const cell of cells) {
            const x = gridStartX + cell.x * this.cellSize + padding;
            const y = gridStartY + cell.y * this.cellSize + padding;
            const size = this.cellSize - padding * 2;

            const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
            gradient.addColorStop(0, this.lightenColor(color, 20));
            gradient.addColorStop(1, color);

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, size, size);

            ctx.strokeStyle = this.lightenColor(color, 40);
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, size, size);

            if (block.selected) {
                ctx.strokeStyle = '#ffd700';
                ctx.lineWidth = 3;
                ctx.strokeRect(x - 2, y - 2, size + 4, size + 4);

                const highlightGradient = ctx.createRadialGradient(
                    x + size / 2, y + size / 2, 0,
                    x + size / 2, y + size / 2, size
                );
                highlightGradient.addColorStop(0, 'rgba(255, 215, 0, 0.3)');
                highlightGradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
                ctx.fillStyle = highlightGradient;
                ctx.fillRect(x, y, size, size);
            }
        }

        ctx.restore();
    }

    drawEnergyBall() {
        if (!this.ctx) return;

        const cellSizeWithPadding = this.cellSize;
        const gridStartX = (this.canvas.width - this.grid.cols * cellSizeWithPadding) / 2;
        const gridStartY = (this.canvas.height - this.grid.rows * cellSizeWithPadding) / 2;

        this.ctx.save();
        this.ctx.translate(gridStartX, gridStartY);
        energyBall.draw(this.ctx, this.cellSize);
        this.ctx.restore();
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }

    getGridPosition(screenX, screenY) {
        if (!this.grid) return null;

        const cellSizeWithPadding = this.cellSize;
        const gridStartX = (this.canvas.width - this.grid.cols * cellSizeWithPadding) / 2;
        const gridStartY = (this.canvas.height - this.grid.rows * cellSizeWithPadding) / 2;

        const gridX = Math.floor((screenX - gridStartX) / cellSizeWithPadding);
        const gridY = Math.floor((screenY - gridStartY) / cellSizeWithPadding);

        if (gridX >= 0 && gridX < this.grid.cols && gridY >= 0 && gridY < this.grid.rows) {
            return { x: gridX, y: gridY };
        }

        return null;
    }

    render() {
        this.clear();
        this.drawGrid();
        this.drawBlocks();
        this.drawEnergyBall();
    }
}

export const renderer = new Renderer();
