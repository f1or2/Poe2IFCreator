import React, { useCallback, useMemo } from 'react'
import { useStore } from '../Store/useStore'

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
    (id: string) => {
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

  // Хелпер: чи належить до того ж тегу
  const checkIsSameTag = useCallback(
    (id: string) => {
      if (!activeTag) return false
      return activeTag.items.includes(id) && id !== selectedItem
    },
    [activeTag, selectedItem]
  )

  const handleSlotClick = useCallback((id: string, e: React.MouseEvent<HTMLDivElement>) => {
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
        // Оновлюємо весь тег
        state.updateTagStyle(parentTier.id, { hidden: !currentHidden })
      } else {
        // Оновлюємо індивідуальний предмет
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
