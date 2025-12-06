import {
  Rank,
  RANK_MAX_VALUES,
  RANK_ORDER,
  STAT_DESCRIPTORS,
  StatType,
  CharacterStats,
  CharacterProfile,
  StatSnapshot
} from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Get the maximum stat value for a given rank
 */
export function getMaxStatValue(rank: Rank): number {
  return RANK_MAX_VALUES[rank];
}

/**
 * Calculate the percentage of a stat value within its rank
 */
export function getStatPercentage(value: number, rank: Rank): number {
  const max = getMaxStatValue(rank);
  return (value / max) * 100;
}

/**
 * Get the descriptive label for a stat value
 */
export function getStatDescriptor(value: number, rank: Rank): string {
  const percentage = getStatPercentage(value, rank);

  for (const descriptor of STAT_DESCRIPTORS) {
    if (percentage >= descriptor.minPercent && percentage < descriptor.maxPercent) {
      return descriptor.label;
    }
  }

  // Handle edge case for exactly 100%
  if (percentage >= 95) {
    return STAT_DESCRIPTORS[STAT_DESCRIPTORS.length - 1].label;
  }

  return 'Unknown';
}

/**
 * Get the alternate descriptive label for a stat value
 */
export function getStatAlternateDescriptor(value: number, rank: Rank): string {
  const percentage = getStatPercentage(value, rank);

  for (const descriptor of STAT_DESCRIPTORS) {
    if (percentage >= descriptor.minPercent && percentage < descriptor.maxPercent) {
      return descriptor.alternateLabel;
    }
  }

  if (percentage >= 95) {
    return STAT_DESCRIPTORS[STAT_DESCRIPTORS.length - 1].alternateLabel;
  }

  return 'Unknown';
}

/**
 * Get a detailed description for a stat with context
 */
export function getStatDescription(
  stat: StatType,
  value: number,
  rank: Rank
): string {
  const descriptor = getStatDescriptor(value, rank);
  const isHighRank = rank === Rank.Paragon || rank === Rank.Sovereign;

  const descriptions: Record<StatType, Record<string, string>> = {
    mind: {
      'Deficient': 'Limited cognitive faculties',
      'Below Average': 'Basic mental processing',
      'Average': 'Solid tactical acumen',
      'Above Average': 'Sharp intellect with keen reasoning',
      'Exceptional': 'Brilliant mind surpassing most peers',
      'Peak': 'Genius-level cognition at the pinnacle of this rank'
    },
    body: {
      'Deficient': 'Frail physical condition',
      'Below Average': 'Underdeveloped physique',
      'Average': 'Adequate physical conditioning',
      'Above Average': 'Strong and well-conditioned',
      'Exceptional': 'Physical prowess surpassing most at this rank',
      'Peak': 'Pinnacle of physical development for this rank'
    },
    spirit: {
      'Deficient': 'Weak spiritual presence',
      'Below Average': 'Limited magical reserves',
      'Average': 'Adequate spiritual energy',
      'Above Average': 'Strong spiritual connection',
      'Exceptional': 'Powerful magical reserves',
      'Peak': 'Spiritual energy at the apex of this rank'
    },
    skill: {
      'Deficient': 'Untrained in practical techniques',
      'Below Average': 'Basic technical abilities',
      'Average': 'Competent technique and execution',
      'Above Average': 'Refined skills through dedicated practice',
      'Exceptional': 'Masterful technique surpassing peers',
      'Peak': 'Flawless execution at the height of this rank'
    },
    presence: {
      'Deficient': 'Easily overlooked, weak aura',
      'Below Average': 'Minimal commanding presence',
      'Average': 'Noticeable presence in social situations',
      'Above Average': 'Commands respect and attention',
      'Exceptional': 'Powerful aura affecting those nearby',
      'Peak': 'Overwhelming presence at the zenith of this rank'
    },
    insight: {
      'Deficient': 'Poor intuition and perception',
      'Below Average': 'Limited understanding of magical theory',
      'Average': 'Functional understanding of mystical concepts',
      'Above Average': 'Keen perception and magical comprehension',
      'Exceptional': 'Profound insight into arcane matters',
      'Peak': 'Unparalleled perception at this rank\'s apex'
    }
  };

  let description = descriptions[stat][descriptor] || `${descriptor} ${stat}`;

  if (isHighRank && (descriptor === 'Exceptional' || descriptor === 'Peak')) {
    description += ' (few references exist at this echelon)';
  }

  return description;
}

/**
 * Get the next rank in progression
 */
export function getNextRank(currentRank: Rank): Rank | null {
  const currentIndex = RANK_ORDER.indexOf(currentRank);
  if (currentIndex === -1 || currentIndex >= RANK_ORDER.length - 1) {
    return null;
  }
  return RANK_ORDER[currentIndex + 1];
}

/**
 * Get the previous rank
 */
export function getPreviousRank(currentRank: Rank): Rank | null {
  const currentIndex = RANK_ORDER.indexOf(currentRank);
  if (currentIndex <= 0) {
    return null;
  }
  return RANK_ORDER[currentIndex - 1];
}

/**
 * Reset stats for rank advancement (start at 1 in new rank)
 */
export function getResetStatsForRankUp(): CharacterStats {
  return {
    mind: 1,
    body: 1,
    spirit: 1,
    skill: 1,
    presence: 1,
    insight: 1
  };
}

/**
 * Create a snapshot of current stats for history tracking
 */
export function createSnapshot(
  profile: CharacterProfile,
  note?: string
): StatSnapshot {
  return {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    rank: profile.rank,
    stats: { ...profile.stats },
    note
  };
}

/**
 * Advance a character to the next rank
 */
export function advanceRank(profile: CharacterProfile): CharacterProfile | null {
  const nextRank = getNextRank(profile.rank);
  if (!nextRank) {
    return null;
  }

  // Create snapshot before advancement
  const snapshot = createSnapshot(
    profile,
    `Advanced from ${profile.rank} to ${nextRank}`
  );

  return {
    ...profile,
    rank: nextRank,
    stats: getResetStatsForRankUp(),
    history: [...profile.history, snapshot],
    updatedAt: new Date().toISOString()
  };
}

/**
 * Clamp a stat value to valid range for rank
 */
export function clampStatValue(value: number, rank: Rank): number {
  const max = getMaxStatValue(rank);
  return Math.max(1, Math.min(max, Math.round(value)));
}

/**
 * Calculate average stat value
 */
export function calculateAverageStats(stats: CharacterStats): number {
  const values = Object.values(stats);
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

/**
 * Compare two profiles' stats
 */
export function compareStats(
  profile1: CharacterProfile,
  profile2: CharacterProfile
): Record<StatType, number> {
  const stats: StatType[] = ['mind', 'body', 'spirit', 'skill', 'presence', 'insight'];
  const comparison: Partial<Record<StatType, number>> = {};

  for (const stat of stats) {
    const pct1 = getStatPercentage(profile1.stats[stat], profile1.rank);
    const pct2 = getStatPercentage(profile2.stats[stat], profile2.rank);
    comparison[stat] = pct1 - pct2;
  }

  return comparison as Record<StatType, number>;
}
