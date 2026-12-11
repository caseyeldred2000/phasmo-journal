import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Light touches only, and never on the web (browser vibration feels broken).
const on = Platform.OS === 'ios' || Platform.OS === 'android';

/** A tick for toggles and chips. */
export function tick() {
  if (on) Haptics.selectionAsync().catch(() => {});
}

/** A firmer tap for timers and counters. */
export function thump() {
  if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

/** The journal narrowed it down to one ghost. */
export function success() {
  if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** Something doesn't add up (no ghost fits). */
export function warning() {
  if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
}
