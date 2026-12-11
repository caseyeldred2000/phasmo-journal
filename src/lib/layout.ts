import { Platform, useWindowDimensions } from 'react-native';

/** Desktop / big tablet: wide enough for side tabs and side-by-side columns. */
export const WIDE_AT = 1000;

export function useWide() {
  const { width } = useWindowDimensions();
  return width >= WIDE_AT;
}

/** Where the evidence page lives: the home screen in the app, /journal on the website. */
export const EVIDENCE_PATH = Platform.OS === 'web' ? '/journal' : '/';
