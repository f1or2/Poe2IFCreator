import {
  removeClassPrefixes,
  removeHiddenSockets,
  removeStackSize,
  removeSystemInstructions,
  normalizeWhitespace,
  removeLeadingNumbers,
  removeDuplicateStats
} from '../textUtils.mjs'

function formatDescription(text) {
  if (!text) return ''
  text = removeClassPrefixes(text)
  text = removeHiddenSockets(text)
  text = removeStackSize(text)
  text = removeSystemInstructions(text)
  text = normalizeWhitespace(text)
  text = removeLeadingNumbers(text)
  text = removeDuplicateStats(text)
  return text.trim()
}

export const wombgiftsTarget = {
  url: '/us/Wombgifts',
  categoryId: 'Wombgifts',
  folder: 'wombgifts',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  getGroup: () => 'Breach'
}
