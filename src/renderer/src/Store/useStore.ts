import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import i18n from '../i18n'
import { getItemMeta, getLinkedItemIds } from '../utils/uniqueBaseHelper'
import type { AppDialogState } from '../components/common/DialogOverlay'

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
export type ConditionType =
  'AreaLevel' | 'StackSize' | 'Rarity' | 'ItemLevel' | 'UnidentifiedItemTier'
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

export interface GeneratedTagSpec {
  name: string
  category?: string
  items: string[]
  style: ItemStyle
}

export interface ConfirmDialogOptions {
  title?: string
  message: string
  confirmLabel?: string
  saveAndExitLabel?: string
  cancelLabel?: string
  isDanger?: boolean
  onConfirm: () => void
  onSaveAndExit?: () => void | Promise<void>
  onCancel?: () => void
}

interface SavedProjectSnapshot {
  projectName: string
  currentFilePath: string | null
  styles: Record<string, ItemStyle>
  tags: Record<string, FilterTag>
}

interface AppState {
  projectName: string
  setProjectName: (name: string) => void

  currentFilePath: string | null
  setCurrentFilePath: (path: string | null) => void

  isProjectOpen: boolean
  setIsProjectOpen: (open: boolean) => void

  hasActiveSession: boolean
  setHasActiveSession: (hasSession: boolean) => void

  selectedItem: string | null
  setSelectedItem: (id: string | null) => void

  selectedItems: string[]
  toggleItemSelection: (id: string) => void
  clearSelectedItems: () => void

  styles: Record<string, ItemStyle>
  tags: Record<string, FilterTag>
  savedSnapshot: SavedProjectSnapshot | null

  updateItemStyle: (id: string, newStyle: Partial<ItemStyle>) => void
  updateTagStyle: (tagId: string, newStyle: Partial<ItemStyle>) => void
  resetItemStyle: (id: string) => void
  resetTagStyle: (tagId: string) => void
  setAllStylesAndTags: (
    newStyles: Record<string, ItemStyle>,
    newTags: Record<string, FilterTag>
  ) => void
  applyGeneratedTags: (
    generatedTags: GeneratedTagSpec[],
    options?: { preserveManualChanges?: boolean }
  ) => void

  createTag: (tagName: string) => string
  createTagWithItem: (tagName: string, initialItem: string, category?: string) => void
  createTagWithItems: (tagName: string, items: string[]) => string
  addItemToTag: (tagId: string, item: string) => void
  addItemsToTag: (tagId: string, items: string[]) => void
  removeItemFromTag: (tagId: string, item: string) => void
  removeItemsFromTag: (tagId: string, items: string[]) => void
  removeItemsFromTags: (items: string[]) => void
  renameTag: (tagId: string, newName: string) => void
  deleteTag: (tagId: string) => void

  isAdvancedOpen: boolean
  setIsAdvancedOpen: (val: boolean) => void

  isDirty: boolean
  markAsSaved: () => void
  revertToSavedSnapshot: () => void

  createNewProject: (name: string) => void

  dialog: AppDialogState | null
  closeDialog: () => void
  showAlert: (message: string, title?: string) => void
  showConfirm: (options: ConfirmDialogOptions) => void
}

const normalizeName = (name: string): string => name.trim().toLowerCase().replace(/\s+/g, ' ')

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

  if (categories.size === 1) return Array.from(categories)[0]
  if (groups.size === 1) return Array.from(groups)[0]
  return 'Mixed'
}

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

const cloneSnapshot = (
  projectName: string,
  currentFilePath: string | null,
  styles: Record<string, ItemStyle>,
  tags: Record<string, FilterTag>
): SavedProjectSnapshot => ({
  projectName,
  currentFilePath,
  styles: JSON.parse(JSON.stringify(stripSoundDataFromStylesMap(styles))),
  tags: JSON.parse(JSON.stringify(stripSoundDataFromTagsMap(tags)))
})

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      projectName: i18n.t('store.defaultProjectName'),
      setProjectName: (name) => set({ projectName: name, isDirty: true }),

      currentFilePath: null,
      setCurrentFilePath: (path) => set({ currentFilePath: path }),

      isProjectOpen: false,
      setIsProjectOpen: (open) =>
        set((state) => ({
          isProjectOpen: open,
          hasActiveSession: open ? true : state.hasActiveSession
        })),

      hasActiveSession: false,
      setHasActiveSession: (hasSession) => set({ hasActiveSession: hasSession }),

      selectedItem: 'Chaos Orb',
      setSelectedItem: (id) => set({ selectedItem: id, selectedItems: [] }),

      selectedItems: [],
      toggleItemSelection: (id) =>
        set((state) => {
          const current = state.selectedItems
          if (current.includes(id)) {
            const next = current.filter((item) => item !== id)
            return {
              selectedItems: next,
              selectedItem:
                state.selectedItem === id
                  ? (next[next.length - 1] ?? state.selectedItem)
                  : state.selectedItem
            }
          }

          const base =
            current.length === 0 && state.selectedItem && state.selectedItem !== id
              ? [state.selectedItem]
              : current

          return {
            selectedItems: [...base, id],
            selectedItem: id
          }
        }),
      clearSelectedItems: () => set({ selectedItems: [] }),

      styles: {},
      tags: {},
      savedSnapshot: null,
      isDirty: false,

      dialog: null,
      closeDialog: () => set({ dialog: null }),
      showAlert: (message, title) =>
        set({
          dialog: {
            type: 'alert',
            title,
            message
          }
        }),
      showConfirm: (options) =>
        set({
          dialog: {
            type: 'confirm',
            ...options
          }
        }),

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
        const tagId = `tag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
        set((state) => ({
          isDirty: true,
          tags: {
            ...state.tags,
            [tagId]: {
              id: tagId,
              name: tagName.trim() || i18n.t('store.defaultTierName'),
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
          const tagId = `tag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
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
                name: tagName.trim() || i18n.t('store.defaultTierName'),
                category: newCategory,
                items: linkedIds,
                style: baseStyle
              }
            }
          }
        }),

      createTagWithItems: (tagName, items) => {
        const tagId = `tag_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
        set((state) => {
          const allLinkedIds = Array.from(new Set(items.flatMap((item) => getLinkedItemIds(item))))
          const linkedSet = new Set(allLinkedIds)
          const baseStyle = (items[0] && state.styles[items[0]]) || { hidden: false }

          const updatedStyles = { ...state.styles }
          allLinkedIds.forEach((linkedId) => {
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

          return {
            isDirty: true,
            selectedItems: [],
            styles: updatedStyles,
            tags: {
              ...updatedTags,
              [tagId]: {
                id: tagId,
                name: tagName.trim() || i18n.t('store.defaultTierName'),
                category: calculateTagCategory(allLinkedIds),
                items: allLinkedIds,
                style: baseStyle
              }
            }
          }
        })
        return tagId
      },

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

      addItemsToTag: (tagId, items) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag || items.length === 0) return state

          const allLinkedIds = Array.from(new Set(items.flatMap((item) => getLinkedItemIds(item))))
          const linkedSet = new Set(allLinkedIds)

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
          const itemsToAdd = allLinkedIds.filter((linkedId) => !existingSet.has(linkedId))
          const newItems = [...tag.items, ...itemsToAdd]

          updatedTags[tagId] = {
            ...tag,
            items: newItems,
            category: calculateTagCategory(newItems)
          }

          const updatedStyles = { ...state.styles }
          allLinkedIds.forEach((linkedId) => {
            delete updatedStyles[linkedId]
          })

          return {
            isDirty: true,
            selectedItems: [],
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

      removeItemsFromTag: (tagId, items) =>
        set((state) => {
          const tag = state.tags[tagId]
          if (!tag || items.length === 0) return state

          const allLinkedIds = Array.from(new Set(items.flatMap((item) => getLinkedItemIds(item))))
          const linkedSet = new Set(allLinkedIds)

          const removedIds = tag.items.filter((i) => linkedSet.has(i))
          if (removedIds.length === 0) return state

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
          removedIds.forEach((linkedId) => {
            updatedStyles[linkedId] = { ...tag.style }
          })

          return {
            isDirty: true,
            selectedItems: [],
            tags: updatedTags,
            styles: updatedStyles
          }
        }),

      removeItemsFromTags: (items) =>
        set((state) => {
          if (items.length === 0) return state

          const allLinkedIds = Array.from(new Set(items.flatMap((item) => getLinkedItemIds(item))))
          const linkedSet = new Set(allLinkedIds)

          const updatedTags = { ...state.tags }
          const updatedStyles = { ...state.styles }
          let changed = false

          Object.keys(updatedTags).forEach((tagId) => {
            const tag = updatedTags[tagId]
            const removedFromThisTag = tag.items.filter((i) => linkedSet.has(i))
            if (removedFromThisTag.length === 0) return

            changed = true
            const newItems = tag.items.filter((i) => !linkedSet.has(i))
            if (newItems.length === 0) {
              delete updatedTags[tagId]
            } else {
              updatedTags[tagId] = {
                ...tag,
                items: newItems,
                category: calculateTagCategory(newItems)
              }
            }

            removedFromThisTag.forEach((linkedId) => {
              updatedStyles[linkedId] = { ...tag.style }
            })
          })

          if (!changed) return state

          return {
            isDirty: true,
            selectedItems: [],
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

      applyGeneratedTags: (generatedTags, options) =>
        set((state) => {
          const preserveManual = options?.preserveManualChanges ?? true
          const existingAutoStyleByName: Record<string, ItemStyle> = {}
          const nextTags: Record<string, FilterTag> = {}

          Object.entries(state.tags).forEach(([tagId, tag]) => {
            if (tagId.startsWith('auto_tag_')) {
              existingAutoStyleByName[normalizeName(tag.name)] = tag.style
            } else {
              nextTags[tagId] = { ...tag, items: [...tag.items] }
            }
          })

          const manualItemSet = new Set<string>()
          Object.entries(state.styles).forEach(([itemId, style]) => {
            if (style && Object.keys(style).length > 0) {
              getLinkedItemIds(itemId).forEach((id) => manualItemSet.add(normalizeName(id)))
            }
          })
          Object.values(nextTags).forEach((tag) => {
            tag.items.forEach((itemId) => {
              getLinkedItemIds(itemId).forEach((id) => manualItemSet.add(normalizeName(id)))
            })
          })

          const nextStyles: Record<string, ItemStyle> = { ...state.styles }
          const assignedNormalized = new Set<string>()

          generatedTags.forEach((spec, idx) => {
            const expandedItems = Array.from(
              new Set(spec.items.flatMap((itemId) => getLinkedItemIds(itemId)))
            ).filter((id) => {
              const key = normalizeName(id)
              if (assignedNormalized.has(key)) return false
              if (preserveManual && manualItemSet.has(key)) return false
              return true
            })

            if (expandedItems.length === 0) return

            expandedItems.forEach((id) => assignedNormalized.add(normalizeName(id)))

            const tagName = spec.name.trim()
            const savedStyle = existingAutoStyleByName[normalizeName(tagName)]
            const tagId = `auto_tag_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`

            nextTags[tagId] = {
              id: tagId,
              name: tagName,
              category: spec.category || calculateTagCategory(expandedItems),
              items: expandedItems,
              style: savedStyle ? { ...savedStyle } : { ...spec.style }
            }
          })

          if (!preserveManual && assignedNormalized.size > 0) {
            Object.keys(nextStyles).forEach((itemId) => {
              if (assignedNormalized.has(normalizeName(itemId))) {
                delete nextStyles[itemId]
              }
            })

            Object.keys(nextTags).forEach((tagId) => {
              if (tagId.startsWith('auto_tag_')) return
              const tag = nextTags[tagId]
              const filtered = tag.items.filter((id) => !assignedNormalized.has(normalizeName(id)))
              if (filtered.length === 0) {
                delete nextTags[tagId]
              } else if (filtered.length !== tag.items.length) {
                nextTags[tagId] = {
                  ...tag,
                  items: filtered,
                  category: calculateTagCategory(filtered)
                }
              }
            })
          }

          return {
            isDirty: true,
            tags: nextTags,
            styles: nextStyles
          }
        }),

      setAllStylesAndTags: (newStyles, newTags) =>
        set((state) => ({
          styles: newStyles,
          tags: newTags,
          selectedItems: [],
          savedSnapshot: cloneSnapshot(
            state.projectName,
            state.currentFilePath,
            newStyles,
            newTags
          ),
          isDirty: false,
          hasActiveSession: true
        })),

      isAdvancedOpen: false,
      setIsAdvancedOpen: (val) => set({ isAdvancedOpen: val }),

      markAsSaved: () =>
        set((state) => ({
          isDirty: false,
          savedSnapshot: cloneSnapshot(
            state.projectName,
            state.currentFilePath,
            state.styles,
            state.tags
          )
        })),

      revertToSavedSnapshot: () =>
        set((state) => {
          const snap = state.savedSnapshot
          if (!snap) {
            return {
              isDirty: false,
              selectedItems: []
            }
          }
          return {
            projectName: snap.projectName,
            currentFilePath: snap.currentFilePath,
            styles: JSON.parse(JSON.stringify(snap.styles)),
            tags: JSON.parse(JSON.stringify(snap.tags)),
            selectedItems: [],
            isDirty: false
          }
        }),

      createNewProject: (name) => {
        const cleanName = name.trim() || i18n.t('store.defaultProjectName')
        useStore.persist.clearStorage()
        set({
          projectName: cleanName,
          currentFilePath: null,
          styles: {},
          tags: {},
          savedSnapshot: cloneSnapshot(cleanName, null, {}, {}),
          selectedItem: 'Chaos Orb',
          selectedItems: [],
          isAdvancedOpen: false,
          isDirty: false,
          isProjectOpen: true,
          hasActiveSession: true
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
        savedSnapshot: state.savedSnapshot,
        isDirty: state.isDirty,
        isAdvancedOpen: state.isAdvancedOpen,
        isProjectOpen: state.isProjectOpen,
        hasActiveSession: state.hasActiveSession
      })
    }
  )
)
