/**
 * Pure, immutable Minesweeper engine. Every function returns a new board
 * instead of mutating the one passed in, so React state updates stay predictable.
 */

export interface Cell {
	mine: boolean;
	revealed: boolean;
	flagged: boolean;
	/** Number of mines in the 8 surrounding cells. */
	adjacent: number;
	/** True for the mine that ended the game. */
	exploded?: boolean;
	/** True for a flag placed on a cell that had no mine (shown after a loss). */
	wrongFlag?: boolean;
}

export type Status = "ready" | "playing" | "won" | "lost";

export interface Board {
	rows: number;
	cols: number;
	mines: number;
	cells: Cell[][];
	status: Status;
	/** Mines are placed on the first reveal so the first tap is always safe. */
	minesPlaced: boolean;
}

export interface Coords {
	row: number;
	col: number;
}

export type Rng = () => number;

const blankCell = (): Cell => ({
	mine: false,
	revealed: false,
	flagged: false,
	adjacent: 0,
});

export function createBoard(rows: number, cols: number, mines: number): Board {
	const maxMines = Math.max(0, rows * cols - 9);
	return {
		rows,
		cols,
		mines: Math.min(Math.max(1, mines), Math.max(1, maxMines)),
		cells: Array.from({ length: rows }, () =>
			Array.from({ length: cols }, blankCell)
		),
		status: "ready",
		minesPlaced: false,
	};
}

export function neighbours(board: Board, { row, col }: Coords): Coords[] {
	const numAdjacent: Coords[] = [];
	for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
		for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
			if (rowOffset === 0 && columnOffset === 0) continue;
			const r = row + rowOffset;
			const c = col + columnOffset;
			if (r >= 0 && r < board.rows && c >= 0 && c < board.cols) {
				numAdjacent.push({ row: r, col: c });
			}
		}
	}
	return numAdjacent;
}

const cloneCells = (cells: Cell[][]) => cells.map((row) => row.map((c) => ({ ...c })));

/**
 * Places mines anywhere except the tapped cell and (when there is room) its
 * neighbours, so the first reveal always opens an area.
 */
// TODO: Place mines before the first button is pressed
export function placeMines(board: Board, safe: Coords, rng: Rng = Math.random): Board {
	const cells = cloneCells(board.cells);
	const excluded = new Set<string>([`${safe.row},${safe.col}`]);
	const total = board.rows * board.cols;
	if (total - 9 >= board.mines) {
		for (const n of neighbours(board, safe)) excluded.add(`${n.row},${n.col}`);
	}

	const candidates: Coords[] = [];
	for (let r = 0; r < board.rows; r++) {
		for (let c = 0; c < board.cols; c++) {
			if (!excluded.has(`${r},${c}`)) candidates.push({ row: r, col: c });
		}
	}

	// Partial Fisher–Yates shuffle
	const count = Math.min(board.mines, candidates.length);
	for (let i = 0; i < count; i++) {
		const j = i + Math.floor(rng() * (candidates.length - i));
		[candidates[i], candidates[j]] = [candidates[j], candidates[i]];
		const { row, col } = candidates[i];
		cells[row][col].mine = true;
	}

	const next: Board = { ...board, cells, mines: count, minesPlaced: true };
	for (let r = 0; r < board.rows; r++) {
		for (let c = 0; c < board.cols; c++) {
			cells[r][c].adjacent = neighbours(next, { row: r, col: c }).filter(
				(n) => cells[n.row][n.col].mine
			).length;
		}
	}
	return next;
}

/** Reveals every mine and marks wrong flags once the game is lost. */
function revealOnLoss(cells: Cell[][]) {
	for (const row of cells) {
		for (const cell of row) {
			if (cell.mine && !cell.flagged) cell.revealed = true;
			if (cell.flagged && !cell.mine) cell.wrongFlag = true;
		}
	}
}

function hasWon(board: Board, cells: Cell[][]) {
	let hidden = 0;
	for (const row of cells) for (const cell of row) if (!cell.revealed) hidden++;
	return hidden === board.mines;
}

/** Flags every mine once the game is won, so the board looks complete. */
function flagAllMines(cells: Cell[][]) {
	for (const row of cells) for (const cell of row) if (cell.mine) cell.flagged = true;
}

/** Reveals a set of cells, flood-filling outward from zeros. */
function revealMany(board: Board, cells: Cell[][], start: Coords[]): Board {
	const work = { ...board, cells };
	const stack = [...start];
	let exploded = false;

	while (stack.length) {
		const pos = stack.pop()!;
		const cell = cells[pos.row][pos.col];
		if (cell.revealed || cell.flagged) continue;
		cell.revealed = true;
		if (cell.mine) {
			cell.exploded = true;
			exploded = true;
			continue;
		}
		if (cell.adjacent === 0) {
			for (const n of neighbours(work, pos)) {
				const nc = cells[n.row][n.col];
				if (!nc.revealed && !nc.flagged) stack.push(n);
			}
		}
	}

	if (exploded) {
		revealOnLoss(cells);
		return { ...work, status: "lost" };
	}
	if (hasWon(board, cells)) {
		flagAllMines(cells);
		return { ...work, status: "won" };
	}
	return { ...work, status: "playing" };
}

/** Reveals a cell. On the first reveal this also places the mines. */
export function reveal(board: Board, pos: Coords, rng: Rng = Math.random): Board {
	if (board.status === "won" || board.status === "lost") return board;
	const prepared = board.minesPlaced ? board : placeMines(board, pos, rng);
	const cell = prepared.cells[pos.row][pos.col];
	if (cell.flagged) return board;
	if (cell.revealed) return chord(prepared, pos);
	return revealMany(prepared, cloneCells(prepared.cells), [pos]);
}

/**
 * Tapping a revealed number whose surrounding flags match it reveals every
 * other neighbour ("chording").
 */
export function chord(board: Board, pos: Coords): Board {
	if (board.status !== "playing") return board;
	const cell = board.cells[pos.row][pos.col];
	if (!cell.revealed || cell.adjacent === 0) return board;
	const around = neighbours(board, pos);
	const flags = around.filter((n) => board.cells[n.row][n.col].flagged).length;
	if (flags !== cell.adjacent) return board;
	const targets = around.filter((n) => {
		const c = board.cells[n.row][n.col];
		return !c.revealed && !c.flagged;
	});
	if (!targets.length) return board;
	return revealMany(board, cloneCells(board.cells), targets);
}

export function toggleFlag(board: Board, pos: Coords): Board {
	if (board.status === "won" || board.status === "lost") return board;
	const cell = board.cells[pos.row][pos.col];
	if (cell.revealed) return board;
	const cells = board.cells.map((row, r) =>
		r === pos.row
			? row.map((c, ci) => (ci === pos.col ? { ...c, flagged: !c.flagged } : c))
			: row
	);
	return { ...board, cells };
}

export function flagCount(board: Board): number {
	let n = 0;
	for (const row of board.cells) for (const cell of row) if (cell.flagged) n++;
	return n;
}

/** Share of safe cells revealed so far, from 0 to 1. */
export function progress(board: Board): number {
	const safe = board.rows * board.cols - board.mines;
	if (safe <= 0) return 0;
	let revealed = 0;
	for (const row of board.cells)
		for (const cell of row) if (cell.revealed && !cell.mine) revealed++;
	return revealed / safe;
}
