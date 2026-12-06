import { removeClassPrefixes } from '../textUtils.mjs'

// 1. Додаємо необхідні селектори
const SELECTORS = ['.explicitMod', '.implicitMod', '.bondedMod', '.requirements'].join(', ')

// 2. Розширений масив заборонених слів
const BAN_KEYWORDS = [
  'dnt-unused',
  'converts',
  'projectiles',
  'attack time',
  'detonation time',
  'radius is',
  'per clip',
  'on hit',
  'melee strike',
  'grants skill',
  'shred',
  'cross slash',
  'fragments of the past',
  'scavenged plating',
  'supported'
]

// 3. Функція форматування
function formatDescription(text, targetConfig) {
  if (!text) return ''
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ')
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId]
  text = removeClassPrefixes(text, prefixesToClean)
  return text.trim()
}

// 4. Кастомні розміри предметів
const CUSTOM_SIZES = {
  'head of the king': { width: 2, height: 1 },
  'breachlord sac': { width: 2, height: 2 },
  'the triskelion reforged': { width: 2, height: 2 }
}

export const mapFragmentsTarget = {
  url: '/us/Map_Fragments',
  categoryId: 'Map Fragments',
  folder: 'mapFragments',
  containerSelector: '#MapFragmentsItem, #MapFragmentsItem_Item2',

  getDimensions: (name = '') => {
    const lowerName = name.toLowerCase()
    if (CUSTOM_SIZES[lowerName]) {
      return CUSTOM_SIZES[lowerName]
    }
    return null
  },

  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  filterItem: (name = '', description = '') => {
    const lowerName = name.toLowerCase()
    const lowerDesc = description.toLowerCase()

    if (
      BAN_KEYWORDS.some(
        (kw) => lowerName.includes(kw.toLowerCase()) || lowerDesc.includes(kw.toLowerCase())
      )
    )
      return false

    return true
  },

  getGroup: (name = '') => {
    const lower = name.toLowerCase()
    if (lower.includes('breachlord')) return 'Breach'
    if (lower.includes('king') || lower.includes('sacred bloom')) return 'Ritual'
    if (lower.includes('kulemak')) return 'Abyssal'
    if (lower.includes('simulacrum') || lower.includes('raven')) return 'Delirium'
    if (lower.includes('triskelion')) return 'Expedition'
    if (lower.includes(' fate')) return 'Ultimatum'
    return 'Base'
  }
}