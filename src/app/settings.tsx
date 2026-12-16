import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Row, RoundButton, SectionTitle, Segmented, Stepper, ToggleRow } from "../components/ui";
import { CUSTOM_LIMITS, DIFFICULTIES, DifficultyId, formatTime } from "../game/presets";
import { ThemeMode, useStore } from "../store";
import { fonts, useTheme } from "../theme";

export default function SettingsScreen() {
	const router = useRouter();
	// On web, Settings can be opened directly by URL with nothing to go back to.
	const onBack = () => (router.canGoBack() ? router.back() : router.replace("/"));
	const t = useTheme();
	const insets = useSafeAreaInsets();
	const { width } = useWindowDimensions();
	const { settings, stats, updateSettings, resetStats } = useStore();
	const [confirmReset, setConfirmReset] = useState(false);

	// The reset button asks for a second tap; the request expires after a few seconds.
	useEffect(() => {
		if (!confirmReset) return;
		const id = setTimeout(() => setConfirmReset(false), 3500);
		return () => clearTimeout(id);
	}, [confirmReset]);

	const c = settings.custom;
	const setCustom = (patch: Partial<typeof c>) => updateSettings({ custom: { ...c, ...patch } });
	const maxMines = CUSTOM_LIMITS.maxMines(c.rows, c.cols);

	const rows: { id: DifficultyId; label: string }[] = [
		...DIFFICULTIES.map((d) => ({ id: d.id, label: d.label })),
		{ id: "custom", label: "Custom" },
	];

	return (
		<View style={{ flex: 1, backgroundColor: t.background }}>
			<ScrollView
				contentContainerStyle={[
					styles.content,
					{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 40, width: Math.min(width, 560) },
				]}
			>
				<View style={styles.header}>
					<RoundButton icon="chevron-back" label="Back" onPress={onBack} size={44} />
					<Text style={[styles.title, { color: t.text }]}>Settings</Text>
				</View>

				<SectionTitle>Appearance</SectionTitle>
				<Segmented<ThemeMode>
					value={settings.theme}
					onChange={(theme) => updateSettings({ theme })}
					options={[
						{ value: "system", label: "System", icon: "phone-portrait-outline" },
						{ value: "light", label: "Light", icon: "sunny-outline" },
						{ value: "dark", label: "Dark", icon: "moon-outline" },
					]}
				/>

				<SectionTitle>Difficulty</SectionTitle>
				<Segmented<DifficultyId>
					value={settings.difficulty}
					onChange={(difficulty) => updateSettings({ difficulty })}
					options={rows.map((r) => ({ value: r.id, label: r.label }))}
				/>
				<Text style={[styles.note, { color: t.textMuted }]}>
					{settings.difficulty === "custom"
						? "Build your own board below."
						: (() => {
								const d = DIFFICULTIES.find((x) => x.id === settings.difficulty)!;
								return `${d.blurb}: ${d.cols}×${d.rows} board with ${d.mines} mines.`;
							})()}{" "}
					Changes start a new game.
				</Text>
				{settings.difficulty === "custom" && (
					<Card style={{ marginTop: 16 }}>
						<Stepper
							label="Columns"
							value={c.cols}
							min={CUSTOM_LIMITS.cols.min}
							max={CUSTOM_LIMITS.cols.max}
							onChange={(cols) => setCustom({ cols })}
						/>
						<Stepper
							label="Rows"
							value={c.rows}
							min={CUSTOM_LIMITS.rows.min}
							max={CUSTOM_LIMITS.rows.max}
							onChange={(rows) => setCustom({ rows })}
						/>
						<Stepper
							label="Mines"
							value={c.mines}
							min={CUSTOM_LIMITS.minMines}
							max={maxMines}
							onChange={(mines) => setCustom({ mines })}
							last
						/>
					</Card>
				)}

				<SectionTitle>Gameplay</SectionTitle>
				<Card>
					<ToggleRow
						icon="hand-left-outline"
						title="Long-press to flag"
						subtitle="Hold a tile to plant or remove a flag"
						value={settings.longPressFlag}
						onChange={(longPressFlag) => updateSettings({ longPressFlag })}
					/>
					<ToggleRow
						icon="flash-outline"
						title="Quick reveal"
						subtitle="Tap a number with all its flags placed to open its neighbours"
						value={settings.chording}
						onChange={(chording) => updateSettings({ chording })}
					/>
					<ToggleRow
						icon="stopwatch-outline"
						title="Show timer"
						value={settings.showTimer}
						onChange={(showTimer) => updateSettings({ showTimer })}
					/>
					<ToggleRow
						icon="phone-portrait-outline"
						title="Haptics"
						subtitle="Vibrate on taps, flags, wins and losses"
						value={settings.haptics}
						onChange={(haptics) => updateSettings({ haptics })}
						last
					/>
				</Card>

				<SectionTitle>Statistics</SectionTitle>
				<Card>
					<View style={[styles.statRow, styles.statHeader]}>
						{["", "Played", "Won", "Best", "Streak"].map((h, i) => (
							<Text key={i} style={[styles.statCell, i === 0 && styles.statFirst, { color: t.textFaint }]}>
								{h}
							</Text>
						))}
					</View>
					{rows.map((r) => {
						const s = stats[r.id];
						return (
							<View key={r.id} style={styles.statRow}>
								<Text style={[styles.statCell, styles.statFirst, { color: t.text, fontFamily: fonts.bold }]}>
									{r.label}
								</Text>
								<Text style={[styles.statCell, { color: t.text }]}>{s.played}</Text>
								<Text style={[styles.statCell, { color: t.text }]}>{s.won}</Text>
								<Text style={[styles.statCell, { color: t.text }]}>
									{s.bestTime !== null ? formatTime(s.bestTime) : "—"}
								</Text>
								<Text style={[styles.statCell, { color: t.text }]}>{s.bestStreak}</Text>
							</View>
						);
					})}
					<Row
						icon="trash-outline"
						title={confirmReset ? "Tap again to confirm" : "Reset statistics"}
						subtitle={confirmReset ? "This can't be undone" : undefined}
						onPress={() => {
							if (confirmReset) {
								resetStats();
								setConfirmReset(false);
							} else setConfirmReset(true);
						}}
						right={<Ionicons name="chevron-forward" size={18} color={t.textFaint} />}
						last
					/>
				</Card>

				<SectionTitle>How to play</SectionTitle>
				<Card style={{ padding: 18, gap: 14 }}>
					<Rule icon={<Ionicons name="finger-print-outline" size={18} color={t.accent} />}>
						Tap a tile to reveal it. Your first tap never hits a mine.
					</Rule>
					<Rule icon={<Text style={{ color: t.numbers[2], fontFamily: fonts.bold, fontSize: 17 }}>2</Text>}>
						A number tells you how many mines touch that tile.
					</Rule>
					<Rule icon={<MaterialCommunityIcons name="flag-variant" size={18} color={t.accent} />}>
						Flag tiles you think hide a mine, using long-press or Flag mode.
					</Rule>
					<Rule icon={<Ionicons name="trophy-outline" size={18} color={t.accent} />}>
						Reveal every safe tile to win.
					</Rule>
				</Card>

				<Text style={[styles.footer, { color: t.textFaint }]}>Minesweeper 2.0</Text>
			</ScrollView>
		</View>
	);
}

function Rule({ icon, children }: { icon: React.ReactNode; children: string }) {
	const t = useTheme();
	return (
		<View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
			<View style={[styles.ruleIcon, { backgroundColor: t.surface, boxShadow: t.shadow.raisedSm }]}>{icon}</View>
			<Text style={{ flex: 1, color: t.text, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 }}>{children}</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	content: { paddingHorizontal: 22, alignSelf: "center" },
	header: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 10 },
	title: { fontFamily: fonts.bold, fontSize: 30 },
	note: { fontFamily: fonts.medium, fontSize: 13, marginTop: 12, marginLeft: 6 },
	statRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 10 },
	statHeader: { paddingTop: 16 },
	statCell: { flex: 1, textAlign: "center", fontFamily: fonts.semibold, fontSize: 14, fontVariant: ["tabular-nums"] },
	statFirst: { flex: 1.4, textAlign: "left" },
	ruleIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
	footer: { textAlign: "center", fontFamily: fonts.medium, fontSize: 13, marginTop: 30 },
});
