import { removeClassPrefixes, removeHiddenSockets, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats, cleanEngineStats, formatEquipBreaks } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text);
  text = removeHiddenSockets(text);
  text = normalizeWhitespace(text);
  text = removeLeadingNumbers(text);
  text = removeDuplicateStats(text);
  text = cleanEngineStats(text); // Видаляє Item Class та системні арти
  text = formatEquipBreaks(text); // Переносить Requirements, Armour тощо
  return text.trim();
}

export const amuletsTarget = {
  url: '/us/Amulets', categoryId: 'Amulet', folder: 'amulets',
  useMergeVariations: true, formatDescriptionFn: formatDescription,
  filterItem: (name) => {
    const lower = name.toLowerCase();
    if (!lower.includes('amulet') && !lower.includes('chain')) return false;
    return true;
  },
  getGroup: (name, description, isUnique) => {
    if (isUnique) return 'Unique';
    const lower = name.toLowerCase();
    if (lower.includes('lament') || lower.includes('portent') || lower.includes('absent')) return 'Breach';
    return 'Base';
  }
};