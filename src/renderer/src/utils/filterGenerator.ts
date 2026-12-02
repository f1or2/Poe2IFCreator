import { ItemStyle, FilterTag, Color, FilterCondition } from '../Store/useStore'
import { getItemMeta, getUniqueBaseInfo } from './uniqueBaseHelper'
import { getGlobalRuleById } from './globalRulesConfig'

// ============================================================================
// Хелпери кольорів
// ============================================================================
export const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}

export const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : { r: 255, g: 255, b: 255 }
}

export const toRgbaString = (
  color?: Color,
  defaultColor = { r: 255, g: 255, b: 255, a: 255 }
): string => {
  const c = color || defaultColor
  const alpha = (c.a ?? 255) / 255
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`
}

// ============================================================================
// 1. Типи проміжного представлення (AST фільтра)
// ============================================================================
interface ItemMatcher {
  baseType?: string
  rarityCondition?: string // напр. 'Unique' або '<= Rare'
  itemClass?: string // напр. 'Waystones'
  priority: number // менше число = вище у файлі .filter
  isUnique: boolean
  commentNote?: string
}

interface FilterBlock {
  action: 'Show' | 'Hide'
  priority: number
  headerComment?: string
  matchLines: string[]
  style: ItemStyle
}

// ============================================================================
// 2. Резолвер метаданих предмета з itemsDb.json та глобальних правил
// ============================================================================
const resolveItemMatcher = (itemId: string): ItemMatcher => {
  const globalRule = getGlobalRuleById(itemId)
  if (globalRule) {
    return {
      baseType: globalRule.matcher.baseType,
      rarityCondition: globalRule.matcher.rarityCondition,
      itemClass: globalRule.matcher.itemClass,
      priority: globalRule.matcher.priority,
      isUnique: false,
      commentNote: `Global: ${globalRule.rulePreview}`
    }
  }

  const meta = getItemMeta(itemId)
  const uniqueInfo = getUniqueBaseInfo(itemId)
  const group = (meta?.group || '').toLowerCase()
  const category = (meta?.categoryId || '').toLowerCase()

  // Унікальні предмети: обов'язково Rarity Unique і найвищий пріоритет
  if (uniqueInfo) {
    const namesList = uniqueInfo.siblings.join(', ')
    return {
      baseType: uniqueInfo.baseType,
      rarityCondition: 'Unique',
      itemClass: meta?.itemClass,
      priority: 10,
      isUnique: true,
      commentNote: uniqueInfo.resolved
        ? `${namesList} -> BaseType "${uniqueInfo.baseType}"`
        : `WARNING: BaseType не знайдено для "${itemId}"`
    }
  }

  // Базові предмети (екіпіровка): ставимо нижче й обмежуємо Rarity <= Rare,
  // щоб не перехоплювати уніки на тій самій базі
  if (group === 'base') {
    return {
      baseType: meta?.baseType || itemId,
      rarityCondition: '<= Rare',
      itemClass: meta?.itemClass,
      priority: 30,
      isUnique: false
    }
  }

  // Камені шляху (Waystones)
  if (category === 'waystone') {
    return {
      baseType: meta?.baseType || itemId,
      itemClass: meta?.itemClass || 'Waystones',
      priority: 20,
      isUnique: false
    }
  }

  // Усі інші (валюта, фрагменти, руни, ліг-предмети, необроблені камені)
  return {
    baseType: meta?.baseType || itemId,
    itemClass: meta?.itemClass,
    priority: 20,
    isUnique: false
  }
}

// Ключ групування, щоб змішані теги автоматично ділилися на валідні блоки
const getMatcherGroupKey = (m: ItemMatcher): string =>
  `${m.priority}|${m.rarityCondition ?? ''}|${m.itemClass ?? ''}`

// ============================================================================
// 3. Реєстр форматування умов (легко розширювати новими типами)
// ============================================================================
type ConditionFormatter = (cond: FilterCondition) => string

const formatNumericCondition: ConditionFormatter = (cond) =>
  `${cond.type} ${cond.operator} ${cond.value}`

const CONDITION_FORMATTERS: Record<string, ConditionFormatter> = {
  AreaLevel: formatNumericCondition,
  StackSize: formatNumericCondition,
  ItemLevel: formatNumericCondition,
  WaystoneTier: formatNumericCondition,
  Quality: formatNumericCondition,
  GemLevel: formatNumericCondition,
  Sockets: formatNumericCondition,
  Rarity: (cond) => {
    const rarityVal = String(cond.value)
    return cond.operator === '==' ? `Rarity ${rarityVal}` : `Rarity ${cond.operator} ${rarityVal}`
  },
  Corrupted: (cond) => `Corrupted ${cond.value ? 'True' : 'False'}`,
  Identified: (cond) => `Identified ${cond.value ? 'True' : 'False'}`,
  Mirrored: (cond) => `Mirrored ${cond.value ? 'True' : 'False'}`
}

const formatCondition = (cond: FilterCondition): string => {
  const formatter = CONDITION_FORMATTERS[cond.type]
  return formatter ? formatter(cond) : `${cond.type} ${cond.operator} ${cond.value}`
}

// ============================================================================
// 4. Генерація команд стилю (виводимо тільки явно задані властивості)
// ============================================================================
const formatColor = (c: Color): string => `${c.r} ${c.g} ${c.b} ${c.a ?? 255}`

const generateStyleCommands = (style: ItemStyle): string => {
  let text = ''

  if (style.textColor) {
    text += `    SetTextColor ${formatColor(style.textColor)}\n`
  }
  if (style.backgroundColor) {
    text += `    SetBackgroundColor ${formatColor(style.backgroundColor)}\n`
  }
  if (style.borderColor) {
    text += `    SetBorderColor ${formatColor(style.borderColor)}\n`
  }
  if (style.fontSize !== undefined) {
    text += `    SetFontSize ${style.fontSize}\n`
  }
  if (style.minimapIcon) {
    text += `    MinimapIcon ${style.minimapIcon.size} ${style.minimapIcon.color} ${style.minimapIcon.shape}\n`
  }
  if (style.playEffect) {
    text += `    PlayEffect ${style.playEffect.color}${style.playEffect.temp ? ' Temp' : ''}\n`
  }
  if (style.alertSound) {
    text += `    PlayAlertSound ${style.alertSound.id} ${style.alertSound.volume}\n`
  }
  if (style.customSound) {
    const directive = style.customSound.optional ? 'CustomAlertSoundOptional' : 'CustomAlertSound'
    text += `    ${directive} "${style.customSound.soundFile}" ${style.customSound.volume}\n`
  }
  if (style.enableDropSound === false) {
    text += `    DisableDropSound\n`
  } else if (style.enableDropSound === true) {
    text += `    EnableDropSound\n`
  }

  return text
}

// ============================================================================
// 5. Побудова блоків із урахуванням правил і перевизначень
// ============================================================================
const buildMatchLines = (
  matchers: ItemMatcher[],
  extraConditions: FilterCondition[] = []
): string[] => {
  const lines: string[] = []
  const sample = matchers[0]

  const hasCustomRarity = extraConditions.some((c) => c.type === 'Rarity')
  const hasCustomClass = extraConditions.some((c) => (c.type as string) === 'Class')

  if (sample.itemClass && !hasCustomClass) {
    lines.push(`Class == "${sample.itemClass}"`)
  }
  if (sample.rarityCondition && !hasCustomRarity) {
    lines.push(`Rarity ${sample.rarityCondition}`)
  }

  const uniqueBaseTypes = Array.from(
    new Set(matchers.map((m) => m.baseType).filter((bt): bt is string => Boolean(bt)))
  )
  if (uniqueBaseTypes.length > 0) {
    const baseTypesStr = uniqueBaseTypes.map((bt) => `"${bt}"`).join(' ')
    lines.push(`BaseType == ${baseTypesStr}`)
  }

  extraConditions.forEach((cond) => {
    lines.push(formatCondition(cond))
  })

  return lines
}

const buildBlocksForGroup = (
  matchers: ItemMatcher[],
  baseStyle: ItemStyle,
  headerComment?: string
): FilterBlock[] => {
  const blocks: FilterBlock[] = []
  const priority = matchers[0].priority

  // Спершу йдуть правила з умовами (вони мають вищий пріоритет за базовий стиль)
  if (baseStyle.rules && baseStyle.rules.length > 0) {
    baseStyle.rules.forEach((rule, idx) => {
      const mergedStyle: ItemStyle = { ...baseStyle, ...rule.style }
      blocks.push({
        action: mergedStyle.hidden ? 'Hide' : 'Show',
        priority,
        headerComment: idx === 0 ? headerComment : undefined,
        matchLines: buildMatchLines(matchers, rule.conditions),
        style: mergedStyle
      })
    })
  }

  // Базове правило (fallback)
  blocks.push({
    action: baseStyle.hidden ? 'Hide' : 'Show',
    priority,
    headerComment: blocks.length === 0 ? headerComment : undefined,
    matchLines: buildMatchLines(matchers),
    style: baseStyle
  })

  return blocks
}

const serializeBlock = (block: FilterBlock): string => {
  let out = ''
  if (block.headerComment) {
    out += `${block.headerComment}\n`
  }
  out += `${block.action}\n`
  block.matchLines.forEach((line) => {
    out += `    ${line}\n`
  })
  out += generateStyleCommands(block.style)
  out += '\n'
  return out
}

// ============================================================================
// 6. Головна точка входу
// ============================================================================
export const generateFilterText = (
  styles: Record<string, ItemStyle>,
  tags: Record<string, FilterTag> = {}
): string => {
  const allBlocks: FilterBlock[] = []

  // 1. Обробка тегів (з автоматичним розбиттям змішаних тегів на сумісні підгрупи)
  Object.values(tags).forEach((tag) => {
    if (!tag.items || tag.items.length === 0) return

    const groupedBySignature = new Map<string, ItemMatcher[]>()
    tag.items.forEach((itemId) => {
      const matcher = resolveItemMatcher(itemId)
      const key = getMatcherGroupKey(matcher)
      const list = groupedBySignature.get(key) || []
      list.push(matcher)
      groupedBySignature.set(key, list)
    })

    const header =
      `# =========================================\n` +
      `# [[${tag.name}]]\n` +
      `# =========================================`

    let isFirstSubgroup = true
    groupedBySignature.forEach((matchers) => {
      allBlocks.push(
        ...buildBlocksForGroup(matchers, tag.style, isFirstSubgroup ? header : undefined)
      )
      isFirstSubgroup = false
    })
  })

  // 2. Обробка індивідуальних предметів (з дедуплікацією уніків зі спільною базою)
  const seenUniqueBases = new Set<string>()

  Object.entries(styles).forEach(([itemId, baseStyle]) => {
    const matcher = resolveItemMatcher(itemId)

    if (matcher.isUnique && matcher.baseType) {
      const baseKey = matcher.baseType.toLowerCase()
      if (seenUniqueBases.has(baseKey)) return
      seenUniqueBases.add(baseKey)
    }

    const comment = matcher.commentNote ? `# ${matcher.commentNote}` : `# ${itemId}`
    allBlocks.push(...buildBlocksForGroup([matcher], baseStyle, comment))
  })

  // 3. Сортування: Уніки (10) -> Валюта/Спец (20) -> Бази (30) -> Глобальні (80–93).
  // У межах уніків Show завжди вище за Hide, щоб не ховати дорогі уніки на спільній базі.
  allBlocks.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority
    if (a.priority === 10 && a.action !== b.action) {
      return a.action === 'Show' ? -1 : 1
    }
    return 0
  })

  return allBlocks.map(serializeBlock).join('')
}
