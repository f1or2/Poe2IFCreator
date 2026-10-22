import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const omensTarget = {
  url: '/us/Omen', categoryId: 'Omen', folder: 'omens',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name) => !name.toLowerCase().includes('homogenising'),
  getGroup: (name, description = '') => {
    const lowerName = name.toLowerCase(); const lowerDesc = description.toLowerCase();
    if (lowerDesc.includes('desecrat') || lowerName.includes('abyssal')) return 'Abyssal';
    if (lowerName.includes('saga')) return 'Expedition';
    return 'Ritual';
  }
};