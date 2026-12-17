import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { Board } from "../components/Board";
import { ResultOverlay } from "../components/ResultOverlay";
import { Ionicons, MaterialCommunityIcons } from "../components/styled";
import { InsetPill, RoundButton, Segmented } from "../components/ui";
import {
	Board as BoardModel,
	Coords,
	createBoard,
	flagCount,
	progress,
	reveal,
	toggleFlag,
} from "../game/engine";
import { BoardConfig, DIFFICULTIES, formatTime } from "../game/presets";
import { buzz } from "../haptics";
import { useStore } from "../store";
import { cn } from "../theme";

const MAX_WIDTH = 560;

export default function GameScreen() {
	const { settings, boardConfig } = useStore();

	const title =
		settings.difficulty === "custom"
			? "Custom"
			: (DIFFICULTIES.find((d) => d.id === settings.difficulty)?.label ?? "Easy");

	// A new board starts whenever the board size or mine count changes.
	const gameKey = `${settings.difficulty}-${boardConfig.rows}x${boardConfig.cols}-${boardConfig.mines}`;

	return <Game key={gameKey} config={boardConfig} title={title} />;
}

function Game({ config, title }: { config: BoardConfig; title: string }) {
	const router = useRouter();
	const onHome = () => router.dismissTo("/");
	// Pushed on top, so the round in progress stays mounted underneath.
	const onSettings = () => router.push("/settings");
	const { width } = useWindowDimensions();
	const { settings, stats, recordResult } = useStore();

	const [board, setBoard] = useState<BoardModel>(() => createBoard(config.rows, config.cols, config.mines));
	const [origin, setOrigin] = useState<Coords | null>(null);
	const [flagMode, setFlagMode] = useState(false);
	const [elapsed, setElapsed] = useState(0);
	const [result, setResult] = useState<{ won: boolean; seconds: number; isRecord: boolean } | null>(null);
	const [showResult, setShowResult] = useState(false);
	const startedAt = useRef<number | null>(null);
	const shake = useRef(new Animated.Value(0)).current;

	const newGame = useCallback(() => {
		setBoard(createBoard(config.rows, config.cols, config.mines));
		setOrigin(null);
		setElapsed(0);
		setResult(null);
		setShowResult(false);
		setFlagMode(false);
		startedAt.current = null;
	}, [config.rows, config.cols, config.mines]);

	// Timer runs only while a game is in progress.
	useEffect(() => {
		if (board.status !== "playing") return;
		const id = setInterval(() => {
			if (startedAt.current) setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
		}, 250);
		return () => clearInterval(id);
	}, [board.status]);

	const finish = useCallback(
		(next: BoardModel) => {
			const won = next.status === "won";
			const seconds = startedAt.current ? Math.floor((Date.now() - startedAt.current) / 1000) : 0;
			setElapsed(seconds);
			const isRecord = recordResult({ difficulty: settings.difficulty, won, seconds });
			setResult({ won, seconds, isRecord });
			buzz(won ? "win" : "lose", settings.haptics);
			if (!won) {
				Animated.sequence(
					[10, -10, 8, -8, 4, 0].map((v) =>
						Animated.timing(shake, { toValue: v, duration: 55, useNativeDriver: true })
					)
				).start();
			}
			setTimeout(() => setShowResult(true), won ? 650 : 1100);
		},
		[recordResult, settings.difficulty, settings.haptics, shake]
	);

	const apply = useCallback(
		(next: BoardModel, pos: Coords) => {
			if (next === board) return;
			if (board.status === "ready" && next.status !== "ready") startedAt.current = Date.now();
			setOrigin(pos);
			setBoard(next);
			if (next.status === "won" || next.status === "lost") finish(next);
		},
		[board, finish]
	);

	const doReveal = useCallback(
		(pos: Coords) => {
			const cell = board.cells[pos.row][pos.col];
			if (cell.revealed && !settings.chording) return;
			const next = reveal(board, pos);
			if (next !== board) buzz("tap", settings.haptics);
			apply(next, pos);
		},
		[board, settings.chording, settings.haptics, apply]
	);

	const doFlag = useCallback(
		(pos: Coords) => {
			if (board.status === "ready") return; // nothing to flag before the first reveal
			const next = toggleFlag(board, pos);
			if (next !== board) buzz("flag", settings.haptics);
			apply(next, pos);
		},
		[board, settings.haptics, apply]
	);

	const onPress = useCallback(
		(pos: Coords) => {
			const cell = board.cells[pos.row][pos.col];
			if (flagMode && !cell.revealed) doFlag(pos);
			else doReveal(pos);
		},
		[board, flagMode, doFlag, doReveal]
	);

	const onLongPress = useCallback(
		(pos: Coords) => {
			if (flagMode) doReveal(pos);
			else if (settings.longPressFlag) doFlag(pos);
		},
		[flagMode, settings.longPressFlag, doFlag, doReveal]
	);

	const contentWidth = Math.min(width, MAX_WIDTH);
	const boardWidth = contentWidth - 40;
	const minesLeft = board.mines - flagCount(board);
	const done = board.status === "won" || board.status === "lost";
	const pct = progress(board);

	return (
		<View className="flex-1 items-center bg-background pt-safe-offset-3">
			<View className="w-full max-w-[560px] px-5">
				<View className="flex-row items-center gap-3 py-2.5">
					<RoundButton icon="chevron-back" label="Back to home" onPress={onHome} size={44} />
					<Text className="ml-1 flex-1 font-jost-bold text-[30px] tracking-[0.3px] text-foreground" numberOfLines={1}>
						{title}
					</Text>
					<RoundButton icon="refresh" label="New game" onPress={newGame} size={44} />
					<RoundButton icon="settings-outline" label="Settings" onPress={onSettings} size={44} />
				</View>

				<View className="mt-4.5 flex-row items-center justify-between">
					{settings.showTimer ? (
						<InsetPill
							icon={<Ionicons name="stopwatch-outline" size={24} className="text-foreground" />}
							text={formatTime(elapsed)}
							className="min-w-37.5"
						/>
					) : (
						<View />
					)}
					<InsetPill
						icon={<MaterialCommunityIcons name="bomb" size={24} className="text-foreground" />}
						text={`${minesLeft}`}
						className="min-w-27.5"
						textClassName={minesLeft < 0 ? "text-danger" : undefined}
					/>
				</View>

				<View className="mt-5 h-1.5 overflow-hidden rounded-full bg-surface shadow-pressed">
					<View
						className={cn("h-full rounded-full", board.status === "lost" ? "bg-danger" : "bg-accent")}
						style={{ width: `${Math.round(pct * 100)}%` }}
					/>
				</View>
			</View>

			<ScrollView
				className="flex-1 self-stretch"
				contentContainerClassName="grow justify-center px-5 py-5.5"
				showsVerticalScrollIndicator={false}
			>
				<Animated.View style={{ transform: [{ translateX: shake }] }}>
					<Board board={board} width={boardWidth} onPress={onPress} onLongPress={onLongPress} origin={origin} />
				</Animated.View>
			</ScrollView>

			<View className="w-full max-w-[560px] gap-2.5 px-5 pt-1.5 pb-safe-offset-4">
				{done && !showResult && result ? (
					<RoundBanner
						won={result.won}
						onPress={() => setShowResult(true)}
						text={result.won ? "Field cleared — see results" : "Boom! — see results"}
					/>
				) : (
					<>
						<Segmented
							value={flagMode ? "flag" : "dig"}
							onChange={(v) => setFlagMode(v === "flag")}
							options={[
								{ value: "dig", label: "Reveal", icon: "finger-print-outline" },
								{ value: "flag", label: "Flag", icon: "flag-outline" },
							]}
						/>
						<Text className="text-center font-jost-medium text-[13px] text-faint">
							{board.status === "ready"
								? "Tap any tile to start. Your first tap is always safe."
								: settings.longPressFlag
									? flagMode
										? "Long-press to reveal while in flag mode."
										: "Long-press a tile to flag it."
									: " "}
						</Text>
					</>
				)}
			</View>

			{showResult && result && (
				<ResultOverlay
					won={result.won}
					seconds={result.seconds}
					isRecord={result.isRecord}
					stats={stats[settings.difficulty]}
					cleared={pct}
					difficultyLabel={title}
					onPlayAgain={newGame}
					onViewBoard={() => setShowResult(false)}
					onHome={onHome}
				/>
			)}
		</View>
	);
}

function RoundBanner({ won, text, onPress }: { won: boolean; text: string; onPress: () => void }) {
	return (
		<Text
			onPress={onPress}
			accessibilityRole="button"
			className={cn(
				"overflow-hidden rounded-md py-4 text-center font-jost-bold text-[17px] text-on-accent shadow-raised-tile",
				won ? "bg-tile" : "bg-tile-exploded"
			)}
		>
			{text}
		</Text>
	);
}
