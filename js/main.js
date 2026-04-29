import { gameState } from './gameState.js';
import { gameEngine } from './gameEngine.js';

function initGame() {
    gameEngine.init('game-canvas');
    gameEngine.loadLevel(1);
    gameEngine.updateUI();
    gameEngine.updateLevelList();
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
            const levelsPanel = document.getElementById('levels-panel');
            if (levelsPanel) {
                levelsPanel.style.display = levelsPanel.style.display === 'none' ? 'block' : 'none';
            }
        });
    }

    const nextLevelBtn = document.getElementById('next-level-btn');
    if (nextLevelBtn) {
        nextLevelBtn.addEventListener('click', () => {
            if (gameEngine.nextLevel()) {
                gameEngine.updateLevelList();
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
}

function hideLevelComplete() {
    const overlay = document.getElementById('game-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

document.addEventListener('DOMContentLoaded', initGame);

export { gameEngine, gameState };
