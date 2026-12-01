import React, { useCallback, useMemo } from 'react'
import { useStore } from '../Store/useStore'
import { getLinkedItemIds } from '../utils/uniqueBaseHelper'

export interface StashSlotSelection {
  selectedItem: string | null
  checkIsHidden: (id: string) => boolean
  handleSlotClick: (id: string, e: React.MouseEvent<HTMLDivElement>) => void
  checkIsSameTag: (id: string) => boolean
}

export const useStashSlotSelection = (): StashSlotSelection => {
  const { selectedItem, tags, styles } = useStore()

  // Хелпер: чи прихований предмет
  const checkIsHidden = useCallback(
    (id: string): boolean => {
      const parent = Object.values(tags).find((t) => t.items.includes(id))
      if (parent) {
        return Boolean(parent.style?.hidden)
      }
      return Boolean(styles[id]?.hidden)
    },
    [tags, styles]
  )

  // Кешуємо активний тег, щоб не робити важкий .find() на кожен слот при рендері
  const activeTag = useMemo(() => {
    return Object.values(tags).find((t) => t.items.includes(selectedItem || ''))
  }, [tags, selectedItem])

  // Кешуємо пов'язані уніки зі спільною базою для вибраного предмета
  const linkedSelectedIds = useMemo(() => {
    if (!selectedItem) return new Set<string>()
    return new Set(getLinkedItemIds(selectedItem))
  }, [selectedItem])

  // Хелпер: чи належить до того ж тегу або має спільну унікальну базу
  const checkIsSameTag = useCallback(
    (id: string): boolean => {
      if (id === selectedItem) return false
      if (activeTag && activeTag.items.includes(id)) return true
      return linkedSelectedIds.has(id)
    },
    [activeTag, selectedItem, linkedSelectedIds]
  )

  const handleSlotClick = useCallback((id: string, e: React.MouseEvent<HTMLDivElement>): void => {
    const state = useStore.getState()
    const currentTags = state.tags
    const currentStyles = state.styles

    // Якщо затиснуто Ctrl або Cmd (Mac) — перемикаємо видимість
    if (e.ctrlKey || e.metaKey) {
      const parentTier = Object.values(currentTags).find((t) => t.items.includes(id))
      const currentHidden = parentTier
        ? Boolean(parentTier.style?.hidden)
        : Boolean(currentStyles[id]?.hidden)

      if (parentTier) {
        state.updateTagStyle(parentTier.id, { hidden: !currentHidden })
      } else {
        state.updateItemStyle(id, { hidden: !currentHidden })
      }
      return
    }

    // Звичайний клік — вибір предмета для налаштувань
    state.setSelectedItem(id)
  }, [])

  return {
    selectedItem,
    checkIsHidden,
    handleSlotClick,
    checkIsSameTag
  }
}
