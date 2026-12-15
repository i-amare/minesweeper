import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { formatTime } from "../game/presets";
import { DifficultyStats } from "../store";
import { fonts, radius, useTheme } from "../theme";
import { Body, Button, Card, InsetPill } from "./ui";

export interface ResultOverlayProps {
	won: boolean;
	seconds: number;
	isRecord: boolean;
	stats: DifficultyStats;
	/** Share of safe tiles cleared, 0–1 (shown on a loss). */
	cleared: number;
	difficultyLabel: string;
	onPlayAgain: () => void;
	onViewBoard: () => void;
	onHome: () => void;
}

export function ResultOverlay(p: ResultOverlayProps) {
	const t = useTheme();
	const fade = useRef(new Animated.Value(0)).current;
	const pop = useRef(new Animated.Value(0)).current;
	const badge = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
			Animated.spring(pop, { toValue: 1, useNativeDriver: true, bounciness: 10, speed: 12 }),
			Animated.sequence([
				Animated.delay(180),
				Animated.spring(badge, { toValue: 1, useNativeDriver: true, bounciness: 16, speed: 10 }),
			]),
		]).start();
	}, [fade, pop, badge]);

	const winRate = p.stats.played ? Math.round((p.stats.won / p.stats.played) * 100) : 0;

	return (
		<Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { backgroundColor: t.overlay, opacity: fade }]}>
			{p.won && <Confetti />}
			<Animated.View
				style={{
					width: "100%",
					maxWidth: 420,
					transform: [
						{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
						{ translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
					],
				}}
			>
				<Card style={styles.card}>
					<Animated.View
						style={[
							styles.badge,
							{
								backgroundColor: p.won ? t.tile : t.tileExploded,
								boxShadow: p.won ? t.shadow.tile : `0px 0px 18px ${t.tileGlow}`,
								transform: [
									{ scale: badge },
									{ rotate: badge.interpolate({ inputRange: [0, 1], outputRange: ["-30deg", "0deg"] }) },
								],
							},
						]}
					>
						{p.won ? (
							<Ionicons name="trophy" size={44} color={t.tileIcon} />
						) : (
							<MaterialCommunityIcons name="bomb" size={46} color={t.tileIcon} />
						)}
					</Animated.View>

					<Text style={[styles.title, { color: t.text }]}>{p.won ? "Field cleared!" : "Game over"}</Text>
					<Body style={{ textAlign: "center" }}>
						{p.won
							? p.isRecord
								? `A new personal best on ${p.difficultyLabel}.`
								: `You swept every mine on ${p.difficultyLabel}.`
							: `You hit a mine with ${Math.round(p.cleared * 100)}% of the field cleared.`}
					</Body>

					{p.won && p.isRecord && (
						<View style={[styles.record, { backgroundColor: t.gold }]}>
							<Ionicons name="star" size={14} color={t.accentText} />
							<Text style={[styles.recordText, { color: t.accentText }]}>NEW RECORD</Text>
						</View>
					)}

					<View style={styles.statsRow}>
						<Stat label="Time" value={formatTime(p.seconds)} icon="timer-outline" />
						{p.won ? (
							<Stat
								label="Best"
								value={p.stats.bestTime !== null ? formatTime(p.stats.bestTime) : "—"}
								icon="ribbon-outline"
							/>
						) : (
							<Stat label="Cleared" value={`${Math.round(p.cleared * 100)}%`} icon="grid-outline" />
						)}
						{p.won ? (
							<Stat label="Streak" value={`${p.stats.streak}`} icon="flame-outline" />
						) : (
							<Stat label="Win rate" value={`${winRate}%`} icon="stats-chart-outline" />
						)}
					</View>

					<Button
						label={p.won ? "Play again" : "Try again"}
						icon="refresh"
						onPress={p.onPlayAgain}
						style={{ alignSelf: "stretch" }}
					/>
					<View style={styles.secondaryRow}>
						<Button label="View board" icon="eye-outline" variant="secondary" onPress={p.onViewBoard} style={{ flex: 1 }} />
						<Button label="Home" icon="home-outline" variant="secondary" onPress={p.onHome} style={{ flex: 1 }} />
					</View>
				</Card>
			</Animated.View>
		</Animated.View>
	);
}

function Stat({ label, value, icon }: { label: string; value: string; icon: React.ComponentProps<typeof Ionicons>["name"] }) {
	const t = useTheme();
	return (
		<View style={{ flex: 1, alignItems: "center", gap: 8 }}>
			<InsetPill
				icon={<Ionicons name={icon} size={16} color={t.accent} />}
				text={value}
				style={{ alignSelf: "stretch", paddingHorizontal: 6, gap: 6 }}
			/>
			<Text style={{ color: t.textMuted, fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.8 }}>
				{label.toUpperCase()}
			</Text>
		</View>
	);
}

/** Falling confetti pieces in the theme's number colors. */
function Confetti() {
	const t = useTheme();
	const { width, height } = useWindowDimensions();
	const pieces = useMemo(
		() =>
			Array.from({ length: 36 }, (_, i) => ({
				x: Math.random() * width,
				size: 6 + Math.random() * 8,
				delay: Math.random() * 600,
				duration: 1800 + Math.random() * 1400,
				spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 540),
				drift: (Math.random() - 0.5) * 120,
				color: [t.accent, t.gold, t.numbers[3], t.success, t.numbers[4]][i % 5],
				round: Math.random() > 0.6,
			})),
		[width, t]
	);
	return (
		<View pointerEvents="none" style={StyleSheet.absoluteFill}>
			{pieces.map((piece, i) => (
				<ConfettiPiece key={i} {...piece} height={height} />
			))}
		</View>
	);
}

function ConfettiPiece(p: {
	x: number;
	size: number;
	delay: number;
	duration: number;
	spin: number;
	drift: number;
	color: string;
	round: boolean;
	height: number;
}) {
	const v = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		Animated.timing(v, {
			toValue: 1,
			duration: p.duration,
			delay: p.delay,
			easing: Easing.in(Easing.quad),
			useNativeDriver: true,
		}).start();
	}, [v, p.duration, p.delay]);
	return (
		<Animated.View
			style={{
				position: "absolute",
				left: p.x,
				top: -20,
				width: p.size,
				height: p.round ? p.size : p.size * 0.5,
				borderRadius: p.round ? p.size / 2 : 2,
				backgroundColor: p.color,
				opacity: v.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
				transform: [
					{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.height + 40] }) },
					{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
					{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.spin}deg`] }) },
				],
			}}
		/>
	);
}

const styles = StyleSheet.create({
	backdrop: { alignItems: "center", justifyContent: "center", padding: 22 },
	card: { padding: 26, paddingTop: 30, alignItems: "center", gap: 14 },
	badge: {
		width: 92,
		height: 92,
		borderRadius: radius.lg,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: 6,
	},
	title: { fontFamily: fonts.bold, fontSize: 32 },
	record: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		paddingHorizontal: 12,
		paddingVertical: 5,
		borderRadius: radius.pill,
	},
	recordText: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1.4 },
	statsRow: { flexDirection: "row", gap: 12, alignSelf: "stretch", marginVertical: 10 },
	secondaryRow: { flexDirection: "row", gap: 12, alignSelf: "stretch", marginTop: 4 },
});
