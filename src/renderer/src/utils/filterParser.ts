import {
  ItemStyle,
  FilterTag,
  Color,
  MinimapColor,
  MinimapShape,
  EffectColor,
  FilterCondition,
  ConditionType,
  ComparisonOp,
  RarityValue
} from '../Store/useStore'
import { GLOBAL_RULES } from './globalRulesConfig'
import { getLinkedItemIds } from './uniqueBaseHelper'
import itemsDataRaw from '../../../data/itemsDb.json'
import { ItemRecord } from '../types/Item'

const allItems = itemsDataRaw as ItemRecord[]

const parseColor = (tokens: string[]): Color | undefined => {
  if (tokens.length < 3) return undefined
  const r = Number(tokens[0])
  const g = Number(tokens[1])
  const b = Number(tokens[2])
  const a = tokens[3] !== undefined ? Number(tokens[3]) : 255
  if ([r, g, b, a].some(Number.isNaN)) return undefined
  return { r, g, b, a }
}

const extractQuotedValues = (raw: string): string[] => {
  const matches = Array.from(raw.matchAll(/"([^"]+)"/g)).map((m) => m[1])
  if (matches.length > 0) return matches
  return raw
    .replace(/^==\s*/, '')
    .split(/\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

interface ParsedBlock {
  action: 'Show' | 'Hide'
  tagName?: string
  baseTypes: string[]
  itemClasses: string[]
  rarityOp?: ComparisonOp
  rarityVal?: RarityValue
  conditions: FilterCondition[]
  style: ItemStyle
}

export interface ParsedFilterProject {
  styles: Record<string, ItemStyle>
  tags: Record<string, FilterTag>
}

export const parseFilterText = (filterText: string): ParsedFilterProject => {
  const lines = filterText.replace(/^\uFEFF/, '').split(/\r?\n/)
  const blocks: ParsedBlock[] = []

  let currentTagName: string | undefined
  let currentBlock: ParsedBlock | null = null
  let condCounter = 0

  const flushBlock = (): void => {
    if (currentBlock) {
      blocks.push(currentBlock)
      currentBlock = null
    }
  }

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (!trimmed) continue

    // Розпізнаємо заголовок тегу виду: # [[Tag Name]]
    if (trimmed.startsWith('#')) {
      const tagMatch = trimmed.match(/^#\s*\[\[(.+?)\]\]\s*$/)
      if (tagMatch) {
        currentTagName = tagMatch[1].trim()
      } else if (/^#\s*=+\s*$/.test(trimmed)) {
        // Розділювач секції — не скидаємо currentTagName, якщо він щойно відкрився
      } else {
        // Звичайний коментар перед окремим блоком скидає попередній тег
        currentTagName = undefined
      }
      continue
    }

    if (trimmed === 'Show' || trimmed === 'Hide') {
      flushBlock()
      currentBlock = {
        action: trimmed,
        tagName: currentTagName,
        baseTypes: [],
        itemClasses: [],
        conditions: [],
        style: { hidden: trimmed === 'Hide' }
      }
      continue
    }

    if (!currentBlock) continue

    const spaceIdx = trimmed.search(/\s/)
    const keyword = spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx)
    const rest = spaceIdx === -1 ? '' : trimmed.slice(spaceIdx + 1).trim()

    switch (keyword) {
      case 'BaseType':
        currentBlock.baseTypes.push(...extractQuotedValues(rest))
        break

      case 'Class':
        currentBlock.itemClasses.push(...extractQuotedValues(rest))
        break

      case 'Rarity': {
        const match = rest.match(/^(<=|>=|==|<|>)?\s*(Normal|Magic|Rare|Unique)$/i)
        if (match) {
          const op = (match[1] || '==') as ComparisonOp
          const val = (match[2][0].toUpperCase() + match[2].slice(1).toLowerCase()) as RarityValue
          currentBlock.rarityOp = op
          currentBlock.rarityVal = val
        }
        break
      }

      case 'AreaLevel':
      case 'StackSize':
      case 'ItemLevel': {
        const match = rest.match(/^(<=|>=|==|<|>)?\s*(\d+)$/)
        if (match) {
          condCounter += 1
          currentBlock.conditions.push({
            id: `cond_imp_${condCounter}`,
            type: keyword as ConditionType,
            operator: (match[1] || '==') as ComparisonOp,
            value: Number(match[2])
          })
        }
        break
      }

      case 'SetTextColor': {
        const c = parseColor(rest.split(/\s+/))
        if (c) currentBlock.style.textColor = c
        break
      }

      case 'SetBackgroundColor': {
        const c = parseColor(rest.split(/\s+/))
        if (c) currentBlock.style.backgroundColor = c
        break
      }

      case 'SetBorderColor': {
        const c = parseColor(rest.split(/\s+/))
        if (c) currentBlock.style.borderColor = c
        break
      }

      case 'SetFontSize': {
        const size = Number(rest)
        if (!Number.isNaN(size)) currentBlock.style.fontSize = size
        break
      }

      case 'MinimapIcon': {
        const parts = rest.split(/\s+/)
        const size = Number(parts[0])
        if ((size === 0 || size === 1 || size === 2) && parts[1] && parts[2]) {
          currentBlock.style.minimapIcon = {
            size,
            color: parts[1] as MinimapColor,
            shape: parts[2] as MinimapShape
          }
        }
        break
      }

      case 'PlayEffect': {
        const parts = rest.split(/\s+/)
        if (parts[0]) {
          currentBlock.style.playEffect = {
            color: parts[0] as EffectColor,
            temp: parts[1]?.toLowerCase() === 'temp'
          }
        }
        break
      }

      case 'PlayAlertSound': {
        const parts = rest.split(/\s+/)
        const id = Number(parts[0])
        const volume = parts[1] !== undefined ? Number(parts[1]) : 300
        if (!Number.isNaN(id)) {
          currentBlock.style.alertSound = {
            id: Math.max(1, Math.min(16, id)),
            volume: Number.isNaN(volume) ? 300 : volume
          }
        }
        break
      }

      case 'CustomAlertSound':
      case 'CustomAlertSoundOptional': {
        const match = rest.match(/^"([^"]+)"(?:\s+(\d+))?/)
        if (match) {
          currentBlock.style.customSound = {
            soundFile: match[1],
            volume: match[2] ? Number(match[2]) : 300,
            optional: keyword === 'CustomAlertSoundOptional'
          }
        }
        break
      }

      case 'DisableDropSound':
        currentBlock.style.enableDropSound = false
        break

      case 'EnableDropSound':
        currentBlock.style.enableDropSound = true
        break

      default:
        break
    }
  }

  flushBlock()

  const styles: Record<string, ItemStyle> = {}
  const tagsByName = new Map<string, FilterTag>()
  let tagCounter = 0

  const resolveBlockTargetIds = (block: ParsedBlock): string[] => {
    // 1. Збіг із глобальними правилами (Rarity / Class / Gold / Quest)
    if (block.baseTypes.length === 0) {
      const globalMatch = GLOBAL_RULES.find((r) => {
        if (block.itemClasses.length === 1 && r.matcher.itemClass === block.itemClasses[0]) {
          return true
        }
        if (
          block.itemClasses.length === 0 &&
          block.rarityVal &&
          r.matcher.rarityCondition === block.rarityVal
        ) {
          return true
        }
        return false
      })
      if (globalMatch) return [globalMatch.id]
    }

    if (block.baseTypes.length === 1 && block.baseTypes[0] === 'Gold') {
      return ['__global_gold__']
    }

    // 2. Збіг по BaseType з itemsDb.json
    const resolvedIds = new Set<string>()
    for (const bt of block.baseTypes) {
      const btLower = bt.toLowerCase()
      const matchedItems = allItems.filter((item) => {
        const itemBt = (item.id || item.name || '').toLowerCase()
        if (itemBt !== btLower) return false
        const isUniqueItem = (item.group || '').toLowerCase().includes('unique')
        if (block.rarityVal === 'Unique' && block.rarityOp === '==') return isUniqueItem
        if (block.rarityOp === '<=') return !isUniqueItem
        return true
      })

      if (matchedItems.length > 0) {
        matchedItems.forEach((m) => resolvedIds.add(m.id))
      } else {
        getLinkedItemIds(bt).forEach((id) => resolvedIds.add(id))
      }
    }

    return Array.from(resolvedIds)
  }

  blocks.forEach((block, idx) => {
    const targetIds = resolveBlockTargetIds(block)
    if (targetIds.length === 0) return

    // Якщо блок належить тегу [[TagName]]
    if (block.tagName) {
      let tag = tagsByName.get(block.tagName)
      if (!tag) {
        tagCounter += 1
        tag = {
          id: `tag_imp_${tagCounter}`,
          name: block.tagName,
          category: 'Custom',
          items: [],
          style: { ...block.style }
        }
        tagsByName.set(block.tagName, tag)
      }

      if (block.conditions.length > 0) {
        const existingRules = tag.style.rules || []
        tag.style.rules = [
          ...existingRules,
          {
            id: `rule_imp_${idx}`,
            name: `Rule ${existingRules.length + 1}`,
            conditions: block.conditions,
            style: { ...block.style }
          }
        ]
      } else {
        tag.style = { ...tag.style, ...block.style }
      }

      const existingSet = new Set(tag.items)
      targetIds.forEach((id) => {
        if (!existingSet.has(id)) {
          tag!.items.push(id)
          existingSet.add(id)
        }
      })
      return
    }

    // Індивідуальні предмети / глобальні правила
    targetIds.forEach((id) => {
      const prevStyle = styles[id] || {}
      if (block.conditions.length > 0) {
        const prevRules = prevStyle.rules || []
        styles[id] = {
          ...prevStyle,
          rules: [
            ...prevRules,
            {
              id: `rule_imp_${idx}_${id}`,
              name: `Rule ${prevRules.length + 1}`,
              conditions: block.conditions,
              style: { ...block.style }
            }
          ]
        }
      } else {
        styles[id] = {
          ...prevStyle,
          ...block.style
        }
      }
    })
  })

  const tags: Record<string, FilterTag> = {}
  tagsByName.forEach((tag) => {
    tags[tag.id] = tag
  })

  return { styles, tags }
}
