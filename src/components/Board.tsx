import React, { memo, useEffect, useRef } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { Board as BoardModel, Cell, Coords } from "../game/engine";
import { NUMBER_TEXT, cn } from "../theme";
import { MaterialCommunityIcons } from "./styled";

interface TileProps {
	cell: Cell;
	row: number;
	col: number;
	size: number;
	onPress: (pos: Coords) => void;
	onLongPress: (pos: Coords) => void;
	/** Delay before the tile fades in after a reveal, for a ripple effect. */
	delay: number;
}

function TileView({ cell, row, col, size, onPress, onLongPress, delay }: TileProps) {
	const icon = Math.round(size * 0.5);
	const reveal = useRef(new Animated.Value(cell.revealed ? 1 : 0)).current;
	const wasRevealed = useRef(cell.revealed);

	useEffect(() => {
		if (cell.revealed && !wasRevealed.current) {
			reveal.setValue(0);
			Animated.timing(reveal, { toValue: 1, duration: 220, delay, useNativeDriver: true }).start();
		}
		if (!cell.revealed) reveal.setValue(0);
		wasRevealed.current = cell.revealed;
	}, [cell.revealed, delay, reveal]);

	let body: React.ReactNode = null;
	let face: string;

	if (!cell.revealed) {
		face = "bg-tile shadow-raised-tile";
		if (cell.flagged) {
			body = cell.wrongFlag ? (
				<MaterialCommunityIcons name="flag-remove" size={icon} className="text-tile-icon opacity-75" />
			) : (
				<MaterialCommunityIcons name="flag-variant" size={icon} className="text-tile-icon" />
			);
		}
	} else if (cell.mine) {
		face = cell.exploded ? "bg-tile-exploded shadow-exploded" : "bg-tile-revealed shadow-raised-sm";
		body = (
			<MaterialCommunityIcons
				name="bomb"
				size={icon}
				className={cell.exploded ? "text-tile-icon" : "text-danger"}
			/>
		);
	} else {
		face = "bg-tile-revealed shadow-raised-sm";
		if (cell.adjacent > 0) {
			body = (
				<Text
					className={cn("font-jost-bold", NUMBER_TEXT[cell.adjacent])}
					style={{ fontSize: Math.round(size * 0.46), lineHeight: Math.round(size * 0.6) }}
				>
					{cell.adjacent}
				</Text>
			);
		}
	}

	const label = !cell.revealed
		? cell.flagged
			? "Flagged tile"
			: "Hidden tile"
		: cell.mine
			? "Mine"
			: cell.adjacent
				? `${cell.adjacent}`
				: "Empty";

	return (
		<Pressable
			onPress={() => onPress({ row, col })}
			onLongPress={() => onLongPress({ row, col })}
			delayLongPress={280}
			accessibilityLabel={`Row ${row + 1}, column ${col + 1}: ${label}`}
			// Not `active:scale-90`: it sets CSS variables, which on iOS and Android
			// leaves the tile with its old theme after a light/dark switch.
			className={cell.revealed ? undefined : "active:transform-[scale(0.9)]"}
		>
			<View
				className={cn("items-center justify-center", face)}
				style={{ width: size, height: size, borderRadius: Math.round(size * 0.2) }}
			>
				{cell.revealed ? (
					<Animated.View
						style={{
							opacity: reveal,
							transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
						}}
					>
						{body}
					</Animated.View>
				) : (
					body
				)}
			</View>
		</Pressable>
	);
}

const Tile = memo(
	TileView,
	(a, b) =>
		a.cell.revealed === b.cell.revealed &&
		a.cell.flagged === b.cell.flagged &&
		a.cell.mine === b.cell.mine &&
		a.cell.adjacent === b.cell.adjacent &&
		a.cell.exploded === b.cell.exploded &&
		a.cell.wrongFlag === b.cell.wrongFlag &&
		a.size === b.size &&
		a.onPress === b.onPress &&
		a.onLongPress === b.onLongPress
);

export function Board({
	board,
	width,
	onPress,
	onLongPress,
	origin,
}: {
	board: BoardModel;
	/** Width available for the board, in points. */
	width: number;
	onPress: (pos: Coords) => void;
	onLongPress: (pos: Coords) => void;
	/** Last tapped cell; reveals ripple outward from it. */
	origin: Coords | null;
}) {
	const gapRatio = 0.2;
	const raw = width / (board.cols + (board.cols - 1) * gapRatio);
	const size = Math.max(22, Math.min(56, Math.floor(raw)));
	const gap = Math.max(3, Math.round(size * gapRatio));

	return (
		<View className="self-center" style={{ gap }}>
			{board.cells.map((row, r) => (
				<View key={r} className="flex-row" style={{ gap }}>
					{row.map((cell, c) => (
						<Tile
							key={c}
							cell={cell}
							row={r}
							col={c}
							size={size}
							onPress={onPress}
							onLongPress={onLongPress}
							delay={
								origin ? Math.min(400, (Math.abs(origin.row - r) + Math.abs(origin.col - c)) * 18) : 0
							}
						/>
					))}
				</View>
			))}
		</View>
	);
}
