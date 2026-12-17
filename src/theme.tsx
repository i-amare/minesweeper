/**
 * Neumorphic light and dark palettes. Every color and shadow the app uses
 * lives here, so the whole look can be retuned from this one file. global.css
 * turns these variables into classes such as `bg-surface` and `shadow-raised`.
 */
import { VariableContextProvider } from "nativewind";
import React from "react";

const lightRaisedSm = "-2px -2px 4px rgba(255, 252, 240, 0.8), 2px 2px 5px rgba(170, 150, 105, 0.38)";
const lightPressed = "inset 3px 3px 6px rgba(170, 150, 105, 0.45), inset -3px -3px 6px rgba(255, 252, 240, 0.9)";

export const light = {
	"--background": "#EEE3C3",
	"--surface": "#EEE3C3",
	"--foreground": "#4C5F70",
	"--muted": "#7D8A90",
	"--faint": "#A99F86",
	"--accent": "#E2683F",
	"--on-accent": "#FFF6E6",
	"--success": "#5E9C76",
	"--danger": "#C5452C",
	"--gold": "#D99A2B",
	"--overlay": "rgba(84, 70, 44, 0.45)",
	"--divider": "rgba(120, 100, 60, 0.12)",

	// Hidden (unrevealed) tiles are raised orange squares, with flags and icons
	// drawn on top. Revealed tiles sit flush with the background.
	"--tile": "#E2683F",
	"--tile-icon": "#FFF4E2",
	"--tile-exploded": "#B8381F",
	"--tile-glow": "rgba(226, 104, 63, 0.45)",
	"--tile-revealed": "#EEE3C3",

	"--number-1": "#D0613A",
	"--number-2": "#D99A2B",
	"--number-3": "#6D8FAA",
	"--number-4": "#8A6BAE",
	"--number-5": "#B5452F",
	"--number-6": "#3E9C94",
	"--number-7": "#4C5F70",
	"--number-8": "#9A8F7D",

	"--shadow-raised": "-6px -6px 14px rgba(255, 252, 240, 0.85), 6px 6px 14px rgba(170, 150, 105, 0.5)",
	"--shadow-raised-sm": lightRaisedSm,
	"--shadow-pressed": lightPressed,
	"--shadow-pill": `${lightRaisedSm}, ${lightPressed}`,
	"--shadow-raised-tile":
		"0px 5px 10px rgba(226, 104, 63, 0.45), inset 2px 2px 3px rgba(255, 190, 150, 0.55), inset -2px -3px 4px rgba(160, 60, 30, 0.35)",
};

export type Palette = typeof light;

const darkRaisedSm = "-1px -1px 3px rgba(255, 245, 235, 0.06), 3px 3px 6px rgba(0, 0, 0, 0.6)";
const darkPressed = "inset 3px 3px 6px rgba(0, 0, 0, 0.6), inset -2px -2px 5px rgba(255, 245, 235, 0.05)";

export const dark: Palette = {
	"--background": "#1F1B19",
	"--surface": "#1F1B19",
	"--foreground": "#6E8596",
	"--muted": "#6B6560",
	"--faint": "#4F4945",
	"--accent": "#E2683F",
	"--on-accent": "#1F1B19",
	"--success": "#6FBF8E",
	"--danger": "#E25A43",
	"--gold": "#E0A33A",
	"--overlay": "rgba(0, 0, 0, 0.6)",
	"--divider": "rgba(255, 255, 255, 0.05)",

	"--tile": "#E2683F",
	"--tile-icon": "#FFF4E2",
	"--tile-exploded": "#9E2E1A",
	"--tile-glow": "rgba(226, 104, 63, 0.55)",
	"--tile-revealed": "#1F1B19",

	"--number-1": "#E2764C",
	"--number-2": "#E0A33A",
	"--number-3": "#8AA6BD",
	"--number-4": "#A98BD0",
	"--number-5": "#E25A43",
	"--number-6": "#4FB8AE",
	"--number-7": "#B9B1A8",
	"--number-8": "#8E8780",

	"--shadow-raised": "-5px -5px 12px rgba(255, 245, 235, 0.05), 6px 6px 14px rgba(0, 0, 0, 0.65)",
	"--shadow-raised-sm": darkRaisedSm,
	"--shadow-pressed": darkPressed,
	"--shadow-pill": `${darkRaisedSm}, ${darkPressed}`,
	"--shadow-raised-tile":
		"0px 0px 12px rgba(226, 104, 63, 0.55), inset 2px 2px 3px rgba(255, 190, 150, 0.45), inset -2px -3px 4px rgba(120, 40, 15, 0.4)",
};

/** Text color class for each adjacent-mine count (index 0 is never drawn). */
export const NUMBER_TEXT = [
	"",
	"text-number-1",
	"text-number-2",
	"text-number-3",
	"text-number-4",
	"text-number-5",
	"text-number-6",
	"text-number-7",
	"text-number-8",
];

export function ThemeProvider({ palette, children }: { palette: Palette; children: React.ReactNode }) {
	return <VariableContextProvider value={palette}>{children}</VariableContextProvider>;
}

/** Joins class names, skipping falsy ones: `cn("flex-1", active && "bg-accent")`. */
export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");
