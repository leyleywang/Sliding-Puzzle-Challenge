import { DIRECTIONS, CELL_TYPES, ANIMATION } from './constants.js';
import { gameState } from './gameState.js';
import { blockManager } from './blocks.js';
import { energyBall } from './energyBall.js';
import { renderer } from './renderer.js';
import { getLevelById, LEVELS } from './levels.js';

class GameEngine {
    constructor() {
        this.currentLevel = null;
        this.grid = null;
        this.isRunning = false;
        this.animationId = null;
        this.lastTime = 0;
        this.ballAnimationActive = false;
        this.onLevelComplete = null;
    }

    init(canvasId) {
        renderer.init(canvasId);
        this.setupEventListeners();
    }

    loadLevel(levelId) {
        const level = getLevelById(levelId);
        if (!level) {
            console.error('Level not found:', levelId);
            return false;
        }

        this.currentLevel = level;
        this.grid = {
            cells: level.grid.map(row => [...row]),
            cols: level.grid[0].length,
            rows: level.grid.length
        };

        blockManager.clearBlocks();
        for (const blockData of level.blocks) {
            blockManager.createBlock(blockData.type, blockData.x, blockData.y);
        }

        energyBall.init(level.start.x, level.start.y, renderer.cellSize);

        renderer.setGrid(this.grid);
        this.resizeCanvas();
        gameState.setLevel(levelId);

        return true;
    }

    resetLevel() {
        if (this.currentLevel) {
            this.loadLevel(this.currentLevel.id);
            this.updateUI();
        }
    }

    nextLevel() {
        if (gameState.nextLevel()) {
            this.loadLevel(gameState.currentLevel);
            this.updateUI();
            return true;
        }
        return false;
    }

    resizeCanvas() {
        if (!this.grid) return;

        const container = renderer.canvas.parentElement;
        const containerWidth = container.clientWidth - 40;
        const containerHeight = container.clientHeight - 40;

        const gridWidth = this.grid.cols;
        const gridHeight = this.grid.rows;

        const scaleX = containerWidth / gridWidth;
        const scaleY = containerHeight / gridHeight;
        const scale = Math.min(scaleX, scaleY, 80);

        const cellSize = Math.floor(scale);
        const canvasWidth = cellSize * gridWidth;
        const canvasHeight = cellSize * gridHeight;

        renderer.setCellSize(cellSize);
        renderer.resize(canvasWidth, canvasHeight);
    }

    setupEventListeners() {
        const canvas = renderer.canvas;

        canvas.addEventListener('click', (e) => this.handleClick(e));
        canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));

        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        window.addEventListener('resize', () => {
            this.resizeCanvas();
            this.render();
        });
    }

    handleClick(e) {
        if (this.ballAnimationActive) return;

        const rect = renderer.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const gridPos = renderer.getGridPosition(x, y);
        if (!gridPos) return;

        const clickedBlock = blockManager.getBlockAtPosition(gridPos.x, gridPos.y);
        if (clickedBlock) {
            blockManager.selectBlock(clickedBlock);
            this.render();
        } else {
            blockManager.selectBlock(null);
            this.render();
        }
    }

    handleMouseMove(e) {
    }

    handleKeyDown(e) {
        if (this.ballAnimationActive) return;

        let direction = null;
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                direction = DIRECTIONS.UP;
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                direction = DIRECTIONS.DOWN;
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                direction = DIRECTIONS.LEFT;
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                direction = DIRECTIONS.RIGHT;
                break;
        }

        if (direction && blockManager.selectedBlock) {
            const moved = blockManager.moveSelectedBlock(direction, this.grid);
            if (moved) {
                gameState.incrementMoves();
                this.updateUI();
                this.render();
            }
            e.preventDefault();
        }
    }

    startBallAnimation() {
        if (this.ballAnimationActive) return;

        if (!this.currentLevel) return;

        energyBall.init(this.currentLevel.start.x, this.currentLevel.start.y, renderer.cellSize);
        this.ballAnimationActive = true;
        this.ballMoveQueue = this.calculateBallPath();
        this.ballCurrentStep = 0;
        this.ballProgress = 0;

        if (this.ballMoveQueue.length === 0) {
            this.ballAnimationActive = false;
            return;
        }

        this.startAnimationLoop();
    }

    calculateBallPath() {
        const path = [];
        let currentX = this.currentLevel.start.x;
        let currentY = this.currentLevel.start.y;
        let visited = new Set();

        const directions = [DIRECTIONS.RIGHT, DIRECTIONS.DOWN, DIRECTIONS.LEFT, DIRECTIONS.UP];

        const initialDirections = this.getAvailableDirections(currentX, currentY);
        if (initialDirections.length === 0) {
            return path;
        }

        let currentDirection = initialDirections[0];
        let stepCount = 0;
        const maxSteps = 100;

        while (stepCount < maxSteps) {
            const key = `${currentX},${currentY}`;
            if (visited.has(key)) {
                break;
            }
            visited.add(key);

            path.push({ x: currentX, y: currentY });

            if (energyBall.isEndPoint(currentX, currentY, this.grid)) {
                return path;
            }

            const portalTarget = energyBall.checkPortal(currentX, currentY, this.grid);
            if (portalTarget) {
                currentX = portalTarget.x;
                currentY = portalTarget.y;
                path.push({ x: currentX, y: currentY, isPortal: true });
                continue;
            }

            const onIce = energyBall.isOnIce(currentX, currentY, this.grid);
            
            if (onIce) {
                const slideResult = this.slideOnIce(currentX, currentY, currentDirection);
                if (slideResult.length > 0) {
                    path.push(...slideResult);
                    const lastPos = slideResult[slideResult.length - 1];
                    currentX = lastPos.x;
                    currentY = lastPos.y;
                    
                    if (energyBall.isEndPoint(currentX, currentY, this.grid)) {
                        return path;
                    }
                    
                    const newDirections = this.getAvailableDirections(currentX, currentY);
                    if (newDirections.length > 0) {
                        currentDirection = newDirections[0];
                    }
                    continue;
                }
            }

            const nextX = currentX + currentDirection.x;
            const nextY = currentY + currentDirection.y;

            if (energyBall.canMoveTo(nextX, nextY, this.grid, blockManager.blocks) &&
                energyBall.canPassOneWay(nextX, nextY, currentDirection, this.grid)) {
                currentX = nextX;
                currentY = nextY;
            } else {
                const availableDirs = this.getAvailableDirections(currentX, currentY);
                let found = false;
                
                for (const dir of availableDirs) {
                    if (dir.x === -currentDirection.x && dir.y === -currentDirection.y) {
                        continue;
                    }
                    
                    const tryX = currentX + dir.x;
                    const tryY = currentY + dir.y;
                    
                    if (energyBall.canPassOneWay(tryX, tryY, dir, this.grid)) {
                        currentDirection = dir;
                        found = true;
                        break;
                    }
                }
                
                if (!found && availableDirs.length > 0) {
                    for (const dir of availableDirs) {
                        const tryX = currentX + dir.x;
                        const tryY = currentY + dir.y;
                        
                        if (energyBall.canPassOneWay(tryX, tryY, dir, this.grid)) {
                            currentDirection = dir;
                            found = true;
                            break;
                        }
                    }
                }
                
                if (!found) {
                    break;
                }
            }

            stepCount++;
        }

        return path;
    }

    getAvailableDirections(x, y) {
        const available = [];
        for (const [name, dir] of Object.entries(DIRECTIONS)) {
            const nextX = x + dir.x;
            const nextY = y + dir.y;
            
            if (energyBall.canMoveTo(nextX, nextY, this.grid, blockManager.blocks)) {
                available.push(dir);
            }
        }
        return available;
    }

    slideOnIce(startX, startY, direction) {
        const path = [];
        let currentX = startX;
        let currentY = startY;

        while (true) {
            const nextX = currentX + direction.x;
            const nextY = currentY + direction.y;

            if (!energyBall.canMoveTo(nextX, nextY, this.grid, blockManager.blocks)) {
                break;
            }

            if (!energyBall.canPassOneWay(nextX, nextY, direction, this.grid)) {
                break;
            }

            currentX = nextX;
            currentY = nextY;
            path.push({ x: currentX, y: currentY });

            if (!energyBall.isOnIce(currentX, currentY, this.grid)) {
                break;
            }

            if (energyBall.isEndPoint(currentX, currentY, this.grid)) {
                break;
            }
        }

        return path;
    }

    startAnimationLoop() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.animate();
    }

    stopAnimationLoop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    animate() {
        if (!this.isRunning) return;

        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        if (this.ballAnimationActive) {
            this.updateBallAnimation(deltaTime);
        }

        this.render();

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    updateBallAnimation(deltaTime) {
        if (this.ballCurrentStep >= this.ballMoveQueue.length - 1) {
            this.ballAnimationActive = false;
            this.checkLevelComplete();
            return;
        }

        const speed = 3;
        this.ballProgress += deltaTime / (ANIMATION.ballMoveSpeed / speed);

        if (this.ballProgress >= 1) {
            this.ballProgress = 0;
            this.ballCurrentStep++;

            if (this.ballCurrentStep >= this.ballMoveQueue.length - 1) {
                const lastPos = this.ballMoveQueue[this.ballMoveQueue.length - 1];
                energyBall.moveTo(lastPos.x, lastPos.y, renderer.cellSize);
                energyBall.updateTrail();
                this.ballAnimationActive = false;
                this.checkLevelComplete();
                return;
            }
        }

        const currentStep = this.ballMoveQueue[this.ballCurrentStep];
        const nextStep = this.ballMoveQueue[Math.min(this.ballCurrentStep + 1, this.ballMoveQueue.length - 1)];

        if (currentStep.isPortal) {
            energyBall.moveTo(nextStep.x, nextStep.y, renderer.cellSize);
            energyBall.updateTrail();
            this.ballProgress = 0;
            this.ballCurrentStep++;
        } else {
            const interpolatedX = currentStep.x + (nextStep.x - currentStep.x) * this.ballProgress;
            const interpolatedY = currentStep.y + (nextStep.y - currentStep.y) * this.ballProgress;
            
            energyBall.pixelX = interpolatedX * renderer.cellSize + renderer.cellSize / 2;
            energyBall.pixelY = interpolatedY * renderer.cellSize + renderer.cellSize / 2;
            energyBall.x = currentStep.x;
            energyBall.y = currentStep.y;
            
            if (this.ballProgress > 0.1) {
                energyBall.updateTrail();
            }
        }
    }

    checkLevelComplete() {
        const lastPos = this.ballMoveQueue[this.ballMoveQueue.length - 1];
        
        if (this.currentLevel && 
            lastPos.x === this.currentLevel.end.x && 
            lastPos.y === this.currentLevel.end.y) {
            
            gameState.markLevelCompleted(this.currentLevel.id);
            gameState.setBestScore(this.currentLevel.id, gameState.moves);
            
            if (this.onLevelComplete) {
                this.onLevelComplete();
            }
        }
    }

    updateUI() {
        const currentLevelEl = document.getElementById('current-level');
        const currentMovesEl = document.getElementById('current-moves');
        const bestMovesEl = document.getElementById('best-moves');
        const currentScoreEl = document.getElementById('current-score');

        if (currentLevelEl) {
            currentLevelEl.textContent = gameState.currentLevel;
        }

        if (currentMovesEl) {
            currentMovesEl.textContent = gameState.moves;
        }

        if (bestMovesEl && this.currentLevel) {
            const bestScore = gameState.getBestScore(this.currentLevel.id);
            bestMovesEl.textContent = bestScore || '-';
        }

        if (currentScoreEl && this.currentLevel) {
            const score = gameState.calculateScore(gameState.moves, this.currentLevel.optimalMoves);
            currentScoreEl.textContent = gameState.getStarRating(score);
        }
    }

    updateLevelList() {
        const levelList = document.getElementById('level-list');
        if (!levelList) return;

        levelList.innerHTML = '';

        for (let i = 1; i <= LEVELS.length; i++) {
            const levelItem = document.createElement('div');
            levelItem.className = 'level-item';
            
            if (gameState.isLevelCompleted(i)) {
                levelItem.classList.add('completed');
            }
            
            if (i === gameState.currentLevel) {
                levelItem.classList.add('current');
            }
            
            levelItem.textContent = i;
            levelItem.addEventListener('click', () => {
                this.loadLevel(i);
                this.updateUI();
                this.updateLevelList();
            });
            
            levelList.appendChild(levelItem);
        }
    }

    render() {
        renderer.render();
    }
}

export const gameEngine = new GameEngine();
