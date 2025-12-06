import { CharacterProfile } from '../types';

const STORAGE_KEY = 'progression-fantasy-characters';
const ACTIVE_PROFILE_KEY = 'progression-fantasy-active-profile';

/**
 * Save all character profiles to localStorage
 */
export function saveProfiles(profiles: CharacterProfile[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  } catch (error) {
    console.error('Failed to save profiles:', error);
  }
}

/**
 * Load all character profiles from localStorage
 */
export function loadProfiles(): CharacterProfile[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Failed to load profiles:', error);
  }
  return [];
}

/**
 * Save a single profile (updates existing or adds new)
 */
export function saveProfile(profile: CharacterProfile): void {
  const profiles = loadProfiles();
  const index = profiles.findIndex(p => p.id === profile.id);

  if (index >= 0) {
    profiles[index] = profile;
  } else {
    profiles.push(profile);
  }

  saveProfiles(profiles);
}

/**
 * Delete a profile by ID
 */
export function deleteProfile(id: string): void {
  const profiles = loadProfiles();
  const filtered = profiles.filter(p => p.id !== id);
  saveProfiles(filtered);
}

/**
 * Get a profile by ID
 */
export function getProfile(id: string): CharacterProfile | null {
  const profiles = loadProfiles();
  return profiles.find(p => p.id === id) || null;
}

/**
 * Save the active profile ID
 */
export function saveActiveProfileId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch (error) {
    console.error('Failed to save active profile ID:', error);
  }
}

/**
 * Get the active profile ID
 */
export function getActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch (error) {
    console.error('Failed to get active profile ID:', error);
    return null;
  }
}

/**
 * Export profiles to JSON file
 */
export function exportProfilesToJson(profiles: CharacterProfile[]): void {
  const dataStr = JSON.stringify(profiles, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `character-profiles-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Import profiles from JSON file
 */
export function importProfilesFromJson(file: File): Promise<CharacterProfile[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result === 'string') {
          const profiles = JSON.parse(result) as CharacterProfile[];
          resolve(profiles);
        } else {
          reject(new Error('Failed to read file'));
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
