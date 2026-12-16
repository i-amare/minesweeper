import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Body, Button, Card, RoundButton } from "../components/ui";
import { DIFFICULTIES, DifficultyId, formatTime } from "../game/presets";
import { useStore } from "../store";
import { fonts, radius, useTheme } from "../theme";

export default function HomeScreen() {
	const router = useRouter();
	const t = useTheme();
	const insets = useSafeAreaInsets();
	const { width } = useWindowDimensions();
	const { settings, stats, updateSettings } = useStore();

	const options: { id: DifficultyId; label: string; blurb: string; size: string }[] = [
		...DIFFICULTIES.map((d) => ({
			id: d.id,
			label: d.label,
			blurb: d.blurb,
			size: `${d.cols}×${d.rows} · ${d.mines} mines`,
		})),
		{
			id: "custom",
			label: "Custom",
			blurb: "Your own rules",
			size: `${settings.custom.cols}×${settings.custom.rows} · ${settings.custom.mines} mines`,
		},
	];

	const s = stats[settings.difficulty];
	const winRate = s.played ? Math.round((s.won / s.played) * 100) : 0;

	return (
		<ScrollView
			style={{ backgroundColor: t.background }}
			contentContainerStyle={[
				styles.content,
				{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 30, width: Math.min(width, 560) },
			]}
		>
			<View style={styles.header}>
				<View style={{ flex: 1 }} />
				<RoundButton icon="settings-outline" label="Settings" onPress={() => router.push("/settings")} />
			</View>

			<Logo />
			<Text style={[styles.title, { color: t.text }]}>Minesweeper</Text>
			<Body style={{ textAlign: "center", marginBottom: 26 }}>Clear the field without touching a mine.</Body>

			<View style={{ gap: 16 }}>
				{options.map((o) => {
					const active = settings.difficulty === o.id;
					const best = stats[o.id].bestTime;
					return (
						<Pressable
							key={o.id}
							onPress={() => updateSettings({ difficulty: o.id })}
							accessibilityRole="radio"
							accessibilityState={{ checked: active }}
						>
							<View
								style={[
									styles.option,
									{
										backgroundColor: t.surface,
										boxShadow: active ? t.shadow.inset : t.shadow.raised,
									},
								]}
							>
								<View
									style={[
										styles.radio,
										active
											? { backgroundColor: t.accent, boxShadow: t.shadow.tile }
											: { backgroundColor: t.surface, boxShadow: t.shadow.inset },
									]}
								>
									{active && <Ionicons name="checkmark" size={16} color={t.accentText} />}
								</View>
								<View style={{ flex: 1 }}>
									<Text style={[styles.optionLabel, { color: active ? t.accent : t.text }]}>{o.label}</Text>
									<Text style={[styles.optionMeta, { color: t.textMuted }]}>{o.size}</Text>
								</View>
								<View style={{ alignItems: "flex-end" }}>
									<Text style={[styles.optionMeta, { color: t.textFaint }]}>Best</Text>
									<Text style={[styles.optionBest, { color: t.text }]}>
										{best !== null ? formatTime(best) : "—"}
									</Text>
								</View>
							</View>
						</Pressable>
					);
				})}
			</View>

			<Button label="Play" icon="play" onPress={() => router.push("/game")} style={{ marginTop: 30 }} />

			<Card style={styles.stats}>
				<StatBox label="Played" value={`${s.played}`} />
				<StatBox label="Win rate" value={`${winRate}%`} />
				<StatBox label="Streak" value={`${s.streak}`} />
				<StatBox label="Best streak" value={`${s.bestStreak}`} />
			</Card>
		</ScrollView>
	);
}

function StatBox({ label, value }: { label: string; value: string }) {
	const t = useTheme();
	return (
		<View style={{ flex: 1, alignItems: "center", gap: 2 }}>
			<Text style={{ color: t.text, fontFamily: fonts.bold, fontSize: 22 }}>{value}</Text>
			<Text style={{ color: t.textMuted, fontFamily: fonts.medium, fontSize: 12 }}>{label}</Text>
		</View>
	);
}

/** A small 3×3 board echoing the game tiles. */
function Logo() {
	const t = useTheme();
	const layout: (number | "h" | "f")[] = ["h", 2, 1, 1, "h", "f", 1, 2, "h"];
	return (
		<View style={styles.logo}>
			{layout.map((v, i) => {
				const hidden = v === "h" || v === "f";
				return (
					<View
						key={i}
						style={[
							styles.logoTile,
							hidden
								? { backgroundColor: t.tile, boxShadow: t.shadow.tile }
								: { backgroundColor: t.tileRevealed, boxShadow: t.shadow.raisedSm },
						]}
					>
						{v === "f" && <MaterialCommunityIcons name="flag-variant" size={20} color={t.tileIcon} />}
						{typeof v === "number" && (
							<Text style={{ color: t.numbers[v], fontFamily: fonts.bold, fontSize: 20 }}>{v}</Text>
						)}
					</View>
				);
			})}
		</View>
	);
}

const styles = StyleSheet.create({
	content: { paddingHorizontal: 22, alignSelf: "center" },
	header: { flexDirection: "row", alignItems: "center" },
	title: { fontFamily: fonts.bold, fontSize: 40, textAlign: "center", marginTop: 20 },
	logo: { width: 156, flexDirection: "row", flexWrap: "wrap", gap: 10, alignSelf: "center", marginTop: 6 },
	logoTile: { width: 44, height: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
	option: {
		flexDirection: "row",
		alignItems: "center",
		gap: 14,
		paddingVertical: 16,
		paddingHorizontal: 18,
		borderRadius: radius.lg,
	},
	radio: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
	optionLabel: { fontFamily: fonts.bold, fontSize: 19 },
	optionMeta: { fontFamily: fonts.medium, fontSize: 13 },
	optionBest: { fontFamily: fonts.bold, fontSize: 16, fontVariant: ["tabular-nums"] },
	stats: { flexDirection: "row", marginTop: 30, paddingVertical: 18, paddingHorizontal: 6 },
});

