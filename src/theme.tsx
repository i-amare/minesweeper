/**
 * Neumorphic light and dark palettes. Every color and shadow the app uses
 * lives here, so the whole look can be retuned from this one file.
 */
import React, { createContext, useContext } from "react";

export interface Theme {
	dark: boolean;
	background: string;
	surface: string;
	text: string;
	textMuted: string;
	textFaint: string;
	accent: string;
	accentText: string;
	success: string;
	danger: string;
	gold: string;
	overlay: string;

	/** Hidden (unrevealed) tiles: the raised orange squares. */
	tile: string;
	tileGlow: string;
	/** Flags and icons drawn on top of orange tiles. */
	tileIcon: string;
	tileExploded: string;
	/** Revealed tiles sit flush with the background. */
	tileRevealed: string;
	numbers: string[];

	shadow: {
		/** Soft raised surface (cards, round buttons). */
		raised: string;
		/** Smaller raise for revealed tiles. */
		raisedSm: string;
		/** Pressed-in surface (counter pills, tracks). */
		inset: string;
		/** Glowing orange hidden tile. */
		tile: string;
	};
}

export const light: Theme = {
	dark: false,
	background: "#EEE3C3",
	surface: "#EEE3C3",
	text: "#4C5F70",
	textMuted: "#7D8A90",
	textFaint: "#A99F86",
	accent: "#E2683F",
	accentText: "#FFF6E6",
	success: "#5E9C76",
	danger: "#C5452C",
	gold: "#D99A2B",
	overlay: "rgba(84, 70, 44, 0.45)",

	tile: "#E2683F",
	tileGlow: "rgba(226, 104, 63, 0.45)",
	tileIcon: "#FFF4E2",
	tileExploded: "#B8381F",
	tileRevealed: "#EEE3C3",
	numbers: ["transparent", "#D0613A", "#D99A2B", "#6D8FAA", "#8A6BAE", "#B5452F", "#3E9C94", "#4C5F70", "#9A8F7D"],

	shadow: {
		raised: "-6px -6px 14px rgba(255, 252, 240, 0.85), 6px 6px 14px rgba(170, 150, 105, 0.5)",
		raisedSm: "-2px -2px 4px rgba(255, 252, 240, 0.8), 2px 2px 5px rgba(170, 150, 105, 0.38)",
		inset:
			"inset 3px 3px 6px rgba(170, 150, 105, 0.45), inset -3px -3px 6px rgba(255, 252, 240, 0.9)",
		tile:
			"0px 5px 10px rgba(226, 104, 63, 0.45), inset 2px 2px 3px rgba(255, 190, 150, 0.55), inset -2px -3px 4px rgba(160, 60, 30, 0.35)",
	},
};

export const dark: Theme = {
	dark: true,
	background: "#1F1B19",
	surface: "#1F1B19",
	text: "#6E8596",
	textMuted: "#6B6560",
	textFaint: "#4F4945",
	accent: "#E2683F",
	accentText: "#1F1B19",
	success: "#6FBF8E",
	danger: "#E25A43",
	gold: "#E0A33A",
	overlay: "rgba(0, 0, 0, 0.6)",

	tile: "#E2683F",
	tileGlow: "rgba(226, 104, 63, 0.55)",
	tileIcon: "#FFF4E2",
	tileExploded: "#9E2E1A",
	tileRevealed: "#1F1B19",
	numbers: ["transparent", "#E2764C", "#E0A33A", "#8AA6BD", "#A98BD0", "#E25A43", "#4FB8AE", "#B9B1A8", "#8E8780"],

	shadow: {
		raised: "-5px -5px 12px rgba(255, 245, 235, 0.05), 6px 6px 14px rgba(0, 0, 0, 0.65)",
		raisedSm: "-1px -1px 3px rgba(255, 245, 235, 0.06), 3px 3px 6px rgba(0, 0, 0, 0.6)",
		inset: "inset 3px 3px 6px rgba(0, 0, 0, 0.6), inset -2px -2px 5px rgba(255, 245, 235, 0.05)",
		tile:
			"0px 0px 12px rgba(226, 104, 63, 0.55), inset 2px 2px 3px rgba(255, 190, 150, 0.45), inset -2px -3px 4px rgba(120, 40, 15, 0.4)",
	},
};

export const fonts = {
	medium: "Jost_500Medium",
	semibold: "Jost_600SemiBold",
	bold: "Jost_700Bold",
};

export const radius = { sm: 8, md: 14, lg: 22, pill: 999 };

const ThemeContext = createContext<Theme>(light);

export function ThemeProvider({ theme, children }: { theme: Theme; children: React.ReactNode }) {
	return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
