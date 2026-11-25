import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import i18n from '../i18n'
import itemsDataRaw from '../../../data/itemsDb.json'
import { ItemRecord } from '../types/Item'

const itemsData = itemsDataRaw as ItemRecord[]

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
export type ConditionType = 'AreaLevel' | 'StackSize'
export type ComparisonOp = '<=' | '>=' | '==' | '<' | '>'

export interface FilterCondition {
  id: string
  type: ConditionType
  operator: ComparisonOp
  value: number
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
  setAllStylesAndTags: (
    newStyles: Record<string, ItemStyle>,
    newTags: Record<string, FilterTag>
  ) => void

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
    const item = itemsData.find((i) => i.id === id)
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
        set((state) => ({
          isDirty: true,
          styles: {
            ...state.styles,
            [id]: {
              ...(state.styles[id] || {}),
              ...newStyle
            }
          }
        })),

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
          const updatedStyles = { ...state.styles }
          delete updatedStyles[id]

          const updatedTags = { ...state.tags }
          Object.keys(updatedTags).forEach((tagId) => {
            const tag = updatedTags[tagId]
            if (tag.items.includes(id)) {
              const newItems = tag.items.filter((item) => item !== id)
              updatedTags[tagId] = {
                ...tag,
                items: newItems,
                category: calculateTagCategory(newItems) // Оновлюємо категорію після видалення
              }
            }
          })

          return {
            isDirty: true,
            styles: updatedStyles,
            tags: updatedTags
          }
        }),

      createTagWithItem: (tagName, initialItem) =>
        set((state) => {
          const tagId = `tag_${Date.now()}`
          const baseStyle = state.styles[initialItem] || { hidden: false }

          const updatedStyles = { ...state.styles }
          delete updatedStyles[initialItem]

          const updatedTags = { ...state.tags }
          Object.keys(updatedTags).forEach((tKey) => {
            updatedTags[tKey] = {
              ...updatedTags[tKey],
              items: updatedTags[tKey].items.filter((i) => i !== initialItem),
              // Якщо предмет був в іншому тегу, оновлюємо категорію того тегу
              category: calculateTagCategory(
                updatedTags[tKey].items.filter((i) => i !== initialItem)
              )
            }
          })

          // Розраховуємо категорію для нового тегу
          const newCategory = calculateTagCategory([initialItem])

          return {
            isDirty: true,
            styles: updatedStyles,
            tags: {
              ...updatedTags,
              [tagId]: {
                id: tagId,
                // Переконайтеся, що ключ перекладу 'store.defaultTagName' існує у файлах локалізації
                name: tagName.trim() || i18n.t('store.defaultTagName'),
                category: newCategory,
                items: [initialItem],
                style: baseStyle
              }
            }
          }
        }),

      addItemToTag: (tagId, item) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag || tag.items.includes(item)) return state

          const updatedTags = { ...state.tags }
          Object.keys(updatedTags).forEach((tKey) => {
            updatedTags[tKey] = {
              ...updatedTags[tKey],
              items: updatedTags[tKey].items.filter((i) => i !== item),
              category: calculateTagCategory(updatedTags[tKey].items.filter((i) => i !== item))
            }
          })

          const newItems = [...tag.items, item]
          updatedTags[tagId] = {
            ...tag,
            items: newItems,
            category: calculateTagCategory(newItems) // Перераховуємо категорію при додаванні
          }

          const updatedStyles = { ...state.styles }
          delete updatedStyles[item]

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

          const newItems = tag.items.filter((i) => i !== item)
          const updatedTags = { ...state.tags }

          if (newItems.length === 0) {
            delete updatedTags[tagId]
          } else {
            updatedTags[tagId] = {
              ...tag,
              items: newItems,
              category: calculateTagCategory(newItems) // Перераховуємо категорію при видаленні
            }
          }

          return {
            isDirty: true,
            tags: updatedTags,
            styles: {
              ...state.styles,
              [item]: { ...tag.style }
            }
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
        styles: state.styles,
        tags: state.tags,
        isAdvancedOpen: state.isAdvancedOpen,
        isProjectOpen: state.isProjectOpen
      })
    }
  )
)
