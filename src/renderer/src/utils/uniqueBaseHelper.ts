import { ItemRecord } from '../types/Item'

export type ItemRecordWithMeta = ItemRecord & {
  baseType?: string
  itemClass?: string
}

export interface UniqueBaseInfo {
  baseType: string
  resolved: boolean
  siblings: string[]
}

let itemsById = new Map<string, ItemRecordWithMeta>()
let baseNamesByCategory = new Map<string, string[]>()
let allBaseNames: string[] = []
let uniqueSiblingsByBaseKey = new Map<string, string[]>()
let uniqueResolvedMap = new Map<string, { baseType: string; resolved: boolean }>()

const matchBaseSuffix = (uniqueName: string, candidates: string[]): string | undefined => {
  const lowerName = uniqueName.toLowerCase()
  return candidates.find((baseName) => {
    const lowerBase = baseName.toLowerCase()
    return lowerName === lowerBase || lowerName.endsWith(` ${lowerBase}`)
  })
}

const resolveUniqueBaseType = (
  item: ItemRecordWithMeta
): { baseType: string; resolved: boolean } => {
  if (item.baseType) {
    return { baseType: item.baseType, resolved: true }
  }

  const cat = (item.categoryId || '').toLowerCase()
  const categoryBases = baseNamesByCategory.get(cat)

  if (categoryBases) {
    const matched = matchBaseSuffix(item.id, categoryBases)
    if (matched) return { baseType: matched, resolved: true }
  }

  const globalMatched = matchBaseSuffix(item.id, allBaseNames)
  if (globalMatched) return { baseType: globalMatched, resolved: true }

  return { baseType: item.id, resolved: false }
}

export const rebuildItemIndexes = (allItems: ItemRecordWithMeta[]): void => {
  const nextItemsById = new Map<string, ItemRecordWithMeta>()
  const nextBaseNamesByCategory = new Map<string, string[]>()
  const nextAllBaseNames: string[] = []
  const nextUniqueSiblingsByBaseKey = new Map<string, string[]>()
  const nextUniqueResolvedMap = new Map<string, { baseType: string; resolved: boolean }>()

  allItems.forEach((item) => {
    nextItemsById.set(item.id, item)

    if ((item.group || '').toLowerCase() === 'base') {
      const cat = (item.categoryId || '').toLowerCase()
      const list = nextBaseNamesByCategory.get(cat) || []
      list.push(item.id)
      nextBaseNamesByCategory.set(cat, list)
      nextAllBaseNames.push(item.id)
    }
  })

  nextBaseNamesByCategory.forEach((list) => list.sort((a, b) => b.length - a.length))
  nextAllBaseNames.sort((a, b) => b.length - a.length)

  baseNamesByCategory = nextBaseNamesByCategory
  allBaseNames = nextAllBaseNames

  allItems.forEach((item) => {
    const group = (item.group || '').toLowerCase()
    if (group !== 'unique' && !group.includes('unique')) return

    const info = resolveUniqueBaseType(item)
    nextUniqueResolvedMap.set(item.id, info)

    if (info.resolved) {
      const key = info.baseType.toLowerCase()
      const list = nextUniqueSiblingsByBaseKey.get(key) || []
      list.push(item.id)
      nextUniqueSiblingsByBaseKey.set(key, list)
    }
  })

  itemsById = nextItemsById
  uniqueSiblingsByBaseKey = nextUniqueSiblingsByBaseKey
  uniqueResolvedMap = nextUniqueResolvedMap
}

export const getItemMeta = (itemId: string): ItemRecordWithMeta | undefined => {
  return itemsById.get(itemId)
}

export const getUniqueBaseInfo = (itemId: string): UniqueBaseInfo | null => {
  const info = uniqueResolvedMap.get(itemId)
  if (!info) return null

  const siblings = info.resolved
    ? uniqueSiblingsByBaseKey.get(info.baseType.toLowerCase()) || [itemId]
    : [itemId]

  return {
    baseType: info.baseType,
    resolved: info.resolved,
    siblings
  }
}

export const getLinkedItemIds = (itemId: string): string[] => {
  const info = getUniqueBaseInfo(itemId)
  if (!info || !info.resolved) return [itemId]
  return info.siblings
}
