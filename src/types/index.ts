// Rank enum representing the seven power tiers
export enum Rank {
  Unawakened = 'Unawakened',
  Novice = 'Novice',
  Journeyman = 'Journeyman',
  Master = 'Master',
  Grandmaster = 'Grandmaster',
  Paragon = 'Paragon',
  Sovereign = 'Sovereign'
}

// Rank order for comparisons and progression
export const RANK_ORDER: Rank[] = [
  Rank.Unawakened,
  Rank.Novice,
  Rank.Journeyman,
  Rank.Master,
  Rank.Grandmaster,
  Rank.Paragon,
  Rank.Sovereign
];

// Stat scale maximums for each rank (exponential scaling)
export const RANK_MAX_VALUES: Record<Rank, number> = {
  [Rank.Unawakened]: 10,
  [Rank.Novice]: 20,
  [Rank.Journeyman]: 40,
  [Rank.Master]: 80,
  [Rank.Grandmaster]: 160,
  [Rank.Paragon]: 320,
  [Rank.Sovereign]: 640
};

// Primary stats
export type PrimaryStat = 'mind' | 'body' | 'spirit';

// Bridge stats (synthesis of adjacent primary stats)
export type BridgeStat = 'skill' | 'presence' | 'insight';

// All stat types
export type StatType = PrimaryStat | BridgeStat;

// Stat colors for visualization (ink colors)
export const STAT_COLORS: Record<StatType, string> = {
  body: '#8B0000',      // Red ink
  skill: '#6B238E',     // Purple ink (red + blue blend)
  mind: '#00008B',      // Blue ink
  insight: '#006400',   // Green ink (yellow + blue blend)
  spirit: '#DAA520',    // Yellow/Gold ink
  presence: '#FF8C00'   // Orange ink (red + yellow blend)
};

// Stat display names
export const STAT_DISPLAY_NAMES: Record<StatType, string> = {
  mind: 'Mind',
  body: 'Body',
  spirit: 'Spirit',
  skill: 'Skill',
  presence: 'Presence',
  insight: 'Insight'
};

// Hexagon vertex order (clockwise from top)
// Body (top), Skill (upper-right), Mind (lower-right),
// Insight (bottom), Spirit (lower-left), Presence (upper-left)
export const HEXAGON_STAT_ORDER: StatType[] = [
  'body',      // Top (90°)
  'skill',     // Upper-right (30°)
  'mind',      // Lower-right (330°)
  'insight',   // Bottom (270°)
  'spirit',    // Lower-left (210°)
  'presence'   // Upper-left (150°)
];

// Character stats interface
export interface CharacterStats {
  mind: number;
  body: number;
  spirit: number;
  skill: number;
  presence: number;
  insight: number;
}

// Assessment metadata
export interface AssessmentMetadata {
  date: string;
  assessingMage: string;
  mageSeal: string;
  notes?: string;
}

// Historical snapshot for progression tracking
export interface StatSnapshot {
  id: string;
  timestamp: string;
  rank: Rank;
  stats: CharacterStats;
  note?: string;
}

// Complete character profile
export interface CharacterProfile {
  id: string;
  name: string;
  rank: Rank;
  age: string;
  classOccupation: string;
  affiliation: string;
  stats: CharacterStats;
  assessment: AssessmentMetadata;
  history: StatSnapshot[];
  createdAt: string;
  updatedAt: string;
}

// Descriptor thresholds and labels
export interface StatDescriptor {
  minPercent: number;
  maxPercent: number;
  label: string;
  alternateLabel: string;
}

export const STAT_DESCRIPTORS: StatDescriptor[] = [
  { minPercent: 0, maxPercent: 15, label: 'Deficient', alternateLabel: 'Nascent' },
  { minPercent: 15, maxPercent: 35, label: 'Below Average', alternateLabel: 'Developing' },
  { minPercent: 35, maxPercent: 65, label: 'Average', alternateLabel: 'Competent' },
  { minPercent: 65, maxPercent: 85, label: 'Above Average', alternateLabel: 'Proficient' },
  { minPercent: 85, maxPercent: 95, label: 'Exceptional', alternateLabel: 'Advanced' },
  { minPercent: 95, maxPercent: 100, label: 'Peak', alternateLabel: 'Transcendent' }
];

// Default stats for new character
export const DEFAULT_STATS: CharacterStats = {
  mind: 5,
  body: 5,
  spirit: 5,
  skill: 5,
  presence: 5,
  insight: 5
};

// Create default character profile
export function createDefaultProfile(id: string): CharacterProfile {
  const now = new Date().toISOString();
  return {
    id,
    name: 'New Character',
    rank: Rank.Unawakened,
    age: '25',
    classOccupation: 'Adventurer',
    affiliation: 'Unaffiliated',
    stats: { ...DEFAULT_STATS },
    assessment: {
      date: formatInWorldDate(new Date()),
      assessingMage: 'Unknown Mage',
      mageSeal: 'Unmarked'
    },
    history: [],
    createdAt: now,
    updatedAt: now
  };
}

// Format date in fantasy style
export function formatInWorldDate(date: Date): string {
  const day = date.getDate();
  const months = [
    'Frost', 'Thaw', 'Bloom', 'Rain', 'Growth', 'Sun',
    'Harvest', 'Amber', 'Fall', 'Mist', 'Dark', 'Snow'
  ];
  const month = months[date.getMonth()];
  const year = 1200 + (date.getFullYear() - 2000);

  const ordinal = (n: number) => {
    if (n > 3 && n < 21) return 'th';
    switch (n % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  return `${day}${ordinal(day)} day of ${month} Month, Year ${year}`;
}
