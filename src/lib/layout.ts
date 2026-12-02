import { useWindowDimensions } from 'react-native';

/** Desktop / big tablet: wide enough for side tabs and side-by-side columns. */
export const WIDE_AT = 1000;

export function useWide() {
  const { width } = useWindowDimensions();
  return width >= WIDE_AT;
}
