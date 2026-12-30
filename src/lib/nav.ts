import { type Href } from 'expo-router';

/** Expo typed routes lag until the dev server regenerates `.expo/types`. */
export function href(path: string): Href {
  return path as Href;
}
