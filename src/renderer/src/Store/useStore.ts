import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import i18n from '../i18n'
import { getItemMeta, getLinkedItemIds } from '../utils/uniqueBaseHelper'

export interface Color {
  r: number
  g: number
  b: number
  a?: number
}
export type MinimapColor =
  | 'Red'
  | 'Green'
  | 'Blue'
  | 'Brown'
  | 'White'
  | 'Yellow'
  | 'Cyan'
  | 'Grey'
  | 'Orange'
  | 'Pink'
  | 'Purple'
export type MinimapShape =
  | 'Circle'
  | 'Diamond'
  | 'Hexagon'
  | 'Square'
  | 'Star'
  | 'Triangle'
  | 'Cross'
  | 'Moon'
  | 'Raindrop'
  | 'Kite'
  | 'Pentagon'
  | 'UpsideDownHouse'
export type EffectColor = MinimapColor
export type ConditionType = 'AreaLevel' | 'StackSize' | 'Rarity'
export type ComparisonOp = '<=' | '>=' | '==' | '<' | '>'
export type RarityValue = 'Normal' | 'Magic' | 'Rare' | 'Unique'

export interface FilterCondition {
  id: string
  type: ConditionType
  operator: ComparisonOp
  value: number | RarityValue
}

export interface RuleOverride {
  id: string
  name?: string
  conditions: FilterCondition[]
  style: Partial<ItemStyle>
}

export interface ItemStyle {
  hidden?: boolean
  fontSize?: number
  textColor?: Color
  backgroundColor?: Color
  borderColor?: Color
  minimapIcon?: { size: 0 | 1 | 2; color: MinimapColor; shape: MinimapShape }
  playEffect?: { color: EffectColor; temp?: boolean }
  alertSound?: { id: number; volume: number }
  customSound?: { soundFile: string; soundDataUrl?: string; volume: number; optional?: boolean }
  enableDropSound?: boolean
  rules?: RuleOverride[]
}

export interface FilterTag {
  id: string
  name: string
  category?: string
  items: string[]
  style: ItemStyle
}

interface AppState {
  projectName: string
  setProjectName: (name: string) => void

  currentFilePath: string | null
  setCurrentFilePath: (path: string | null) => void

  isProjectOpen: boolean
  setIsProjectOpen: (open: boolean) => void

  selectedItem: string | null
  setSelectedItem: (id: string | null) => void

  styles: Record<string, ItemStyle>
  tags: Record<string, FilterTag>

  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void
  updateTagStyle: (tagId: string, newStyle: Partial<ItemStyle>) => void
  resetItemStyle: (id: string) => void
  resetTagStyle: (tagId: string) => void
  setAllStylesAndTags: (
    newStyles: Record<string, ItemStyle>,
    newTags: Record<string, FilterTag>
  ) => void

  createTag: (tagName: string) => string
  createTagWithItem: (tagName: string, initialItem: string, category?: string) => void
  addItemToTag: (tagId: string, item: string) => void
  removeItemFromTag: (tagId: string, item: string) => void
  renameTag: (tagId: string, newName: string) => void
  deleteTag: (tagId: string) => void

  isAdvancedOpen: boolean
  setIsAdvancedOpen: (val: boolean) => void

  isDirty: boolean
  markAsSaved: () => void

  createNewProject: (name: string) => void
}

// Хелпер для визначення загальної категорії тегу
const calculateTagCategory = (itemIds: string[]): string => {
  if (itemIds.length === 0) return 'Custom'

  const categories = new Set<string>()
  const groups = new Set<string>()

  itemIds.forEach((id) => {
    const item = getItemMeta(id)
    if (item) {
      categories.add(item.categoryId || 'Custom')
      groups.add(item.group || 'Custom')
    } else {
      categories.add('Custom')
      groups.add('Custom')
    }
  })

  // 1. Спочатку перевірка за categoryId
  if (categories.size === 1) {
    return Array.from(categories)[0]
  }

  // 2. Якщо categoryId різні, перевірка за group
  if (groups.size === 1) {
    return Array.from(groups)[0]
  }

  // 3. Якщо і categoryId, і group різні, повертаємо Mixed
  return 'Mixed'
}

// Видаляє base64-дані аудіофайлів перед записом у localStorage, щоб не перевищити ліміт 5 МБ
const stripCustomSoundData = (
  customSound: NonNullable<ItemStyle['customSound']>
): NonNullable<ItemStyle['customSound']> => ({
  soundFile: customSound.soundFile,
  volume: customSound.volume,
  ...(customSound.optional !== undefined ? { optional: customSound.optional } : {})
})

const stripSoundDataFromStyle = (style: ItemStyle): ItemStyle => {
  let changed = false
  let cleanedCustomSound = style.customSound

  if (style.customSound?.soundDataUrl) {
    cleanedCustomSound = stripCustomSoundData(style.customSound)
    changed = true
  }

  let cleanedRules = style.rules
  if (style.rules && style.rules.length > 0) {
    cleanedRules = style.rules.map((rule) => {
      if (rule.style.customSound?.soundDataUrl) {
        changed = true
        return {
          ...rule,
          style: {
            ...rule.style,
            customSound: stripCustomSoundData(rule.style.customSound)
          }
        }
      }
      return rule
    })
  }

  if (!changed) return style

  return {
    ...style,
    customSound: cleanedCustomSound,
    rules: cleanedRules
  }
}

const stripSoundDataFromStylesMap = (
  styles: Record<string, ItemStyle>
): Record<string, ItemStyle> => {
  const result: Record<string, ItemStyle> = {}
  Object.entries(styles).forEach(([key, style]) => {
    result[key] = stripSoundDataFromStyle(style)
  })
  return result
}

const stripSoundDataFromTagsMap = (tags: Record<string, FilterTag>): Record<string, FilterTag> => {
  const result: Record<string, FilterTag> = {}
  Object.entries(tags).forEach(([key, tag]) => {
    const cleanedStyle = stripSoundDataFromStyle(tag.style)
    result[key] = cleanedStyle === tag.style ? tag : { ...tag, style: cleanedStyle }
  })
  return result
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      projectName: i18n.t('store.defaultProjectName'),
      setProjectName: (name) => set({ projectName: name, isDirty: true }),

      currentFilePath: null,
      setCurrentFilePath: (path) => set({ currentFilePath: path }),

      isProjectOpen: false,
      setIsProjectOpen: (open) => set({ isProjectOpen: open }),

      selectedItem: 'Chaos Orb',
      setSelectedItem: (id) => set({ selectedItem: id }),

      styles: {},
      tags: {},
      isDirty: false,

      updateItemStyle: (id, newStyle) =>
        set((state) => {
          const linkedIds = getLinkedItemIds(id)
          const updatedStyles = { ...state.styles }

          linkedIds.forEach((linkedId) => {
            updatedStyles[linkedId] = {
              ...(updatedStyles[linkedId] || {}),
              ...newStyle
            }
          })

          return {
            isDirty: true,
            styles: updatedStyles
          }
        }),

      updateTagStyle: (tagId, newStyle) =>
        set((state) => ({
          isDirty: true,
          tags: {
            ...state.tags,
            [tagId]: {
              ...state.tags[tagId],
              style: {
                ...(state.tags[tagId]?.style || {}),
                ...newStyle
              }
            }
          }
        })),

      resetItemStyle: (id) =>
        set((state) => {
          const linkedIds = getLinkedItemIds(id)
          const linkedSet = new Set(linkedIds)

          const updatedStyles = { ...state.styles }
          linkedIds.forEach((linkedId) => {
            delete updatedStyles[linkedId]
          })

          const updatedTags = { ...state.tags }
          Object.keys(updatedTags).forEach((tagId) => {
            const tag = updatedTags[tagId]
            if (tag.items.some((item) => linkedSet.has(item))) {
              const newItems = tag.items.filter((item) => !linkedSet.has(item))
              if (newItems.length === 0) {
                delete updatedTags[tagId]
              } else {
                updatedTags[tagId] = {
                  ...tag,
                  items: newItems,
                  category: calculateTagCategory(newItems)
                }
              }
            }
          })

          return {
            isDirty: true,
            styles: updatedStyles,
            tags: updatedTags
          }
        }),

      resetTagStyle: (tagId) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag) return state

          return {
            isDirty: true,
            tags: {
              ...state.tags,
              [tagId]: { ...tag, style: {} }
            }
          }
        }),

      createTag: (tagName) => {
        const tagId = `tag_${Date.now()}`
        set((state) => ({
          isDirty: true,
          tags: {
            ...state.tags,
            [tagId]: {
              id: tagId,
              name: tagName.trim() || i18n.t('store.defaultTagName'),
              category: 'Custom',
              items: [],
              style: { hidden: false }
            }
          }
        }))
        return tagId
      },

      createTagWithItem: (tagName, initialItem) =>
        set((state) => {
          const tagId = `tag_${Date.now()}`
          const linkedIds = getLinkedItemIds(initialItem)
          const linkedSet = new Set(linkedIds)
          const baseStyle = state.styles[initialItem] || { hidden: false }

          const updatedStyles = { ...state.styles }
          linkedIds.forEach((linkedId) => {
            delete updatedStyles[linkedId]
          })

          const updatedTags = { ...state.tags }
          Object.keys(updatedTags).forEach((tKey) => {
            const filteredItems = updatedTags[tKey].items.filter((i) => !linkedSet.has(i))
            if (filteredItems.length === 0) {
              delete updatedTags[tKey]
            } else {
              updatedTags[tKey] = {
                ...updatedTags[tKey],
                items: filteredItems,
                category: calculateTagCategory(filteredItems)
              }
            }
          })

          const newCategory = calculateTagCategory(linkedIds)

          return {
            isDirty: true,
            styles: updatedStyles,
            tags: {
              ...updatedTags,
              [tagId]: {
                id: tagId,
                name: tagName.trim() || i18n.t('store.defaultTagName'),
                category: newCategory,
                items: linkedIds,
                style: baseStyle
              }
            }
          }
        }),

      addItemToTag: (tagId, item) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag) return state

          const linkedIds = getLinkedItemIds(item)
          const linkedSet = new Set(linkedIds)

          const updatedTags = { ...state.tags }
          Object.keys(updatedTags).forEach((tKey) => {
            if (tKey === tagId) return
            const filteredItems = updatedTags[tKey].items.filter((i) => !linkedSet.has(i))
            if (filteredItems.length === 0) {
              delete updatedTags[tKey]
            } else {
              updatedTags[tKey] = {
                ...updatedTags[tKey],
                items: filteredItems,
                category: calculateTagCategory(filteredItems)
              }
            }
          })

          const existingSet = new Set(tag.items)
          const itemsToAdd = linkedIds.filter((linkedId) => !existingSet.has(linkedId))
          if (itemsToAdd.length === 0) return state

          const newItems = [...tag.items, ...itemsToAdd]
          updatedTags[tagId] = {
            ...tag,
            items: newItems,
            category: calculateTagCategory(newItems)
          }

          const updatedStyles = { ...state.styles }
          linkedIds.forEach((linkedId) => {
            delete updatedStyles[linkedId]
          })

          return {
            isDirty: true,
            styles: updatedStyles,
            tags: updatedTags
          }
        }),

      removeItemFromTag: (tagId, item) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag) return state

          const linkedIds = getLinkedItemIds(item)
          const linkedSet = new Set(linkedIds)

          const newItems = tag.items.filter((i) => !linkedSet.has(i))
          const updatedTags = { ...state.tags }

          if (newItems.length === 0) {
            delete updatedTags[tagId]
          } else {
            updatedTags[tagId] = {
              ...tag,
              items: newItems,
              category: calculateTagCategory(newItems)
            }
          }

          const updatedStyles = { ...state.styles }
          linkedIds.forEach((linkedId) => {
            updatedStyles[linkedId] = { ...tag.style }
          })

          return {
            isDirty: true,
            tags: updatedTags,
            styles: updatedStyles
          }
        }),

      renameTag: (tagId, newName) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag) return state

          return {
            isDirty: true,
            tags: {
              ...state.tags,
              [tagId]: { ...tag, name: newName.trim() || tag.name }
            }
          }
        }),

      deleteTag: (tagId) =>
        set((state) => {
          const updatedTags = { ...state.tags }
          delete updatedTags[tagId]
          return { isDirty: true, tags: updatedTags }
        }),

      setAllStylesAndTags: (newStyles, newTags) =>
        set({ styles: newStyles, tags: newTags, isDirty: false }),

      isAdvancedOpen: false,
      setIsAdvancedOpen: (val) => set({ isAdvancedOpen: val }),

      markAsSaved: () => set({ isDirty: false }),

      createNewProject: (name) => {
        useStore.persist.clearStorage()
        set({
          projectName: name.trim() || i18n.t('store.defaultProjectName'),
          currentFilePath: null,
          styles: {},
          tags: {},
          selectedItem: 'Chaos Orb',
          isAdvancedOpen: false,
          isDirty: false,
          isProjectOpen: true
        })
      }
    }),
    {
      name: 'poe2-filter-project-autosave',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        projectName: state.projectName,
        currentFilePath: state.currentFilePath,
        styles: stripSoundDataFromStylesMap(state.styles),
        tags: stripSoundDataFromTagsMap(state.tags),
        isAdvancedOpen: state.isAdvancedOpen,
        isProjectOpen: state.isProjectOpen
      })
    }
  )
)
