import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  CharacterProfile,
  StatType,
  Rank,
  createDefaultProfile,
  StatSnapshot
} from '../types';
import {
  loadProfiles,
  saveProfile,
  deleteProfile as deleteProfileFromStorage,
  getActiveProfileId,
  saveActiveProfileId
} from '../utils/storage';
import {
  clampStatValue,
  createSnapshot,
  getResetStatsForRankUp
} from '../utils/statUtils';

export function useCharacterProfiles() {
  const [profiles, setProfiles] = useState<CharacterProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load profiles on mount
  useEffect(() => {
    const loaded = loadProfiles();
    setProfiles(loaded);

    const savedActiveId = getActiveProfileId();
    if (savedActiveId && loaded.some(p => p.id === savedActiveId)) {
      setActiveProfileId(savedActiveId);
    } else if (loaded.length > 0) {
      setActiveProfileId(loaded[0].id);
    }

    setIsLoading(false);
  }, []);

  // Get active profile
  const activeProfile = profiles.find(p => p.id === activeProfileId) || null;

  // Create new profile
  const createProfile = useCallback(() => {
    const id = uuidv4();
    const newProfile = createDefaultProfile(id);

    setProfiles(prev => {
      const updated = [...prev, newProfile];
      saveProfile(newProfile);
      return updated;
    });

    setActiveProfileId(id);
    saveActiveProfileId(id);

    return newProfile;
  }, []);

  // Select profile
  const selectProfile = useCallback((id: string) => {
    setActiveProfileId(id);
    saveActiveProfileId(id);
  }, []);

  // Update profile
  const updateProfile = useCallback((updates: Partial<CharacterProfile>) => {
    if (!activeProfileId) return;

    setProfiles(prev => {
      const updated = prev.map(p => {
        if (p.id === activeProfileId) {
          const updatedProfile = {
            ...p,
            ...updates,
            updatedAt: new Date().toISOString()
          };
          saveProfile(updatedProfile);
          return updatedProfile;
        }
        return p;
      });
      return updated;
    });
  }, [activeProfileId]);

  // Update single stat
  const updateStat = useCallback((stat: StatType, value: number) => {
    if (!activeProfile) return;

    const clampedValue = clampStatValue(value, activeProfile.rank);

    updateProfile({
      stats: {
        ...activeProfile.stats,
        [stat]: clampedValue
      }
    });
  }, [activeProfile, updateProfile]);

  // Change rank (with confirmation logic in UI)
  const changeRank = useCallback((newRank: Rank) => {
    if (!activeProfile) return;

    const currentRankIndex = ['Unawakened', 'Novice', 'Journeyman', 'Master', 'Grandmaster', 'Paragon', 'Sovereign'].indexOf(activeProfile.rank);
    const newRankIndex = ['Unawakened', 'Novice', 'Journeyman', 'Master', 'Grandmaster', 'Paragon', 'Sovereign'].indexOf(newRank);

    // If advancing rank, create snapshot and reset stats
    if (newRankIndex > currentRankIndex) {
      const snapshot = createSnapshot(activeProfile, `Advanced from ${activeProfile.rank} to ${newRank}`);
      updateProfile({
        rank: newRank,
        stats: getResetStatsForRankUp(),
        history: [...activeProfile.history, snapshot]
      });
    } else {
      // Just change rank without resetting (for corrections)
      updateProfile({ rank: newRank });
    }
  }, [activeProfile, updateProfile]);

  // Delete profile
  const deleteProfile = useCallback((id: string) => {
    deleteProfileFromStorage(id);

    setProfiles(prev => {
      const updated = prev.filter(p => p.id !== id);

      // If deleting active profile, select another
      if (id === activeProfileId) {
        const newActiveId = updated.length > 0 ? updated[0].id : null;
        setActiveProfileId(newActiveId);
        saveActiveProfileId(newActiveId);
      }

      return updated;
    });
  }, [activeProfileId]);

  // Duplicate profile
  const duplicateProfile = useCallback((id: string) => {
    const source = profiles.find(p => p.id === id);
    if (!source) return;

    const newId = uuidv4();
    const now = new Date().toISOString();

    const duplicated: CharacterProfile = {
      ...source,
      id: newId,
      name: `${source.name} (Copy)`,
      history: [], // Start fresh history for duplicate
      createdAt: now,
      updatedAt: now
    };

    setProfiles(prev => {
      saveProfile(duplicated);
      return [...prev, duplicated];
    });

    setActiveProfileId(newId);
    saveActiveProfileId(newId);

    return duplicated;
  }, [profiles]);

  // Create snapshot
  const createSnapshotForProfile = useCallback((note?: string) => {
    if (!activeProfile) return;

    const snapshot = createSnapshot(activeProfile, note);
    updateProfile({
      history: [...activeProfile.history, snapshot]
    });

    return snapshot;
  }, [activeProfile, updateProfile]);

  // Restore from snapshot
  const restoreFromSnapshot = useCallback((snapshot: StatSnapshot) => {
    if (!activeProfile) return;

    updateProfile({
      rank: snapshot.rank,
      stats: { ...snapshot.stats }
    });
  }, [activeProfile, updateProfile]);

  return {
    profiles,
    activeProfile,
    activeProfileId,
    isLoading,
    createProfile,
    selectProfile,
    updateProfile,
    updateStat,
    changeRank,
    deleteProfile,
    duplicateProfile,
    createSnapshot: createSnapshotForProfile,
    restoreFromSnapshot
  };
}
