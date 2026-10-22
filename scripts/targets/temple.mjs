import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const templeTarget = {
  url: '/us/Atziris_Temple', folder: 'temple',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name = '') => {
    const lower = name.trim().toLowerCase();
    return lower.includes('thesis') || lower.includes('siphoner');
  },
  getCategoryId: (name = '') => {
    const lower = name.trim().toLowerCase();
    if (lower.includes('thesis')) return 'Augment';
    if (lower.includes('siphoner')) return 'Incubator';
    return 'Augment';
  },
  getGroup: () => 'Temple'
};