export type AndroidEra = 'gingerbread' | 'kitkat' | 'oreo' | 'material_you';

export interface Position {
  x: number;
  y: number;
}

export interface AndroidVersionInfo {
  version: string;
  name: string;
  dessert: string;
  year: string;
  apiLevel: number;
  color: string;
  emoji: string;
  description: string;
}

export interface GameSettings {
  era: AndroidEra;
  speed: 'slow' | 'normal' | 'fast';
  wrapEnabled: boolean;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  controlType: 'dpad' | 'swipe' | 'buttons';
}

export interface GameStats {
  score: number;
  highScore: number;
  unlockedVersions: string[]; // List of dessert names unlocked
  currentDessertIndex: number;
}
