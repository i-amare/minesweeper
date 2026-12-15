import { Ionicons } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
	Animated,
	Pressable,
	PressableProps,
	StyleProp,
	StyleSheet,
	Text,
	TextStyle,
	View,
	ViewStyle,
} from "react-native";
import { fonts, radius, useTheme } from "../theme";

export type IconName = React.ComponentProps<typeof Ionicons>["name"];

/** A Pressable that shrinks slightly while pressed. */
export function Bouncy({
	style,
	containerStyle,
	children,
	scaleTo = 0.95,
	...rest
}: PressableProps & {
	style?: StyleProp<ViewStyle>;
	/** Layout style for the outer pressable (flex, alignSelf, margins). */
	containerStyle?: StyleProp<ViewStyle>;
	scaleTo?: number;
	children: React.ReactNode;
}) {
	const scale = useRef(new Animated.Value(1)).current;
	const to = (v: number) =>
		Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
	return (
		<Pressable onPressIn={() => to(scaleTo)} onPressOut={() => to(1)} style={containerStyle} {...rest}>
			<Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
		</Pressable>
	);
}

export function Title({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
	const t = useTheme();
	return <Text style={[{ color: t.text, fontFamily: fonts.bold, fontSize: 28 }, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
	const t = useTheme();
	return (
		<Text style={[{ color: t.textMuted, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 }, style]}>
			{children}
		</Text>
	);
}

type ButtonVariant = "primary" | "secondary";

export function Button({
	label,
	icon,
	onPress,
	variant = "primary",
	style,
}: {
	label: string;
	icon?: IconName;
	onPress: () => void;
	variant?: ButtonVariant;
	style?: StyleProp<ViewStyle>;
}) {
	const t = useTheme();
	const primary = variant === "primary";
	const fg = primary ? t.accentText : t.text;
	return (
		<Bouncy
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			style={[
				styles.button,
				primary
					? { backgroundColor: t.accent, boxShadow: t.shadow.tile }
					: { backgroundColor: t.surface, boxShadow: t.shadow.raised },
			]}
			containerStyle={style}
		>
			{icon && <Ionicons name={icon} size={20} color={fg} />}
			<Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
		</Bouncy>
	);
}

/** The round embossed button used for the gear, back and restart icons. */
export function RoundButton({
	icon,
	onPress,
	label,
	size = 48,
}: {
	icon: IconName;
	onPress: () => void;
	label: string;
	size?: number;
}) {
	const t = useTheme();
	return (
		<Bouncy
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			hitSlop={6}
			scaleTo={0.9}
			style={{
				width: size,
				height: size,
				borderRadius: size / 2,
				backgroundColor: t.surface,
				boxShadow: t.shadow.raised,
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<Ionicons name={icon} size={size * 0.46} color={t.text} />
		</Bouncy>
	);
}

/** A raised neumorphic panel. */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
	const t = useTheme();
	return (
		<View style={[{ backgroundColor: t.surface, borderRadius: radius.lg, boxShadow: t.shadow.raised }, style]}>
			{children}
		</View>
	);
}

/** Pressed-in counter like the timer and mine pills in the design. */
export function InsetPill({
	icon,
	text,
	style,
	color,
}: {
	icon: React.ReactNode;
	text: string;
	style?: StyleProp<ViewStyle>;
	color?: string;
}) {
	const t = useTheme();
	return (
		<View
			style={[
				styles.pill,
				{
					backgroundColor: t.surface,
					boxShadow: `${t.shadow.raisedSm}, ${t.shadow.inset}`,
				},
				style,
			]}
		>
			{icon}
			<Text style={[styles.pillText, { color: color ?? t.text }]}>{text}</Text>
		</View>
	);
}

export function SectionTitle({ children }: { children: string }) {
	const t = useTheme();
	return <Text style={[styles.sectionTitle, { color: t.textFaint }]}>{children.toUpperCase()}</Text>;
}

/** Segmented control: an inset track with a raised chip for the selection. */
export function Segmented<T extends string>({
	options,
	value,
	onChange,
}: {
	options: { value: T; label: string; icon?: IconName }[];
	value: T;
	onChange: (v: T) => void;
}) {
	const t = useTheme();
	return (
		<View style={[styles.segmented, { backgroundColor: t.surface, boxShadow: t.shadow.inset }]}>
			{options.map((o) => {
				const active = o.value === value;
				return (
					<Pressable
						key={o.value}
						onPress={() => onChange(o.value)}
						accessibilityRole="button"
						accessibilityState={{ selected: active }}
						style={[
							styles.segment,
							active && { backgroundColor: t.accent, boxShadow: t.shadow.tile },
						]}
					>
						{o.icon && <Ionicons name={o.icon} size={16} color={active ? t.accentText : t.textMuted} />}
						<Text
							style={{
								fontFamily: fonts.semibold,
								fontSize: 14,
								color: active ? t.accentText : t.textMuted,
							}}
						>
							{o.label}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
}

/** A neumorphic on/off switch. */
export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
	const t = useTheme();
	const x = useRef(new Animated.Value(value ? 1 : 0)).current;
	React.useEffect(() => {
		Animated.spring(x, { toValue: value ? 1 : 0, useNativeDriver: true, bounciness: 8 }).start();
	}, [value, x]);
	return (
		<Pressable
			onPress={() => onChange(!value)}
			accessibilityRole="switch"
			accessibilityState={{ checked: value }}
			style={[styles.toggle, { backgroundColor: t.surface, boxShadow: t.shadow.inset }]}
		>
			<Animated.View
				style={[
					styles.knob,
					{
						backgroundColor: value ? t.accent : t.surface,
						boxShadow: value ? t.shadow.tile : t.shadow.raisedSm,
						transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 22] }) }],
					},
				]}
			/>
		</Pressable>
	);
}

export function Row({
	icon,
	title,
	subtitle,
	right,
	onPress,
	last,
}: {
	icon: IconName;
	title: string;
	subtitle?: string;
	right?: React.ReactNode;
	onPress?: () => void;
	last?: boolean;
}) {
	const t = useTheme();
	return (
		<Pressable
			onPress={onPress}
			disabled={!onPress}
			style={[styles.row, !last && { borderBottomWidth: 1, borderBottomColor: divider(t.dark) }]}
		>
			<View style={[styles.rowIcon, { backgroundColor: t.surface, boxShadow: t.shadow.raisedSm }]}>
				<Ionicons name={icon} size={18} color={t.accent} />
			</View>
			<View style={{ flex: 1 }}>
				<Text style={[styles.rowTitle, { color: t.text }]}>{title}</Text>
				{subtitle && <Text style={[styles.rowSubtitle, { color: t.textMuted }]}>{subtitle}</Text>}
			</View>
			{right}
		</Pressable>
	);
}

export function ToggleRow(props: {
	icon: IconName;
	title: string;
	subtitle?: string;
	value: boolean;
	onChange: (v: boolean) => void;
	last?: boolean;
}) {
	return (
		<Row
			{...props}
			onPress={() => props.onChange(!props.value)}
			right={<Toggle value={props.value} onChange={props.onChange} />}
		/>
	);
}

export function Stepper({
	label,
	value,
	min,
	max,
	onChange,
	last,
}: {
	label: string;
	value: number;
	min: number;
	max: number;
	onChange: (v: number) => void;
	last?: boolean;
}) {
	const t = useTheme();
	const pct = max > min ? (value - min) / (max - min) : 1;
	return (
		<View style={[styles.stepper, !last && { borderBottomWidth: 1, borderBottomColor: divider(t.dark) }]}>
			<View style={{ flex: 1, gap: 10 }}>
				<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
					<Text style={[styles.rowTitle, { color: t.text }]}>{label}</Text>
					<Text style={[styles.rowSubtitle, { color: t.textFaint }]}>
						{min}–{max}
					</Text>
				</View>
				<View style={[styles.track, { backgroundColor: t.surface, boxShadow: t.shadow.inset }]}>
					<View style={[styles.trackFill, { width: `${pct * 100}%`, backgroundColor: t.accent }]} />
				</View>
			</View>
			<View style={styles.stepperControls}>
				<StepButton icon="remove" disabled={value <= min} onPress={() => onChange(Math.max(min, value - 1))} />
				<Text style={[styles.stepperValue, { color: t.text }]}>{value}</Text>
				<StepButton icon="add" disabled={value >= max} onPress={() => onChange(Math.min(max, value + 1))} />
			</View>
		</View>
	);
}

function StepButton({ icon, onPress, disabled }: { icon: IconName; onPress: () => void; disabled: boolean }) {
	const t = useTheme();
	return (
		<Bouncy
			onPress={onPress}
			disabled={disabled}
			scaleTo={0.85}
			accessibilityLabel={icon === "add" ? "Increase" : "Decrease"}
			style={[
				styles.stepButton,
				{ backgroundColor: t.surface, boxShadow: t.shadow.raisedSm },
				disabled && { opacity: 0.35 },
			]}
		>
			<Ionicons name={icon} size={18} color={t.text} />
		</Bouncy>
	);
}

const divider = (dark: boolean) => (dark ? "rgba(255,255,255,0.05)" : "rgba(120,100,60,0.12)");

const styles = StyleSheet.create({
	button: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 10,
		paddingVertical: 16,
		paddingHorizontal: 22,
		borderRadius: radius.md,
	},
	buttonText: { fontSize: 18, fontFamily: fonts.bold, letterSpacing: 0.2 },
	pill: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 12,
		borderRadius: radius.sm + 2,
		paddingVertical: 12,
		paddingHorizontal: 20,
	},
	pillText: { fontSize: 20, fontFamily: fonts.bold, fontVariant: ["tabular-nums"], letterSpacing: 0.5 },
	sectionTitle: {
		fontSize: 13,
		fontFamily: fonts.bold,
		letterSpacing: 1.6,
		marginTop: 30,
		marginBottom: 14,
		marginLeft: 6,
	},
	segmented: { flexDirection: "row", borderRadius: radius.md, padding: 5, gap: 4 },
	segment: {
		flex: 1,
		flexDirection: "row",
		gap: 6,
		alignItems: "center",
		justifyContent: "center",
		paddingVertical: 11,
		borderRadius: radius.sm + 2,
	},
	toggle: { width: 54, height: 32, borderRadius: 16, padding: 4 },
	knob: { width: 24, height: 24, borderRadius: 12 },
	row: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 15, paddingHorizontal: 16 },
	rowIcon: { width: 36, height: 36, borderRadius: radius.sm + 2, alignItems: "center", justifyContent: "center" },
	rowTitle: { fontSize: 16, fontFamily: fonts.semibold },
	rowSubtitle: { fontSize: 13, fontFamily: fonts.medium, marginTop: 1 },
	stepper: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 16, paddingHorizontal: 16 },
	track: { height: 8, borderRadius: 4, overflow: "hidden" },
	trackFill: { height: 8, borderRadius: 4 },
	stepperControls: { flexDirection: "row", alignItems: "center", gap: 8 },
	stepButton: { width: 36, height: 36, borderRadius: radius.sm + 2, alignItems: "center", justifyContent: "center" },
	stepperValue: { fontSize: 18, fontFamily: fonts.bold, minWidth: 32, textAlign: "center", fontVariant: ["tabular-nums"] },
});
