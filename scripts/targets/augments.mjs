import { removeClassPrefixes } from '../textUtils.mjs'

// 1. Додаємо необхідні селектори
const SELECTORS = ['.implicitMod', '.bondedMod', '.requirements'].join(', ')

// 2. Виносимо заборонені слова в чистий масив
const BAN_KEYWORDS = [
  "artificer's orb",
  'darkness enthroned fine belt',
  'essence of horror',
  'huntress',
  'orb of extraction',
  'spirit walker',
  'dnt-unused',
  'sovereign alloy'
]

// 3. додаємо targetConfig
function formatDescription(text, targetConfig) {
  if (!text) return ''

  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ')
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId]

  text = removeClassPrefixes(text, prefixesToClean)

  return text.trim()
}

export const augmentsTarget = {
  url: '/us/Augment',
  categoryId: 'Augment',
  folder: 'augments',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  filterItem: (name = '', description = '') => {
    const lowerName = name.toLowerCase()
    const lowerDesc = description.toLowerCase()

    if (BAN_KEYWORDS.some((kw) => lowerName.includes(kw) || lowerDesc.includes(kw))) return false

    return true
  },

  getGroup: (name = '') => {
    const lowerName = name.toLowerCase()
    if (lowerName.includes('gaze')) return 'Abyssal'
    if (lowerName.includes('idol')) return 'Idol'
    if (lowerName.includes('soul core')) return 'Soul Core'
    if (
      lowerName.includes('thesis') ||
      lowerName.includes('emergent') ||
      lowerName.includes('carved')
    )
      return 'Ancient Augment'
    if (lowerName.includes('raven')) return 'Delirium'
    const expeditionKeywords = [
      'aldur',
      'legacy',
      'serle',
      'cadigan',
      'astrid',
      'uhtred',
      'kolr',
      'vorana',
      'thrud',
      'medved',
      'katla',
      'alloy',
      'runic'
    ]
    if (expeditionKeywords.some((kw) => lowerName.includes(kw))) return 'Expedition'
    return 'Rune'
  }
}
