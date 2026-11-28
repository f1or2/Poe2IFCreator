// ============================================================================
// БАЗОВІ СЛОВНИКИ ТА КОЛЬОРИ
// ============================================================================
export const BASE_CATEGORIES = [
  'One Handed Melee Weapon',
  'Two Handed Melee Weapon',
  'One Hand Mace',
  'Two Hand Mace',
  'Martial Weapon',
  'Caster Weapon',
  'Melee Weapon',
  'All Equipment',
  'Body Armour',
  'Energy Shield',
  'Evasion Rating',
  'Runic Ward',
  'Quarterstaff',
  'Jewellery',
  'Equipment',
  'Talisman',
  'Buckler',
  'Sceptre',
  'Helmet',
  'Shield',
  'Quiver',
  'Amulet',
  'Armour',
  'Weapon',
  'Staff',
  'Gloves',
  'Boots',
  'Ring',
  'Bow',
  'Wand',
  'Belt',
  'Foci',
  'Spear',
  'Focus',
  'Crossbow',
  'Grants Skill',
  'Quarterstaves',
  'Staves',
  'Mace',
  'Physical Damage',
  'Fire Damage',
  'Lightning Damage',
  'Cold Damage'
]

const itemSlotWord = `(?:${BASE_CATEGORIES.join('|')})s?`
const combinedCategoryPattern = `(?:${itemSlotWord}(?:\\s*,?\\s*(?:or|and)\\s+|\\s*,\\s*)*)+\\s*:`

export const HIGHLIGHT_KEYWORDS = [
  '(?:Ruby|Sapphire|Emerald|Diamond) (?:Prefix|Suffix):',
  'Limited to:',
  'Grants Skill:',
  combinedCategoryPattern
]
export const HIGHLIGHT_REGEX = new RegExp(`(${HIGHLIGHT_KEYWORDS.join('|')})`, 'gi')

export const getLabelColor = (label: string): string => {
  const lower = label.toLowerCase()
  if (lower.includes('ruby')) return '#ff5555'
  if (lower.includes('sapphire')) return '#4da6ff'
  if (lower.includes('emerald')) return '#44dd77'
  if (lower.includes('diamond')) return '#e0e0ff'
  return '#e5a93c'
}
