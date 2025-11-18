import type { Wallpaper } from '../types';

const WALLPAPERS_KEY = 'perfectAI_wallpapers';
const PASSWORD_HASH_KEY = 'perfectAI_passwordHash';
const SECRET_IDS_KEY = 'perfectAI_secretWallpaperIds';
const SETTINGS_KEY = 'perfectAI_settings';

// Wallpaper Storage
export const saveWallpapers = (wallpapers: Wallpaper[]): void => {
  try {
    localStorage.setItem(WALLPAPERS_KEY, JSON.stringify(wallpapers));
  } catch (error) {
    console.error('Failed to save wallpapers to localStorage:', error);
  }
};

export const loadWallpapers = (): Wallpaper[] => {
  try {
    const storedWallpapers = localStorage.getItem(WALLPAPERS_KEY);
    return storedWallpapers ? JSON.parse(storedWallpapers) : [];
  } catch (error) {
    console.error('Failed to load wallpapers from localStorage:', error);
    return [];
  }
};

// Password Hash Storage
export const savePasswordHash = (hash: string | null): void => {
  try {
    if (hash) {
      localStorage.setItem(PASSWORD_HASH_KEY, hash);
    } else {
      localStorage.removeItem(PASSWORD_HASH_KEY);
    }
  } catch (error) {
    console.error('Failed to save password hash to localStorage:', error);
  }
};

export const loadPasswordHash = (): string | null => {
  try {
    return localStorage.getItem(PASSWORD_HASH_KEY);
  } catch (error) {
    console.error('Failed to load password hash from localStorage:', error);
    return null;
  }
};

// Secret Wallpaper IDs Storage
export const saveSecretWallpaperIds = (ids: string[]): void => {
  try {
    localStorage.setItem(SECRET_IDS_KEY, JSON.stringify(ids));
  } catch (error) {
    console.error('Failed to save secret wallpaper IDs to localStorage:', error);
  }
};

export const loadSecretWallpaperIds = (): string[] => {
  try {
    const storedIds = localStorage.getItem(SECRET_IDS_KEY);
    return storedIds ? JSON.parse(storedIds) : [];
  } catch (error) {
    console.error('Failed to load secret wallpaper IDs from localStorage:', error);
    return [];
  }
};

// Settings Storage (Name, etc.)
export interface UserSettings {
  userName: string;
}

export const saveSettings = (settings: UserSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings to localStorage:', error);
  }
};

export const loadSettings = (): UserSettings => {
  try {
    const storedSettings = localStorage.getItem(SETTINGS_KEY);
    return storedSettings ? JSON.parse(storedSettings) : { userName: 'Guest' };
  } catch (error) {
    console.error('Failed to load settings from localStorage:', error);
    return { userName: 'Guest' };
  }
};
