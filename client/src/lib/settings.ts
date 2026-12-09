// Device-level preferences (rest timer). Stored separately from workout data and not part of backups.
export interface Settings {
  restSeconds: number;
  autoStart: boolean;
  sound: boolean;
}

export const DEFAULT_SETTINGS: Settings = { restSeconds: 180, autoStart: true, sound: true };
export const MIN_REST = 5;
export const MAX_REST = 3600;

const KEY = 'fittrack:settings:v1';

export function clampRest(seconds: number): number {
  if (!Number.isFinite(seconds)) return DEFAULT_SETTINGS.restSeconds;
  return Math.min(MAX_REST, Math.max(MIN_REST, Math.round(seconds)));
}

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings> | null;
    return {
      restSeconds: clampRest(Number(parsed?.restSeconds ?? DEFAULT_SETTINGS.restSeconds)),
      autoStart: typeof parsed?.autoStart === 'boolean' ? parsed.autoStart : DEFAULT_SETTINGS.autoStart,
      sound: typeof parsed?.sound === 'boolean' ? parsed.sound : DEFAULT_SETTINGS.sound,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Preferences are optional; ignore storage failures.
  }
}
