import { removeClassPrefixes, removeHiddenSockets, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats, cleanEngineStats, formatEquipBreaks } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text); text = cleanEngineStats(text); text = formatEquipBreaks(text);
  return text.trim();
}

export const beltsTarget = {
  url: '/us/Belts', categoryId: 'Belt', folder: 'belts',
  useMergeVariations: true, formatDescriptionFn: formatDescription,
  filterItem: (name) => {
    const lower = name.toLowerCase();
    if (!lower.includes('belt') && !lower.includes('obi')) return false;
    return true;
  },
  getGroup: (name, description, isUnique) => {
    if (isUnique) return 'Unique';
    const lower = name.toLowerCase();
    if (lower.includes('stalking') || lower.includes('invoking') || lower.includes('forking') || lower.includes('sinew')) return 'Breach';
    return 'Base';
  }
};