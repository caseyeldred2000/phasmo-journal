import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';

const KEY = 'phasmo-journal/review/v1';
const DAY = 86_400_000;

type State = { solved: number; askedAt: number | null };

/** The App Store page, opened on its “Write a Review” sheet. */
export const WRITE_REVIEW_URL = 'https://apps.apple.com/app/id6844177331?action=write-review';

/**
 * Call when the journal narrows a contract down to one ghost. After the third
 * solve it asks iOS for its rating sheet, then waits 4 months before asking again
 * (iOS itself also limits this to 3 times a year).
 */
export async function noteSolved() {
  if (Platform.OS === 'web') return;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const s: State = raw ? JSON.parse(raw) : { solved: 0, askedAt: null };
    s.solved += 1;
    const due = s.solved >= 3 && (s.askedAt === null || Date.now() - s.askedAt > 120 * DAY);
    if (due && (await StoreReview.isAvailableAsync()) && (await StoreReview.hasAction())) {
      s.askedAt = Date.now();
      await AsyncStorage.setItem(KEY, JSON.stringify(s));
      // Give the "It's a …" card a moment on screen first.
      setTimeout(() => StoreReview.requestReview().catch(() => {}), 1500);
      return;
    }
    await AsyncStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // Ratings are a nice-to-have; never let them break the journal.
  }
}
