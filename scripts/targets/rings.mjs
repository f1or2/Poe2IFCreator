import { removeClassPrefixes, removeHiddenSockets, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats, cleanEngineStats, formatEquipBreaks } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text); text = cleanEngineStats(text); text = formatEquipBreaks(text);
  return text.trim();
}

export const ringsTarget = {
  url: '/us/Rings', categoryId: 'Ring', folder: 'rings',
  useMergeVariations: true, formatDescriptionFn: formatDescription,
  filterItem: (name) => {
    const lower = name.toLowerCase();
    const isBreach = lower.includes('breach') || lower.includes('oneiric') || lower.includes('mnemonic') || lower.includes('biostatic') || (lower.includes('grasping') && !lower.includes('pearl')) || lower.includes('kinetic') || lower.includes('vitalic');
    return lower.includes('ring') || lower.includes('hoop') || lower.includes('signet') || isBreach;
  },
  getGroup: (name, description, isUnique) => {
    if (isUnique) return 'Unique';
    const lower = name.toLowerCase();
    if (lower.includes('breach') || lower.includes('oneiric') || lower.includes('mnemonic') || lower.includes('biostatic') || (lower.includes('grasping') && !lower.includes('pearl')) || lower.includes('kinetic') || lower.includes('vitalic')) return 'Breach';
    return 'Base';
  }
};