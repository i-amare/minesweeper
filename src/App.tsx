import { Jost_500Medium, Jost_600SemiBold, Jost_700Bold, useFonts } from "@expo-google-fonts/jost";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { View, useColorScheme } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DIFFICULTIES } from "./game/presets";
import { GameScreen } from "./screens/GameScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { StoreProvider, useStore } from "./store";
import { ThemeProvider, dark, light } from "./theme";

type Route = "home" | "game" | "settings";

export default function App() {
	const [fontsLoaded] = useFonts({ Jost_500Medium, Jost_600SemiBold, Jost_700Bold });
	return (
		<SafeAreaProvider>
			<StoreProvider>{fontsLoaded ? <Root /> : null}</StoreProvider>
		</SafeAreaProvider>
	);
}

function Root() {
	const { ready, settings, boardConfig } = useStore();
	const scheme = useColorScheme();
	const [route, setRoute] = useState<Route>("home");
	const [gameOpen, setGameOpen] = useState(false);
	const [returnTo, setReturnTo] = useState<Route>("home");

	const isDark = settings.theme === "system" ? scheme === "dark" : settings.theme === "dark";
	const theme = isDark ? dark : light;

	if (!ready) return <View style={{ flex: 1, backgroundColor: theme.background }} />;

	const title =
		settings.difficulty === "custom"
			? "Custom"
			: (DIFFICULTIES.find((d) => d.id === settings.difficulty)?.label ?? "Easy");

	// A new board starts whenever the board size or mine count changes.
	const gameKey = `${settings.difficulty}-${boardConfig.rows}x${boardConfig.cols}-${boardConfig.mines}`;

	const openSettings = (from: Route) => {
		setReturnTo(from);
		setRoute("settings");
	};

	return (
		<ThemeProvider theme={theme}>
			<StatusBar style={isDark ? "light" : "dark"} />
			<View style={{ flex: 1, backgroundColor: theme.background }}>
				{route === "home" && (
					<HomeScreen
						onPlay={() => {
							setGameOpen(true);
							setRoute("game");
						}}
						onSettings={() => openSettings("home")}
					/>
				)}
				{/* The game stays mounted under Settings so a round in progress isn't lost. */}
				{gameOpen && (
					<View style={{ flex: 1, display: route === "game" ? "flex" : "none" }}>
						<GameScreen
							key={gameKey}
							config={boardConfig}
							title={title}
							onHome={() => {
								setGameOpen(false);
								setRoute("home");
							}}
							onSettings={() => openSettings("game")}
						/>
					</View>
				)}
				{route === "settings" && <SettingsScreen onBack={() => setRoute(returnTo)} />}
			</View>
		</ThemeProvider>
	);
}
