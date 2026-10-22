import { removeClassPrefixes, removeHiddenSockets, removeStackSize, removeSystemInstructions, normalizeWhitespace, removeLeadingNumbers, removeDuplicateStats } from '../textUtils.mjs';

function formatDescription(text) {
  if (!text) return '';
  text = removeClassPrefixes(text); text = removeHiddenSockets(text); text = removeStackSize(text); text = removeSystemInstructions(text); text = normalizeWhitespace(text); text = removeLeadingNumbers(text); text = removeDuplicateStats(text);
  return text.trim();
}

export const mapFragmentsTarget = {
  url: '/us/Map_Fragments', categoryId: 'Map Fragments', folder: 'mapFragments',
  useMergeVariations: false, formatDescriptionFn: formatDescription,
  getGroup: (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('breachlord')) return 'Breach';
    if (lower.includes('king')) return 'Ritual';
    if (lower.includes('kulemak')) return 'Abyssal';
    if (lower.includes('simulacrum') || lower.includes('raven')) return 'Delirium';
    if (lower.includes('triskelion')) return 'Expedition';
    if (lower.includes(' fate')) return 'Ultimatum';
    return 'Base';
  }
};