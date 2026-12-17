# Minesweeper

A React Native (Expo) Minesweeper with a soft, neumorphic look in light and dark themes.

## Features

- Raised orange tiles, embossed revealed tiles, and light, dark or system theme
- Easy, Medium and Hard presets, plus a custom board (columns, rows, mines)
- The first tap is always safe and opens an area
- Tap to reveal, long-press or Flag mode to flag, tap a satisfied number to open its neighbours
- Game over and success screens with time, best time, streak and win rate (confetti on a win)
- Stats and settings saved on the device
- Haptic feedback on phones

## Running

Install dependencies with [bun](https://bun.sh):

```sh
bun install
```

Then start the app:

```sh
bun run start     # Expo dev server: scan the QR code with Expo Go
bun run ios       # iOS simulator
bun run android   # Android emulator
bun run web       # in the browser
```

## Development

```sh
bun test            # game engine tests
bun run typecheck   # TypeScript
```

Styling uses [NativeWind](https://www.nativewind.dev/v5) v5 (Tailwind CSS 4) classes. Inline `style` is only for values
computed at runtime, such as tile sizes and animations. Keep `nativewind`, `react-native-css` and the `lightningcss`
override at their pinned versions: they only work as a set.

Add native packages with `bunx expo install <package>` so their versions match the Expo SDK.

## Project layout

| Path | Contents |
| --- | --- |
| `src/game/engine.ts` | Pure game logic: board creation, reveal, flood fill, flags, chording |
| `src/game/presets.ts` | Difficulty presets and custom-board limits |
| `src/store.tsx` | Saved settings and statistics |
| `src/theme.tsx` | Light and dark palettes and shadows: restyle the app from here |
| `src/global.css` | Tailwind setup: names the palette as classes (`bg-surface`, `shadow-raised`), plus fonts and radii |
| `src/app/` | Expo Router routes: `_layout.tsx` (fonts, theme, navigation stack), `index.tsx` (home), `game.tsx`, `settings.tsx` |
| `src/components/` | Board, game-over/success overlay, shared UI |
