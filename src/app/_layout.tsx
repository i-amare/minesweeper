import { Jost_500Medium, Jost_600SemiBold, Jost_700Bold, useFonts } from "@expo-google-fonts/jost";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { View, useColorScheme } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StoreProvider, useStore } from "../store";
import { ThemeProvider, dark, light } from "../theme";
import "../global.css";

export default function RootLayout() {
	const [fontsLoaded] = useFonts({ Jost_500Medium, Jost_600SemiBold, Jost_700Bold });
	return (
		<SafeAreaProvider>
			<StoreProvider>{fontsLoaded ? <RootStack /> : null}</StoreProvider>
		</SafeAreaProvider>
	);
}

function RootStack() {
	const { ready, settings } = useStore();
	const scheme = useColorScheme();

	const isDark = settings.theme === "system" ? scheme === "dark" : settings.theme === "dark";
	const palette = isDark ? dark : light;

	if (!ready) {
		return (
			<ThemeProvider palette={palette}>
				<View className="flex-1 bg-background" />
			</ThemeProvider>
		);
	}

	return (
		<ThemeProvider palette={palette}>
			<StatusBar style={isDark ? "light" : "dark"} />
			<Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette["--background"] } }}>
				<Stack.Screen name="index" />
				{/* No swipe-back here: a stray edge swipe on the board would throw away the round. */}
				<Stack.Screen name="game" options={{ gestureEnabled: false }} />
				<Stack.Screen name="settings" />
			</Stack>
		</ThemeProvider>
	);
}
