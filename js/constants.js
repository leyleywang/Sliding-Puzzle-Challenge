export const CELL_SIZE = 60;
export const CELL_PADDING = 4;
export const GRID_COLS = 7;
export const GRID_ROWS = 7;

export const DIRECTIONS = {
    UP: { x: 0, y: -1 },
    DOWN: { x: 0, y: 1 },
    LEFT: { x: -1, y: 0 },
    RIGHT: { x: 1, y: 0 }
};

export const BLOCK_TYPES = {
    EMPTY: 0,
    WALL: 1,
    HORIZONTAL_BAR: 2,
    VERTICAL_BAR: 3,
    L_SHAPE: 4,
    L_SHAPE_ROTATED: 5,
    SQUARE: 6,
    START: 7,
    END: 8,
    PORTAL_A: 9,
    PORTAL_B: 10,
    ONE_WAY_UP: 11,
    ONE_WAY_DOWN: 12,
    ONE_WAY_LEFT: 13,
    ONE_WAY_RIGHT: 14,
    ICE: 15
};

export const CELL_TYPES = {
    EMPTY: 0,
    WALL: 1,
    START: 7,
    END: 8,
    PORTAL_A: 9,
    PORTAL_B: 10,
    ONE_WAY_UP: 11,
    ONE_WAY_DOWN: 12,
    ONE_WAY_LEFT: 13,
    ONE_WAY_RIGHT: 14,
    ICE: 15
};

export const COLORS = {
    bgPrimary: '#0a0e17',
    bgSecondary: '#111827',
    bgTertiary: '#1f2937',
    accentPrimary: '#00d4ff',
    accentSecondary: '#7c3aed',
    accentSuccess: '#10b981',
    accentWarning: '#f59e0b',
    accentDanger: '#ef4444',
    textPrimary: '#e5e7eb',
    textSecondary: '#9ca3af',
    borderColor: '#374151',
    cellEmpty: '#1a2030',
    cellWall: '#374151',
    blockDefault: '#4a5568',
    blockHorizontal: '#3182ce',
    blockVertical: '#805ad5',
    blockLShape: '#dd6b20',
    blockSquare: '#38a169',
    start: '#10b981',
    end: '#ef4444',
    portalA: '#8b5cf6',
    portalB: '#3b82f6',
    oneWay: '#059669',
    ice: '#38bdf8',
    ball: '#00d4ff',
    ballGlow: 'rgba(0, 212, 255, 0.6)',
    trail: [
        'rgba(0, 212, 255, 0.5)',
        'rgba(0, 212, 255, 0.35)',
        'rgba(0, 212, 255, 0.2)',
        'rgba(0, 212, 255, 0.1)',
        'rgba(0, 212, 255, 0.05)'
    ]
};

export const ANIMATION = {
    blockMoveDuration: 200,
    ballMoveSpeed: 200,
    trailLength: 5,
    portalTransitionDuration: 300
};

export const STORAGE_KEYS = {
    bestScores: 'energy_channel_best_scores',
    currentLevel: 'energy_channel_current_level',
    completedLevels: 'energy_channel_completed_levels'
};
