import type { TFunction } from 'i18next'
import itemClassesRaw from '../../../data/itemClasses.json'

export interface ItemClassEntry {
  itemClass: string
}

export interface ItemClassGroup {
  section: string
  classes: ItemClassEntry[]
}

export interface GlobalRuleSectionConfig {
  id: string
  titleKey: string
  fallbackTitle: string
  isCompact?: boolean
}

export interface GlobalRuleConfig {
  id: string
  section: string
  labelKey: string
  fallbackLabel: string
  descKey?: string
  rulePreview: string
  accentColor: string
  matcher: {
    baseType?: string
    rarityCondition?: string
    itemClass?: string
    priority: number
  }
}

const SECTION_ACCENT_COLORS: Record<string, string> = {
  'One Handed Weapons': '#c77d4b',
  'Two Handed Weapons': '#d96b43',
  'Off-hand': '#7c8fa6',
  Armour: '#8a99ad',
  Jewellery: '#d4af37',
  Flasks: '#52b788',
  Jewels: '#25a8d0',
  Gems: '#38bdf8',
  Currency: '#aa9e82',
  'Endgame & Maps': '#c94a4a'
}

const toRuleId = (itemClass: string): string =>
  `__global_class_${itemClass.toLowerCase().replace(/[^a-z0-9]+/g, '_')}__`

const STATIC_SECTIONS: GlobalRuleSectionConfig[] = [
  { id: 'basic', titleKey: 'generalTab.sectionBasic', fallbackTitle: 'Basic' },
  { id: 'rarity', titleKey: 'generalTab.sectionRarity', fallbackTitle: 'By Rarity (Fallback)' }
]

const STATIC_RULES: GlobalRuleConfig[] = [
  {
    id: '__global_gold__',
    section: 'basic',
    labelKey: 'generalTab.gold',
    fallbackLabel: 'Gold',
    descKey: 'generalTab.goldDesc',
    rulePreview: 'BaseType == "Gold"',
    accentColor: '#e5a93c',
    matcher: {
      baseType: 'Gold',
      priority: 80
    }
  },
  {
    id: '__global_quest__',
    section: 'basic',
    labelKey: 'generalTab.questItems',
    fallbackLabel: 'Quest Items',
    descKey: 'generalTab.questItemsDesc',
    rulePreview: 'Class == "Quest Items"',
    accentColor: '#4ae63a',
    matcher: {
      itemClass: 'Quest Items',
      priority: 80
    }
  },
  {
    id: '__global_unique__',
    section: 'rarity',
    labelKey: 'generalTab.allUnique',
    fallbackLabel: 'All Uniques',
    descKey: 'generalTab.allUniqueDesc',
    rulePreview: 'Rarity Unique',
    accentColor: '#af6025',
    matcher: {
      rarityCondition: 'Unique',
      priority: 90
    }
  },
  {
    id: '__global_rare__',
    section: 'rarity',
    labelKey: 'generalTab.allRare',
    fallbackLabel: 'All Rares',
    descKey: 'generalTab.allRareDesc',
    rulePreview: 'Rarity Rare',
    accentColor: '#ffff77',
    matcher: {
      rarityCondition: 'Rare',
      priority: 91
    }
  },
  {
    id: '__global_magic__',
    section: 'rarity',
    labelKey: 'generalTab.allMagic',
    fallbackLabel: 'All Magic',
    descKey: 'generalTab.allMagicDesc',
    rulePreview: 'Rarity Magic',
    accentColor: '#8888ff',
    matcher: {
      rarityCondition: 'Magic',
      priority: 92
    }
  },
  {
    id: '__global_normal__',
    section: 'rarity',
    labelKey: 'generalTab.allNormal',
    fallbackLabel: 'All Normal',
    descKey: 'generalTab.allNormalDesc',
    rulePreview: 'Rarity Normal',
    accentColor: '#c8c8c8',
    matcher: {
      rarityCondition: 'Normal',
      priority: 93
    }
  }
]

const itemClassGroups = itemClassesRaw as ItemClassGroup[]
const DYNAMIC_SECTIONS: GlobalRuleSectionConfig[] = []
const DYNAMIC_CLASS_RULES: GlobalRuleConfig[] = []

for (const group of itemClassGroups) {
  if (!group.classes || group.classes.length === 0) continue

  const sectionId = `class_${group.section.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`
  const accentColor = SECTION_ACCENT_COLORS[group.section] || '#a8a29e'

  DYNAMIC_SECTIONS.push({
    id: sectionId,
    titleKey: `generalTab.classSections.${group.section}`,
    fallbackTitle: group.section,
    isCompact: true
  })

  for (const entry of group.classes) {
    DYNAMIC_CLASS_RULES.push({
      id: toRuleId(entry.itemClass),
      section: sectionId,
      labelKey: `generalTab.classes.${entry.itemClass}`,
      fallbackLabel: entry.itemClass,
      rulePreview: `Class == "${entry.itemClass}"`,
      accentColor,
      matcher: {
        itemClass: entry.itemClass,
        priority: 85
      }
    })
  }
}

export const GLOBAL_SECTIONS: GlobalRuleSectionConfig[] = [...STATIC_SECTIONS, ...DYNAMIC_SECTIONS]
export const GLOBAL_RULES: GlobalRuleConfig[] = [...STATIC_RULES, ...DYNAMIC_CLASS_RULES]

const globalRulesById = new Map<string, GlobalRuleConfig>(
  GLOBAL_RULES.map((rule) => [rule.id, rule])
)

export const getGlobalRuleById = (id: string): GlobalRuleConfig | undefined => {
  return globalRulesById.get(id)
}

export const getGlobalRuleLabel = (rule: GlobalRuleConfig, t: TFunction): string => {
  return t(rule.labelKey, { defaultValue: rule.fallbackLabel })
}
