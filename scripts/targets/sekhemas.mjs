import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const sekhemasTarget = {
  url: '/us/Trial_of_the_Sekhemas', categoryId: 'Sekhema', folder: 'sekhema',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name = '') => {
    const lower = name.trim().toLowerCase();
    const BANWORDS = ['grand', 'against the darkness', 'sandstorm', 'temporalis'];
    if (BANWORDS.some((word) => lower.includes(word))) return false;
    return (lower.includes('sapphire') || lower.includes('ruby') || lower.includes('emerald') || lower.includes('diamond') || lower.includes('barya') || lower.includes('relic'));
  },
  getGroup: (name = '') => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('sapphire') || lowerName.includes('ruby') || lowerName.includes('emerald') || lowerName.includes('diamond')) return 'Jewel';
    if (lowerName.includes('barya')) return 'Map';
    if (lowerName.includes('relic') && !lowerName.includes('the')) return 'Relic';
    if (lowerName.includes('the')) return 'Unique Relic';
    return 'Sekhemas';
  }
};