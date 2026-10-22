import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const ultimatumTarget = {
  url: '/us/The_Trial_of_Chaos', categoryId: 'Map', folder: 'map',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name = '') => name.trim().toLowerCase() === 'inscribed ultimatum',
  getGroup: () => 'Ultimatum'
};