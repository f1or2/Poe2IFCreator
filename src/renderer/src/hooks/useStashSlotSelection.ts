import React, { useCallback, useEffect, useMemo, useRef } from 'react'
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
  const isFKeyPressedRef = useRef(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.code !== 'KeyF') return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      isFKeyPressedRef.current = true
    }

    const handleKeyUp = (e: KeyboardEvent): void => {
      if (e.code === 'KeyF') {
        isFKeyPressedRef.current = false
      }
    }

    const handleBlur = (): void => {
      isFKeyPressedRef.current = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
    }
  }, [])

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

    // Якщо затиснуто F — додаємо/прибираємо предмет із мультивиділення
    if (isFKeyPressedRef.current) {
      e.preventDefault()
      state.toggleItemSelection(id)
      return
    }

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

    // Звичайний клік — вибір одного предмета (і скидання мультивиділення)
    state.setSelectedItem(id)
  }, [])

  return {
    selectedItem,
    checkIsHidden,
    handleSlotClick,
    checkIsSameTag
  }
}
