export const getTierBadge = (name: string): string | undefined => {
  const lower = name.toLowerCase()
  if (lower.startsWith('perfect')) return 'III'
  if (lower.startsWith('greater')) return 'II'
  return undefined
}

interface FolderRule {
  folder: string
  cat?: string
  group?: string
}

const FOLDER_RULES: FolderRule[] = [
  // 1. Специфічні збіги за двома параметрами (найвищий пріоритет)
  { cat: 'augment', group: 'temple', folder: 'temple' },

  // 2. Збіги лише за категорією
  { cat: 'incubator', folder: 'temple' },
  { cat: 'fragment', folder: 'mapFragments' },
  { cat: 'ring', folder: 'rings' },
  { cat: 'breachstone', folder: 'breachstone' },
  { cat: 'wombgift', folder: 'wombgifts' },
  { cat: 'omen', folder: 'omens' },
  { cat: 'augment', folder: 'augments' },
  { cat: 'expedition logbook', folder: 'expedition_logbook' },
  { cat: 'pinnacle', folder: 'pinnacleKeys' },
  { cat: 'map', folder: 'map' },
  { cat: 'essence', folder: 'essence' },
  { cat: 'sekhema', folder: 'sekhema' },
  { cat: 'currency', folder: 'currency' },
  { cat: 'lineage', folder: 'lineage' },
  { cat: 'amulet', folder: 'amulets' },
  { cat: 'belt', folder: 'belts' },
  { cat: 'helmet', folder: 'helmets' },
  { cat: 'glove', folder: 'gloves' },
  { cat: 'boot', folder: 'boots' },
  { cat: 'body armour', folder: 'body_armours' },
  { cat: 'shield', folder: 'shields' },
  { cat: 'focus', folder: 'foci' },
  { cat: 'flask', folder: 'flasks' },
  { cat: 'wand', folder: 'wands' },
  { cat: 'one hand mace', folder: 'one_hand_maces' },
  { cat: 'two hand mace', folder: 'two_hand_maces' },
  { cat: 'crossbow', folder: 'crossbows' },
  { cat: 'bow', folder: 'bows' },
  { cat: 'quiver', folder: 'quivers' },
  { cat: 'quarterstave', folder: 'quarterstaves' },
  { cat: 'stave', folder: 'staves' },
  { cat: 'talisman', folder: 'talismans' },
  { cat: 'spear', folder: 'spears' },
  { cat: 'sceptre', folder: 'sceptres' },
  { cat: 'one hand sword', folder: 'one_hand_swords' },
  { cat: 'two hand sword', folder: 'two_hand_swords' },
  { cat: 'one hand axe', folder: 'one_hand_axes' },
  { cat: 'two hand axe', folder: 'two_hand_axes' },
  { cat: 'claw', folder: 'claws' },
  { cat: 'dagger', folder: 'daggers' },
  { cat: 'flail', folder: 'flails' },
  { cat: 'trap', folder: 'traps' },
  { cat: 'buckler', folder: 'bucklers' },
  { cat: 'charm', folder: 'charms' },
  { cat: 'tablet', folder: 'tablets' },
  { cat: 'waystone', folder: 'waystones' },
  { cat: 'uncut gem', folder: 'uncut_gems' }
]

export const getItemIconUrl = (id: string, categoryId: string, group?: string): string => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
  const cat = categoryId.toLowerCase()
  const grp = (group || '').toLowerCase()

  const matched = FOLDER_RULES.find((rule) => {
    const matchCat = !rule.cat || cat.includes(rule.cat)
    const matchGroup = !rule.group || grp === rule.group
    return matchCat && matchGroup
  })

  const folder = matched ? matched.folder : 'currency'

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href
}
