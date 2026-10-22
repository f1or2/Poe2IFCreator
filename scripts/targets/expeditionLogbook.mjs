import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const expeditionLogbookTarget = {
  url: '/us/Expedition_Logbook', categoryId: 'Expedition Logbook', folder: 'expedition_logbook',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  filterItem: (name) => name.trim().toLowerCase() === 'expedition logbook',
  getGroup: () => 'Expedition'
};