import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "../components/styled";
import { Card, Row, RoundButton, SectionTitle, Segmented, Stepper, ToggleRow } from "../components/ui";
import { CUSTOM_LIMITS, DIFFICULTIES, DifficultyId, formatTime } from "../game/presets";
import { ThemeMode, useStore } from "../store";
import { NUMBER_TEXT, cn } from "../theme";

export default function SettingsScreen() {
	const router = useRouter();
	// On web, Settings can be opened directly by URL with nothing to go back to.
	const onBack = () => (router.canGoBack() ? router.back() : router.replace("/"));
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
		<View className="flex-1 bg-background">
			<ScrollView contentContainerClassName="w-full max-w-[560px] self-center px-5.5 pt-safe-offset-3 pb-safe-offset-10">
				<View className="flex-row items-center gap-4 py-2.5">
					<RoundButton icon="chevron-back" label="Back" onPress={onBack} size={44} />
					<Text className="font-jost-bold text-[30px] text-foreground">Settings</Text>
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
				<Text className="mt-3 ml-1.5 font-jost-medium text-[13px] text-muted">
					{settings.difficulty === "custom"
						? "Build your own board below."
						: (() => {
								const d = DIFFICULTIES.find((x) => x.id === settings.difficulty)!;
								return `${d.blurb}: ${d.cols}×${d.rows} board with ${d.mines} mines.`;
							})()}{" "}
					Changes start a new game.
				</Text>
				{settings.difficulty === "custom" && (
					<Card className="mt-4">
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
					<View className="flex-row px-4 pt-4 pb-2.5">
						{["", "Played", "Won", "Best", "Streak"].map((h, i) => (
							<Text
								key={i}
								className={cn("font-jost-semibold text-[14px] text-faint", i === 0 ? "flex-[1.4]" : "flex-1 text-center")}
							>
								{h}
							</Text>
						))}
					</View>
					{rows.map((r) => {
						const s = stats[r.id];
						return (
							<View key={r.id} className="flex-row px-4 py-2.5">
								<Text className="flex-[1.4] font-jost-bold text-[14px] text-foreground">{r.label}</Text>
								<StatCell>{s.played}</StatCell>
								<StatCell>{s.won}</StatCell>
								<StatCell>{s.bestTime !== null ? formatTime(s.bestTime) : "—"}</StatCell>
								<StatCell>{s.bestStreak}</StatCell>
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
						right={<Ionicons name="chevron-forward" size={18} className="text-faint" />}
						last
					/>
				</Card>

				<SectionTitle>How to play</SectionTitle>
				<Card className="gap-3.5 p-4.5">
					<Rule icon={<Ionicons name="finger-print-outline" size={18} className="text-accent" />}>
						Tap a tile to reveal it. Your first tap never hits a mine.
					</Rule>
					<Rule icon={<Text className={cn("font-jost-bold text-[17px]", NUMBER_TEXT[2])}>2</Text>}>
						A number tells you how many mines touch that tile.
					</Rule>
					<Rule icon={<MaterialCommunityIcons name="flag-variant" size={18} className="text-accent" />}>
						Flag tiles you think hide a mine, using long-press or Flag mode.
					</Rule>
					<Rule icon={<Ionicons name="trophy-outline" size={18} className="text-accent" />}>
						Reveal every safe tile to win.
					</Rule>
				</Card>

				<Text className="mt-7.5 text-center font-jost-medium text-[13px] text-faint">Minesweeper 2.0</Text>
			</ScrollView>
		</View>
	);
}

function StatCell({ children }: { children: React.ReactNode }) {
	return (
		<Text className="flex-1 text-center font-jost-semibold text-[14px] text-foreground tabular-digits">{children}</Text>
	);
}

function Rule({ icon, children }: { icon: React.ReactNode; children: string }) {
	return (
		<View className="flex-row items-center gap-3.5">
			<View className="size-9 items-center justify-center rounded-sm bg-surface shadow-raised-sm">{icon}</View>
			<Text className="flex-1 font-jost-medium text-[15px] leading-[21px] text-foreground">{children}</Text>
		</View>
	);
}
