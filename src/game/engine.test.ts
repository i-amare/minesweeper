import { describe, expect, test } from "bun:test";
import {
	Board,
	chord,
	createBoard,
	flagCount,
	placeMines,
	progress,
	reveal,
	toggleFlag,
} from "./engine";

/** Builds a board with mines at fixed positions. */
function fixedBoard(rows: number, cols: number, mines: [number, number][]): Board {
	const board = createBoard(rows, cols, mines.length);
	const set = new Set(mines.map(([r, c]) => `${r},${c}`));
	const cells = board.cells.map((row, r) =>
		row.map((cell, c) => ({ ...cell, mine: set.has(`${r},${c}`) }))
	);
	for (let r = 0; r < rows; r++) {
		for (let c = 0; c < cols; c++) {
			let n = 0;
			for (let dr = -1; dr <= 1; dr++)
				for (let dc = -1; dc <= 1; dc++)
					if ((dr || dc) && set.has(`${r + dr},${c + dc}`)) n++;
			cells[r][c].adjacent = n;
		}
	}
	return { ...board, cells, minesPlaced: true, status: "playing" };
}

describe("placeMines", () => {
	test("places the exact number of mines, never on or around the first tap", () => {
		for (let i = 0; i < 50; i++) {
			const b = placeMines(createBoard(9, 9, 10), { row: 4, col: 4 });
			const mines = b.cells.flat().filter((c) => c.mine).length;
			expect(mines).toBe(10);
			for (let r = 3; r <= 5; r++)
				for (let c = 3; c <= 5; c++) expect(b.cells[r][c].mine).toBe(false);
		}
	});

	test("first reveal is always safe", () => {
		for (let i = 0; i < 50; i++) {
			const b = reveal(createBoard(8, 8, 20), { row: 0, col: 0 });
			expect(b.status).not.toBe("lost");
		}
	});
});

describe("reveal", () => {
	test("flood-fills zero regions", () => {
		const b = reveal(fixedBoard(5, 5, [[4, 4]]), { row: 0, col: 0 });
		expect(b.status).toBe("won");
		expect(b.cells[4][4].flagged).toBe(true);
	});

	test("hitting a mine loses and reveals all mines", () => {
		const b = reveal(fixedBoard(3, 3, [[0, 0], [2, 2]]), { row: 0, col: 0 });
		expect(b.status).toBe("lost");
		expect(b.cells[0][0].exploded).toBe(true);
		expect(b.cells[2][2].revealed).toBe(true);
	});

	test("flagged cells cannot be revealed", () => {
		let b = fixedBoard(3, 3, [[0, 0]]);
		b = toggleFlag(b, { row: 0, col: 0 });
		const after = reveal(b, { row: 0, col: 0 });
		expect(after).toBe(b);
	});

	test("does not mutate the original board", () => {
		const b = fixedBoard(4, 4, [[0, 0]]);
		reveal(b, { row: 3, col: 3 });
		expect(b.cells[3][3].revealed).toBe(false);
	});
});

describe("chord", () => {
	test("reveals neighbours when flags match the number", () => {
		let b = fixedBoard(3, 3, [[0, 0]]);
		b = reveal(b, { row: 1, col: 1 });
		b = toggleFlag(b, { row: 0, col: 0 });
		b = chord(b, { row: 1, col: 1 });
		expect(b.status).toBe("won");
	});

	test("a wrong flag makes chording lose", () => {
		let b = fixedBoard(3, 3, [[0, 0]]);
		b = reveal(b, { row: 1, col: 1 });
		b = toggleFlag(b, { row: 0, col: 1 });
		b = chord(b, { row: 1, col: 1 });
		expect(b.status).toBe("lost");
		expect(b.cells[0][1].wrongFlag).toBe(true);
	});
});

test("flagCount and progress", () => {
	let b = fixedBoard(2, 2, [[0, 0]]);
	b = toggleFlag(b, { row: 0, col: 0 });
	expect(flagCount(b)).toBe(1);
	b = reveal(b, { row: 1, col: 1 });
	expect(progress(b)).toBeCloseTo(1 / 3);
});
