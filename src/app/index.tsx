import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "../components/styled";
import { Body, Button, Card, RoundButton } from "../components/ui";
import { DIFFICULTIES, DifficultyId, formatTime } from "../game/presets";
import { useStore } from "../store";
import { NUMBER_TEXT, cn } from "../theme";

export default function HomeScreen() {
	const router = useRouter();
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
			className="bg-background"	
			contentContainerClassName="w-full max-w-[560px] self-center px-5.5 pt-safe-offset-4 pb-safe-offset-7.5"
		>
			<View className="flex-row items-center">
				<View className="flex-1" />
				<RoundButton icon="settings-outline" label="Settings" onPress={() => router.push("/settings")} />
			</View>

			<Logo />
			<Text className="mt-5 text-center font-jost-bold text-[40px] text-foreground">Minesweeper</Text>
			<Body className="mb-6.5 text-center">Clear the field without touching a mine.</Body>

			<View className="gap-4">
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
								className={cn(
									"flex-row items-center gap-3.5 rounded-lg bg-surface px-4.5 py-4",
									active ? "shadow-pressed" : "shadow-raised"
								)}
							>
								<View
									className={cn(
										"size-6.5 items-center justify-center rounded-full",
										active ? "bg-accent shadow-raised-tile" : "bg-surface shadow-pressed"
									)}
								>
									{active && <Ionicons name="checkmark" size={16} className="text-on-accent" />}
								</View>
								<View className="flex-1">
									<Text className={cn("font-jost-bold text-[19px]", active ? "text-accent" : "text-foreground")}>
										{o.label}
									</Text>
									<Text className="font-jost-medium text-[13px] text-muted">{o.size}</Text>
								</View>
								<View className="items-end">
									<Text className="font-jost-medium text-[13px] text-faint">Best</Text>
									<Text className="font-jost-bold text-[16px] text-foreground tabular-digits">
										{best !== null ? formatTime(best) : "—"}
									</Text>
								</View>
							</View>
						</Pressable>
					);
				})}
			</View>

			<Button label="Play" icon="play" onPress={() => router.push("/game")} className="mt-7.5" />

			<Card className="mt-7.5 flex-row px-1.5 py-4.5">
				<StatBox label="Played" value={`${s.played}`} />
				<StatBox label="Win rate" value={`${winRate}%`} />
				<StatBox label="Streak" value={`${s.streak}`} />
				<StatBox label="Best streak" value={`${s.bestStreak}`} />
			</Card>
		</ScrollView>
	);
}

function StatBox({ label, value }: { label: string; value: string }) {
	return (
		<View className="flex-1 items-center gap-0.5">
			<Text className="font-jost-bold text-[22px] text-foreground">{value}</Text>
			<Text className="font-jost-medium text-[12px] text-muted">{label}</Text>
		</View>
	);
}

/** A small 3×3 board echoing the game tiles. */
function Logo() {
	const layout: (number | "h" | "f")[] = ["h", 2, 1, 1, "h", "f", 1, 2, "h"];
	return (
		<View className="mt-1.5 w-39 flex-row flex-wrap gap-2.5 self-center">
			{layout.map((v, i) => {
				const hidden = v === "h" || v === "f";
				return (
					<View
						key={i}
						className={cn(
							"size-11 items-center justify-center rounded-sm",
							hidden ? "bg-tile shadow-raised-tile" : "bg-tile-revealed shadow-raised-sm"
						)}
					>
						{v === "f" && <MaterialCommunityIcons name="flag-variant" size={20} className="text-tile-icon" />}
						{typeof v === "number" && (
							<Text className={cn("font-jost-bold text-[20px]", NUMBER_TEXT[v])}>{v}</Text>
						)}
					</View>
				);
			})}
		</View>
	);
}
