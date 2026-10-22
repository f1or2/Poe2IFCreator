import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const essenceTarget = {
  url: '/us/Essence', categoryId: 'Currency', folder: 'essence',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name = '') => {
    const lower = name.trim().toLowerCase();
    if (lower.includes('alloy') || lower.includes('omen') || lower.includes('vaal orb')) return false;
    return true;
  },
  getGroup: () => 'Essence'
};