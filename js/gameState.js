import { STORAGE_KEYS } from './constants.js';

class GameState {
    constructor() {
        this.currentLevel = 1;
        this.moves = 0;
        this.maxLevels = 10;
        this.isPlaying = false;
        this.isAnimating = false;
        this.bestScores = this.loadBestScores();
        this.completedLevels = this.loadCompletedLevels();
    }

    loadBestScores() {
        const saved = localStorage.getItem(STORAGE_KEYS.bestScores);
        return saved ? JSON.parse(saved) : {};
    }

    saveBestScores() {
        localStorage.setItem(STORAGE_KEYS.bestScores, JSON.stringify(this.bestScores));
    }

    getBestScore(level) {
        return this.bestScores[level] || null;
    }

    setBestScore(level, moves) {
        const currentBest = this.getBestScore(level);
        if (!currentBest || moves < currentBest) {
            this.bestScores[level] = moves;
            this.saveBestScores();
            return true;
        }
        return false;
    }

    loadCompletedLevels() {
        const saved = localStorage.getItem(STORAGE_KEYS.completedLevels);
        return saved ? JSON.parse(saved) : [];
    }

    saveCompletedLevels() {
        localStorage.setItem(STORAGE_KEYS.completedLevels, JSON.stringify(this.completedLevels));
    }

    isLevelCompleted(level) {
        return this.completedLevels.includes(level);
    }

    markLevelCompleted(level) {
        if (!this.completedLevels.includes(level)) {
            this.completedLevels.push(level);
            this.saveCompletedLevels();
        }
    }

    resetMoves() {
        this.moves = 0;
    }

    incrementMoves() {
        this.moves++;
    }

    setLevel(level) {
        if (level >= 1 && level <= this.maxLevels) {
            this.currentLevel = level;
            this.resetMoves();
            this.isPlaying = false;
        }
    }

    nextLevel() {
        if (this.currentLevel < this.maxLevels) {
            this.currentLevel++;
            this.resetMoves();
            this.isPlaying = false;
            return true;
        }
        return false;
    }

    calculateScore(moves, optimalMoves) {
        if (moves <= optimalMoves) {
            return 3;
        } else if (moves <= optimalMoves + 2) {
            return 2;
        } else {
            return 1;
        }
    }

    getStarRating(score) {
        let stars = '';
        for (let i = 0; i < 3; i++) {
            stars += i < score ? '★' : '☆';
        }
        return stars;
    }
}

export const gameState = new GameState();
