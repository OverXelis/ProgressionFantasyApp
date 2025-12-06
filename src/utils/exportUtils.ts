import { toPng } from 'html-to-image';
import {
  CharacterProfile,
  StatType,
  STAT_DISPLAY_NAMES
} from '../types';
import { getStatDescriptor, getStatDescription } from './statUtils';

/**
 * Generate plain text export for manuscript
 */
export function generatePlainTextExport(profile: CharacterProfile): string {
  const stats: StatType[] = ['mind', 'body', 'spirit', 'skill', 'presence', 'insight'];

  const statLines = stats.map(stat => {
    const descriptor = getStatDescriptor(profile.stats[stat], profile.rank);
    const description = getStatDescription(stat, profile.stats[stat], profile.rank);
    return `${STAT_DISPLAY_NAMES[stat]}: ${descriptor} - ${description}`;
  });

  const text = `═══════════════════════════════════════
ASSESSMENT RECORD

Subject: ${profile.name}
Rank: ${profile.rank}
Age: ${profile.age} years
Class: ${profile.classOccupation}
Affiliation: ${profile.affiliation}

ATTRIBUTE ASSESSMENT:

${statLines.join('\n')}

Date of Assessment: ${profile.assessment.date}
Assessed by: ${profile.assessment.assessingMage}
Seal: [${profile.assessment.mageSeal}]
${profile.assessment.notes ? `\nNotes: ${profile.assessment.notes}` : ''}
═══════════════════════════════════════`;

  return text;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    // Fallback for older browsers
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Generate filename for exports
 */
export function generateFilename(profile: CharacterProfile, extension: string): string {
  const safeName = profile.name.replace(/[^a-zA-Z0-9]/g, '');
  const date = new Date().toISOString().split('T')[0];
  return `${safeName}_${profile.rank}_${date}.${extension}`;
}

/**
 * Export element as PNG image
 */
export async function exportToPng(
  element: HTMLElement,
  filename: string
): Promise<boolean> {
  try {
    const dataUrl = await toPng(element, {
      quality: 1,
      pixelRatio: 2, // Higher quality
      backgroundColor: '#f5e6c8' // Parchment background fallback
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();

    return true;
  } catch (error) {
    console.error('Failed to export image:', error);
    return false;
  }
}

/**
 * Format a date string for display
 */
export function formatExportDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}
