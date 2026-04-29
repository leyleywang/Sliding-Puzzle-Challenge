import { gameState } from './gameState.js';
import { gameEngine } from './gameEngine.js';

function initGame() {
    gameEngine.init('game-canvas');
    gameEngine.loadLevel(1);
    gameEngine.updateUI();
    updateLevelList();
    gameEngine.render();

    setupButtonEvents();

    gameEngine.onLevelComplete = () => {
        showLevelComplete();
    };

    window.addEventListener('load', () => {
        gameEngine.resizeCanvas();
        gameEngine.render();
    });
}

function setupButtonEvents() {
    const startBallBtn = document.getElementById('start-ball-btn');
    if (startBallBtn) {
        startBallBtn.addEventListener('click', () => {
            gameEngine.startBallAnimation();
        });
    }

    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            gameEngine.resetLevel();
            hideLevelComplete();
        });
    }

    const levelSelectBtn = document.getElementById('level-select-btn');
    if (levelSelectBtn) {
        levelSelectBtn.addEventListener('click', () => {
            showLevelSelect();
        });
    }

    const closeLevelSelectBtn = document.getElementById('close-level-select');
    if (closeLevelSelectBtn) {
        closeLevelSelectBtn.addEventListener('click', () => {
            hideLevelSelect();
        });
    }

    const levelSelectOverlay = document.getElementById('level-select-overlay');
    if (levelSelectOverlay) {
        levelSelectOverlay.addEventListener('click', (e) => {
            if (e.target === levelSelectOverlay) {
                hideLevelSelect();
            }
        });
    }

    const nextLevelBtn = document.getElementById('next-level-btn');
    if (nextLevelBtn) {
        nextLevelBtn.addEventListener('click', () => {
            if (gameEngine.nextLevel()) {
                updateLevelList();
                hideLevelComplete();
            }
        });
    }

    const replayBtn = document.getElementById('replay-btn');
    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            gameEngine.resetLevel();
            hideLevelComplete();
        });
    }
}

function updateLevelList() {
    const levelList = document.getElementById('level-list');
    if (!levelList) return;

    levelList.innerHTML = '';

    for (let i = 1; i <= 10; i++) {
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
            gameEngine.loadLevel(i);
            gameEngine.updateUI();
            updateLevelList();
            hideLevelSelect();
        });
        
        levelList.appendChild(levelItem);
    }
}

function showLevelSelect() {
    const overlay = document.getElementById('level-select-overlay');
    if (overlay) {
        overlay.classList.add('active');
    }
}

function hideLevelSelect() {
    const overlay = document.getElementById('level-select-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

function showLevelComplete() {
    const overlay = document.getElementById('game-overlay');
    const resultMoves = document.getElementById('result-moves');
    const resultBest = document.getElementById('result-best');
    const resultScore = document.getElementById('result-score');

    if (resultMoves) {
        resultMoves.textContent = gameState.moves;
    }

    if (gameEngine.currentLevel) {
        const bestScore = gameState.getBestScore(gameEngine.currentLevel.id);
        if (resultBest) {
            resultBest.textContent = bestScore || gameState.moves;
        }

        const score = gameState.calculateScore(gameState.moves, gameEngine.currentLevel.optimalMoves);
        if (resultScore) {
            resultScore.textContent = gameState.getStarRating(score);
        }
    }

    if (overlay) {
        overlay.classList.add('active');
    }

    gameEngine.stopAnimationLoop();
    updateLevelList();
}

function hideLevelComplete() {
    const overlay = document.getElementById('game-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

document.addEventListener('DOMContentLoaded', initGame);

export { gameEngine, gameState };
