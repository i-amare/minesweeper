import React, { useRef } from "react";
import { Animated, Pressable, PressableProps, Text, View } from "react-native";
import { cn } from "../theme";
import { AnimatedView, Ionicons } from "./styled";

export type IconName = React.ComponentProps<typeof Ionicons>["name"];

/** A Pressable that shrinks slightly while pressed. */
export function Bouncy({
	className,
	containerClassName,
	children,
	scaleTo = 0.95,
	...rest
}: PressableProps & {
	className?: string;
	/** Layout classes for the outer pressable (flex, self-*, margins). */
	containerClassName?: string;
	scaleTo?: number;
	children: React.ReactNode;
}) {
	const scale = useRef(new Animated.Value(1)).current;
	const to = (v: number) =>
		Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
	return (
		<Pressable onPressIn={() => to(scaleTo)} onPressOut={() => to(1)} className={containerClassName} {...rest}>
			<AnimatedView className={className} style={{ transform: [{ scale }] }}>
				{children}
			</AnimatedView>
		</Pressable>
	);
}

export function Title({ children, className }: { children: React.ReactNode; className?: string }) {
	return <Text className={cn("font-jost-bold text-[28px] text-foreground", className)}>{children}</Text>;
}

export function Body({ children, className }: { children: React.ReactNode; className?: string }) {
	return (
		<Text className={cn("font-jost-medium text-[15px] leading-[21px] text-muted", className)}>{children}</Text>
	);
}

type ButtonVariant = "primary" | "secondary";

export function Button({
	label,
	icon,
	onPress,
	variant = "primary",
	className,
}: {
	label: string;
	icon?: IconName;
	onPress: () => void;
	variant?: ButtonVariant;
	/** Layout classes for the outer pressable (flex, self-*, margins). */
	className?: string;
}) {
	const primary = variant === "primary";
	const fg = primary ? "text-on-accent" : "text-foreground";
	return (
		<Bouncy
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			className={cn(
				"flex-row items-center justify-center gap-2.5 rounded-md px-5.5 py-4",
				primary ? "bg-accent shadow-raised-tile" : "bg-surface shadow-raised"
			)}
			containerClassName={className}
		>
			{icon && <Ionicons name={icon} size={20} className={fg} />}
			<Text className={cn("font-jost-bold text-[18px] tracking-[0.2px]", fg)}>{label}</Text>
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
	size?: 44 | 48;
}) {
	return (
		<Bouncy
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			hitSlop={6}
			scaleTo={0.9}
			className={cn(
				"items-center justify-center rounded-full bg-surface shadow-raised",
				size === 44 ? "size-11" : "size-12"
			)}
		>
			<Ionicons name={icon} size={size * 0.46} className="text-foreground" />
		</Bouncy>
	);
}

/** A raised neumorphic panel. */
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
	return <View className={cn("rounded-lg bg-surface shadow-raised", className)}>{children}</View>;
}

/** Pressed-in counter like the timer and mine pills in the design. */
export function InsetPill({
	icon,
	text,
	className,
	textClassName = "text-foreground",
	compact,
}: {
	icon: React.ReactNode;
	text: string;
	/** Layout classes (min-w-*, self-*, margins). */
	className?: string;
	/** Text color class. */
	textClassName?: string;
	/** Tighter padding, for pills that share a row. */
	compact?: boolean;
}) {
	return (
		<View
			className={cn(
				"flex-row items-center justify-center rounded-sm bg-surface py-3 shadow-pill",
				compact ? "gap-1.5 px-1.5" : "gap-3 px-5",
				className
			)}
		>
			{icon}
			<Text className={cn("font-jost-bold text-[20px] tracking-[0.5px] tabular-digits", textClassName)}>{text}</Text>
		</View>
	);
}

export function SectionTitle({ children }: { children: string }) {
	return (
		<Text className="mt-7.5 mb-3.5 ml-1.5 font-jost-bold text-[13px] tracking-[1.6px] text-faint">
			{children.toUpperCase()}
		</Text>
	);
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
	return (
		<View className="flex-row gap-1 rounded-md bg-surface p-1.25 shadow-pressed">
			{options.map((o) => {
				const active = o.value === value;
				const fg = active ? "text-on-accent" : "text-muted";
				return (
					<Pressable
						key={o.value}
						onPress={() => onChange(o.value)}
						accessibilityRole="button"
						accessibilityState={{ selected: active }}
						className={cn(
							"flex-1 flex-row items-center justify-center gap-1.5 rounded-sm py-2.75",
							active && "bg-accent shadow-raised-tile"
						)}
					>
						{o.icon && <Ionicons name={o.icon} size={16} className={fg} />}
						<Text className={cn("font-jost-semibold text-[14px]", fg)}>{o.label}</Text>
					</Pressable>
				);
			})}
		</View>
	);
}

/** A neumorphic on/off switch. */
export function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
	const x = useRef(new Animated.Value(value ? 1 : 0)).current;
	React.useEffect(() => {
		Animated.spring(x, { toValue: value ? 1 : 0, useNativeDriver: true, bounciness: 8 }).start();
	}, [value, x]);
	return (
		<Pressable
			onPress={() => onChange(!value)}
			accessibilityRole="switch"
			accessibilityState={{ checked: value }}
			className="h-8 w-13.5 rounded-full bg-surface p-1 shadow-pressed"
		>
			<AnimatedView
				className={cn("size-6 rounded-full", value ? "bg-accent shadow-raised-tile" : "bg-surface shadow-raised-sm")}
				style={{
					transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 22] }) }],
				}}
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
	return (
		<Pressable
			onPress={onPress}
			disabled={!onPress}
			className={cn("flex-row items-center gap-3.5 px-4 py-3.75", !last && "border-b border-divider")}
		>
			<View className="size-9 items-center justify-center rounded-sm bg-surface shadow-raised-sm">
				<Ionicons name={icon} size={18} className="text-accent" />
			</View>
			<View className="flex-1">
				<Text className="font-jost-semibold text-[16px] text-foreground">{title}</Text>
				{subtitle && <Text className="mt-px font-jost-medium text-[13px] text-muted">{subtitle}</Text>}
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
	const pct = max > min ? (value - min) / (max - min) : 1;
	return (
		<View className={cn("flex-row items-center gap-4 p-4", !last && "border-b border-divider")}>
			<View className="flex-1 gap-2.5">
				<View className="flex-row justify-between">
					<Text className="font-jost-semibold text-[16px] text-foreground">{label}</Text>
					<Text className="mt-px font-jost-medium text-[13px] text-faint">
						{min}–{max}
					</Text>
				</View>
				<View className="h-2 overflow-hidden rounded-full bg-surface shadow-pressed">
					<View className="h-2 rounded-full bg-accent" style={{ width: `${pct * 100}%` }} />
				</View>
			</View>
			<View className="flex-row items-center gap-2">
				<StepButton icon="remove" disabled={value <= min} onPress={() => onChange(Math.max(min, value - 1))} />
				<Text className="min-w-8 text-center font-jost-bold text-[18px] text-foreground tabular-digits">{value}</Text>
				<StepButton icon="add" disabled={value >= max} onPress={() => onChange(Math.min(max, value + 1))} />
			</View>
		</View>
	);
}

function StepButton({ icon, onPress, disabled }: { icon: IconName; onPress: () => void; disabled: boolean }) {
	return (
		<Bouncy
			onPress={onPress}
			disabled={disabled}
			scaleTo={0.85}
			accessibilityLabel={icon === "add" ? "Increase" : "Decrease"}
			className={cn(
				"size-9 items-center justify-center rounded-sm bg-surface shadow-raised-sm",
				disabled && "opacity-35"
			)}
		>
			<Ionicons name={icon} size={18} className="text-foreground" />
		</Bouncy>
	);
}
