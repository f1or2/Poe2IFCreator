import { removeClassPrefixes, removeHiddenSockets, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats, cleanEngineStats, formatEquipBreaks } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text); text = cleanEngineStats(text); text = formatEquipBreaks(text);
  return text.trim();
}

export const helmetsTarget = {
  url: '/us/Helmets', categoryId: 'Helmet', folder: 'helmets',
  useMergeVariations: true, formatDescriptionFn: formatDescription,
  getGroup: (name, description, isUnique) => {
    if (isUnique) return 'Unique';
    return 'Base';
  }
};