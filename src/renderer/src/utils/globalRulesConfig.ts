export type GlobalRuleSection = 'basic' | 'rarity' | 'class'

export interface GlobalRuleConfig {
  id: string
  section: GlobalRuleSection
  labelKey: string
  descKey: string
  rulePreview: string
  accentColor: string
  matcher: {
    baseType?: string
    rarityCondition?: string
    itemClass?: string
    priority: number
  }
}

export const GLOBAL_RULES: GlobalRuleConfig[] = [
  // 1. Базові (вищий пріоритет серед загальних, щоб золото і квести не перекривались рідкістю)
  {
    id: '__global_gold__',
    section: 'basic',
    labelKey: 'generalTab.gold',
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
    descKey: 'generalTab.questItemsDesc',
    rulePreview: 'Class == "Quest Items"',
    accentColor: '#4ae63a',
    matcher: {
      itemClass: 'Quest Items',
      priority: 80
    }
  },

  // 2. За класом (загальна страховка для категорій)
  {
    id: '__global_currency__',
    section: 'class',
    labelKey: 'generalTab.allCurrency',
    descKey: 'generalTab.allCurrencyDesc',
    rulePreview: 'Class == "Currency"',
    accentColor: '#aa9e82',
    matcher: {
      itemClass: 'Currency',
      priority: 85
    }
  },
  {
    id: '__global_waystones__',
    section: 'class',
    labelKey: 'generalTab.allWaystones',
    descKey: 'generalTab.allWaystonesDesc',
    rulePreview: 'Class == "Waystones"',
    accentColor: '#c94a4a',
    matcher: {
      itemClass: 'Waystones',
      priority: 85
    }
  },
  {
    id: '__global_jewels__',
    section: 'class',
    labelKey: 'generalTab.allJewels',
    descKey: 'generalTab.allJewelsDesc',
    rulePreview: 'Class == "Jewels"',
    accentColor: '#25a8d0',
    matcher: {
      itemClass: 'Jewels',
      priority: 85
    }
  },

  // 3. За рідкістю (самий низ фільтра — fallback для всього іншого)
  {
    id: '__global_unique__',
    section: 'rarity',
    labelKey: 'generalTab.allUnique',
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
    descKey: 'generalTab.allNormalDesc',
    rulePreview: 'Rarity Normal',
    accentColor: '#c8c8c8',
    matcher: {
      rarityCondition: 'Normal',
      priority: 93
    }
  }
]

const globalRulesById = new Map<string, GlobalRuleConfig>(
  GLOBAL_RULES.map((rule) => [rule.id, rule])
)

export const getGlobalRuleById = (id: string): GlobalRuleConfig | undefined => {
  return globalRulesById.get(id)
}
