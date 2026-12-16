import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Board } from "../components/Board";
import { ResultOverlay } from "../components/ResultOverlay";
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
import { fonts, useTheme } from "../theme";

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
	const t = useTheme();
	const insets = useSafeAreaInsets();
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
		<View style={[styles.root, { backgroundColor: t.background, paddingTop: insets.top + 12 }]}>
			<View style={[styles.column, { width: contentWidth }]}>
				<View style={styles.header}>
					<RoundButton icon="chevron-back" label="Back to home" onPress={onHome} size={44} />
					<Text style={[styles.title, { color: t.text }]} numberOfLines={1}>
						{title}
					</Text>
					<RoundButton icon="refresh" label="New game" onPress={newGame} size={44} />
					<RoundButton icon="settings-outline" label="Settings" onPress={onSettings} size={44} />
				</View>

				<View style={styles.hud}>
					{settings.showTimer ? (
						<InsetPill
							icon={<Ionicons name="stopwatch-outline" size={24} color={t.text} />}
							text={formatTime(elapsed)}
							style={styles.hudPill}
						/>
					) : (
						<View />
					)}
					<InsetPill
						icon={<MaterialCommunityIcons name="bomb" size={24} color={t.text} />}
						text={`${minesLeft}`}
						style={[styles.hudPill, { minWidth: 110 }]}
						color={minesLeft < 0 ? t.danger : t.text}
					/>
				</View>

				<View style={[styles.progressTrack, { backgroundColor: t.surface, boxShadow: t.shadow.inset }]}>
					<View
						style={{
							width: `${Math.round(pct * 100)}%`,
							height: "100%",
							borderRadius: 3,
							backgroundColor: board.status === "lost" ? t.danger : t.accent,
						}}
					/>
				</View>
			</View>

			<ScrollView
				style={{ flex: 1, alignSelf: "stretch" }}
				contentContainerStyle={styles.boardScroll}
				showsVerticalScrollIndicator={false}
			>
				<Animated.View style={{ transform: [{ translateX: shake }] }}>
					<Board board={board} width={boardWidth} onPress={onPress} onLongPress={onLongPress} origin={origin} />
				</Animated.View>
			</ScrollView>

			<View style={[styles.column, styles.footer, { width: contentWidth, paddingBottom: insets.bottom + 16 }]}>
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
						<Text style={[styles.hint, { color: t.textFaint }]}>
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
	const t = useTheme();
	return (
		<Text
			onPress={onPress}
			accessibilityRole="button"
			style={{
				textAlign: "center",
				paddingVertical: 16,
				borderRadius: 14,
				overflow: "hidden",
				fontFamily: fonts.bold,
				fontSize: 17,
				color: t.accentText,
				backgroundColor: won ? t.tile : t.tileExploded,
				boxShadow: t.shadow.tile,
			}}
		>
			{text}
		</Text>
	);
}

const styles = StyleSheet.create({
	root: { flex: 1, alignItems: "center" },
	column: { paddingHorizontal: 20 },
	header: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
	title: { flex: 1, fontFamily: fonts.bold, fontSize: 30, letterSpacing: 0.3, marginLeft: 4 },
	hud: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 18 },
	hudPill: { minWidth: 150 },
	progressTrack: { height: 6, borderRadius: 3, marginTop: 20, overflow: "hidden" },
	boardScroll: { paddingVertical: 22, paddingHorizontal: 20, flexGrow: 1, justifyContent: "center" },
	footer: { gap: 10, paddingTop: 6 },
	hint: { textAlign: "center", fontFamily: fonts.medium, fontSize: 13 },
});
