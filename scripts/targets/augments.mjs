import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const augmentsTarget = {
  url: '/us/Augment', categoryId: 'Augment', folder: 'augments',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name = '') => {
    const lower = name.toLowerCase();
    if (lower.includes('artificer') || lower.includes('extraction') || lower.includes('essence') || lower.includes('darkness enthroned fine belt')) return false;
    return true;
  },
  getGroup: (name = '') => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('gaze')) return 'Abyssal';
    if (lowerName.includes('idol')) return 'Idol';
    if (lowerName.includes('soul core')) return 'Soul Core';
    if (lowerName.includes('thesis') || lowerName.includes('emergent') || lowerName.includes('carved')) return 'Ancient Augment';
    if (lowerName.includes('raven')) return 'Delirium';
    const expeditionKeywords = ['aldur', 'legacy', 'serle', 'cadigan', 'astrid', 'uhtred', 'kolr', 'vorana', 'thrud', 'medved', 'katla', 'alloy', 'runic'];
    if (expeditionKeywords.some((kw) => lowerName.includes(kw))) return 'Expedition';
    return 'Rune';
  }
};