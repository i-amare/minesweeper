export type DifficultyId = "easy" | "medium" | "hard" | "custom";

export interface BoardConfig {
	rows: number;
	cols: number;
	mines: number;
}

export interface Difficulty extends BoardConfig {
	id: DifficultyId;
	label: string;
	blurb: string;
}

/** Board sizes are tall rather than wide so they fit a phone held upright. */
export const DIFFICULTIES: Difficulty[] = [
	{ id: "easy", label: "Easy", blurb: "Relaxed warm-up", rows: 10, cols: 8, mines: 10 },
	{ id: "medium", label: "Medium", blurb: "The classic challenge", rows: 16, cols: 10, mines: 28 },
	{ id: "hard", label: "Hard", blurb: "For seasoned sweepers", rows: 22, cols: 12, mines: 52 },
];

export const CUSTOM_LIMITS = {
	rows: { min: 5, max: 30 },
	cols: { min: 5, max: 16 },
	minMines: 1,
	/** Leaves room for the guaranteed-safe first tap and its neighbours. */
	maxMines: (rows: number, cols: number) => Math.max(1, Math.floor(rows * cols * 0.6)),
};

export function clampCustom(cfg: BoardConfig): BoardConfig {
	const rows = clamp(cfg.rows, CUSTOM_LIMITS.rows.min, CUSTOM_LIMITS.rows.max);
	const cols = clamp(cfg.cols, CUSTOM_LIMITS.cols.min, CUSTOM_LIMITS.cols.max);
	const mines = clamp(cfg.mines, CUSTOM_LIMITS.minMines, CUSTOM_LIMITS.maxMines(rows, cols));
	return { rows, cols, mines };
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function formatTime(seconds: number): string {
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
