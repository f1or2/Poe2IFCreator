import { removeClassPrefixes } from '../textUtils.mjs'

const SELECTORS = ['.explicitMod', '.implicitMod', '.descrText'].join(', ')

const BAN_KEYWORDS = ['dnt-unused']

function formatDescription(text, targetConfig) {
  if (!text) return ''

  const prefixesToClean = targetConfig.classPrefixes || ['Stackable Currency', 'Currency']
  text = removeClassPrefixes(text, prefixesToClean)
  text = text.replace(/[ \t]{2,}/g, ' ')
  text = text.replace(/\n\s*\n+/g, '\n')

  return text.trim()
}

export const conquerorsTarget = {
  url: '/us/Conquerors_of_Wraeclast_league',
  categoryId: 'Currency',
  folder: 'conquerors',
  useMergeVariations: false,
  containerSelector: 'body',
  linkSelector: 'a.item_currency[data-hover]',
  skipCardImage: true,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  filterItem: (name = '', description = '') => {
    const lowerName = name.trim().toLowerCase()
    const lowerDesc = (description || '').toLowerCase()
    if (BAN_KEYWORDS.some((kw) => lowerName.includes(kw) || lowerDesc.includes(kw))) return false
    return true
  },

  getGroup: () => 'Conquerors'
}