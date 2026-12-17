import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, Text, View, useWindowDimensions } from "react-native";
import { formatTime } from "../game/presets";
import { DifficultyStats } from "../store";
import { cn } from "../theme";
import { AnimatedView, Ionicons, MaterialCommunityIcons } from "./styled";
import { Body, Button, Card, IconName, InsetPill } from "./ui";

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
		<AnimatedView
			className="absolute inset-0 items-center justify-center bg-overlay p-5.5"
			style={{ opacity: fade }}
		>
			{p.won && <Confetti />}
			<AnimatedView
				className="w-full max-w-[420px]"
				style={{
					transform: [
						{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
						{ translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
					],
				}}
			>
				<Card className="items-center gap-3.5 px-6.5 pt-7.5 pb-6.5">
					<AnimatedView
						className={cn(
							"mb-1.5 size-23 items-center justify-center rounded-lg",
							p.won ? "bg-tile shadow-raised-tile" : "bg-tile-exploded shadow-exploded-lg"
						)}
						style={{
							transform: [
								{ scale: badge },
								{ rotate: badge.interpolate({ inputRange: [0, 1], outputRange: ["-30deg", "0deg"] }) },
							],
						}}
					>
						{p.won ? (
							<Ionicons name="trophy" size={44} className="text-tile-icon" />
						) : (
							<MaterialCommunityIcons name="bomb" size={46} className="text-tile-icon" />
						)}
					</AnimatedView>

					<Text className="font-jost-bold text-[32px] text-foreground">{p.won ? "Field cleared!" : "Game over"}</Text>
					<Body className="text-center">
						{p.won
							? p.isRecord
								? `A new personal best on ${p.difficultyLabel}.`
								: `You swept every mine on ${p.difficultyLabel}.`
							: `You hit a mine with ${Math.round(p.cleared * 100)}% of the field cleared.`}
					</Body>

					{p.won && p.isRecord && (
						<View className="flex-row items-center gap-1.5 rounded-full bg-gold px-3 py-1.25">
							<Ionicons name="star" size={14} className="text-on-accent" />
							<Text className="font-jost-bold text-[12px] tracking-[1.4px] text-on-accent">NEW RECORD</Text>
						</View>
					)}

					<View className="my-2.5 flex-row gap-3 self-stretch">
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
						className="self-stretch"
					/>
					<View className="mt-1 flex-row gap-3 self-stretch">
						<Button label="View board" icon="eye-outline" variant="secondary" onPress={p.onViewBoard} className="flex-1" />
						<Button label="Home" icon="home-outline" variant="secondary" onPress={p.onHome} className="flex-1" />
					</View>
				</Card>
			</AnimatedView>
		</AnimatedView>
	);
}

function Stat({ label, value, icon }: { label: string; value: string; icon: IconName }) {
	return (
		<View className="flex-1 items-center gap-2">
			<InsetPill
				icon={<Ionicons name={icon} size={16} className="text-accent" />}
				text={value}
				className="self-stretch"
				compact
			/>
			<Text className="font-jost-semibold text-[12px] tracking-[0.8px] text-muted">
				{label.toUpperCase()}
			</Text>
		</View>
	);
}

const CONFETTI_COLORS = ["bg-accent", "bg-gold", "bg-number-3", "bg-success", "bg-number-4"];

/** Falling confetti pieces in the theme's number colors. */
function Confetti() {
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
				color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
				round: Math.random() > 0.6,
			})),
		[width]
	);
	return (
		<View pointerEvents="none" className="absolute inset-0">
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
	/** Background color class. */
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
		<AnimatedView
			className={cn("absolute -top-5", p.color, p.round ? "rounded-full" : "rounded-[2px]")}
			style={{
				left: p.x,
				width: p.size,
				height: p.round ? p.size : p.size * 0.5,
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
