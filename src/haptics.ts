import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

type Kind = "tap" | "flag" | "win" | "lose";

/** Fires a haptic pulse on phones; does nothing on web or when disabled. */
export function buzz(kind: Kind, enabled: boolean) {
	if (!enabled || Platform.OS === "web") return;
	const run = async () => {
		switch (kind) {
			case "tap":
				return Haptics.selectionAsync();
			case "flag":
				return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
			case "win":
				return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
			case "lose":
				return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
		}
	};
	run().catch(() => {});
}
