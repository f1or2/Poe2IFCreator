import itemsDataRaw from '../../../data/itemsDb.json'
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

const allItems = itemsDataRaw as ItemRecordWithMeta[]

const itemsById = new Map<string, ItemRecordWithMeta>(allItems.map((item) => [item.id, item]))

// Індекс усіх баз по categoryId, відсортований від найдовших назв до найкоротших
const baseNamesByCategory = new Map<string, string[]>()
const allBaseNames: string[] = []

allItems.forEach((item) => {
  if ((item.group || '').toLowerCase() !== 'base') return
  const cat = (item.categoryId || '').toLowerCase()
  const list = baseNamesByCategory.get(cat) || []
  list.push(item.id)
  baseNamesByCategory.set(cat, list)
  allBaseNames.push(item.id)
})

baseNamesByCategory.forEach((list) => list.sort((a, b) => b.length - a.length))
allBaseNames.sort((a, b) => b.length - a.length)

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

// Групуємо всі унікальні предмети за їхнім базовим типом
const uniqueSiblingsByBaseKey = new Map<string, string[]>()
const uniqueResolvedMap = new Map<string, { baseType: string; resolved: boolean }>()

allItems.forEach((item) => {
  const group = (item.group || '').toLowerCase()
  if (group !== 'unique' && !group.includes('unique')) return

  const info = resolveUniqueBaseType(item)
  uniqueResolvedMap.set(item.id, info)

  if (info.resolved) {
    const key = info.baseType.toLowerCase()
    const list = uniqueSiblingsByBaseKey.get(key) || []
    list.push(item.id)
    uniqueSiblingsByBaseKey.set(key, list)
  }
})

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
