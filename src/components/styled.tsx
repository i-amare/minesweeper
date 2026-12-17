/** Components that only take a `style` prop, wrapped so they accept `className`. */
import { Ionicons as BaseIonicons, MaterialCommunityIcons as BaseMaterialCommunityIcons } from "@expo/vector-icons";
import { styled } from "nativewind";
import type { ComponentType } from "react";
import { Animated, ViewProps } from "react-native";

// The cast keeps the props type simple enough for TypeScript to resolve.
export const AnimatedView = styled(Animated.View as ComponentType<Animated.AnimatedProps<ViewProps>>, {
	className: "style",
});

// Color icons with a text class. `size` stays a prop, as it also sizes the glyph.
export const Ionicons = styled(BaseIonicons, { className: "style" });
export const MaterialCommunityIcons = styled(BaseMaterialCommunityIcons, { className: "style" });
