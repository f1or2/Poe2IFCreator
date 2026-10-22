import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const pinnacleKeysTarget = {
  url: '/us/Pinnacle_Keys', categoryId: 'Pinnacle Keys', folder: 'pinnacleKeys',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  getGroup: (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('crisis')) return 'The Arbiter of Ash';
    if (lower.includes('origin')) return 'The Arbiter of Divinity';
    if (lower.includes('call of the shadow')) return 'Ritual';
    return 'Pinnacle Keys';
  }
};