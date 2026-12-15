import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { BoardConfig, DIFFICULTIES, DifficultyId, clampCustom } from "./game/presets";

export type ThemeMode = "system" | "light" | "dark";

export interface Settings {
	theme: ThemeMode;
	difficulty: DifficultyId;
	custom: BoardConfig;
	/** Vibrate on reveal, flag, win and loss (phones only). */
	haptics: boolean;
	/** Long-press a tile to flag it. */
	longPressFlag: boolean;
	/** Tap a satisfied number to open its neighbours. */
	chording: boolean;
	showTimer: boolean;
}

export interface DifficultyStats {
	played: number;
	won: number;
	bestTime: number | null;
	streak: number;
	bestStreak: number;
}

export type Stats = Record<DifficultyId, DifficultyStats>;

export const DEFAULT_SETTINGS: Settings = {
	theme: "system",
	difficulty: "easy",
	custom: { rows: 12, cols: 9, mines: 18 },
	haptics: true,
	longPressFlag: true,
	chording: true,
	showTimer: true,
};

const emptyStats = (): DifficultyStats => ({
	played: 0,
	won: 0,
	bestTime: null,
	streak: 0,
	bestStreak: 0,
});

const DEFAULT_STATS: Stats = {
	easy: emptyStats(),
	medium: emptyStats(),
	hard: emptyStats(),
	custom: emptyStats(),
};

const SETTINGS_KEY = "minesweeper.settings.v1";
const STATS_KEY = "minesweeper.stats.v1";

export interface GameResult {
	difficulty: DifficultyId;
	won: boolean;
	seconds: number;
}

interface StoreValue {
	ready: boolean;
	settings: Settings;
	stats: Stats;
	updateSettings: (patch: Partial<Settings>) => void;
	/** Records a finished game; returns true if it set a new best time. */
	recordResult: (result: GameResult) => boolean;
	resetStats: () => void;
	boardConfig: BoardConfig;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
	const [ready, setReady] = useState(false);
	const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
	const [stats, setStats] = useState<Stats>(DEFAULT_STATS);

	useEffect(() => {
		(async () => {
			try {
				const [s, st] = await Promise.all([
					AsyncStorage.getItem(SETTINGS_KEY),
					AsyncStorage.getItem(STATS_KEY),
				]);
				if (s) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(s) });
				if (st) setStats({ ...DEFAULT_STATS, ...JSON.parse(st) });
			} catch {
				// Corrupt or unavailable storage: fall back to defaults.
			}
			setReady(true);
		})();
	}, []);

	useEffect(() => {
		if (ready) AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(() => {});
	}, [settings, ready]);

	useEffect(() => {
		if (ready) AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats)).catch(() => {});
	}, [stats, ready]);

	const updateSettings = useCallback((patch: Partial<Settings>) => {
		setSettings((prev) => {
			const next = { ...prev, ...patch };
			next.custom = clampCustom(next.custom);
			return next;
		});
	}, []);

	const recordResult = useCallback(
		({ difficulty, won, seconds }: GameResult) => {
			const prev = stats[difficulty];
			const isRecord = won && (prev.bestTime === null || seconds < prev.bestTime);
			setStats((all) => {
				const cur = all[difficulty];
				const streak = won ? cur.streak + 1 : 0;
				return {
					...all,
					[difficulty]: {
						played: cur.played + 1,
						won: cur.won + (won ? 1 : 0),
						bestTime:
							won && (cur.bestTime === null || seconds < cur.bestTime)
								? seconds
								: cur.bestTime,
						streak,
						bestStreak: Math.max(cur.bestStreak, streak),
					},
				};
			});
			return isRecord;
		},
		[stats]
	);

	const resetStats = useCallback(() => setStats(DEFAULT_STATS), []);

	const boardConfig = useMemo<BoardConfig>(() => {
		if (settings.difficulty === "custom") return settings.custom;
		const d = DIFFICULTIES.find((x) => x.id === settings.difficulty) ?? DIFFICULTIES[0];
		return { rows: d.rows, cols: d.cols, mines: d.mines };
	}, [settings.difficulty, settings.custom]);

	const value = useMemo(
		() => ({ ready, settings, stats, updateSettings, recordResult, resetStats, boardConfig }),
		[ready, settings, stats, updateSettings, recordResult, resetStats, boardConfig]
	);

	return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
	const ctx = useContext(StoreContext);
	if (!ctx) throw new Error("useStore must be used inside StoreProvider");
	return ctx;
}
