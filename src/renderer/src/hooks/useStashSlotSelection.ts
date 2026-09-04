import React, { useCallback, useMemo } from 'react';
import { useStore } from '../Store/useStore';

export const useStashSlotSelection = () => {
  const { selectedItem, tiers, styles } = useStore();

  // Хелпер: чи прихований предмет
  const checkIsHidden = useCallback((id: string) => {
    const parent = Object.values(tiers).find((t) => t.items.includes(id));
    if (parent) {
      return Boolean(parent.style?.hidden);
    }
    return Boolean(styles[id]?.hidden);
  }, [tiers, styles]);

  // Кешуємо активний тег, щоб не робити важкий .find() на кожен слот при рендері
  const activeTier = useMemo(() => {
    return Object.values(tiers).find((t) => t.items.includes(selectedItem || ''));
  }, [tiers, selectedItem]);

  // Хелпер: чи належить до того ж тегу
  const checkIsSameTier = useCallback((id: string) => {
    if (!activeTier) return false;
    return activeTier.items.includes(id) && id !== selectedItem;
  }, [activeTier, selectedItem]);

  const handleSlotClick = useCallback((id: string, e: React.MouseEvent<HTMLDivElement>) => {
    const state = useStore.getState();
    const currentTiers = state.tiers;
    const currentStyles = state.styles;

    // Якщо затиснуто Ctrl або Cmd (Mac) — перемикаємо видимість
    if (e.ctrlKey || e.metaKey) {
      const parentTier = Object.values(currentTiers).find((t) => t.items.includes(id));
      const currentHidden = parentTier 
        ? Boolean(parentTier.style?.hidden) 
        : Boolean(currentStyles[id]?.hidden);

      if (parentTier) {
        // Оновлюємо весь тег
        state.updateTierStyle(parentTier.id, { hidden: !currentHidden });
      } else {
        // Оновлюємо індивідуальний предмет
        state.updateItemStyle(id, { hidden: !currentHidden });
      }
      return;
    }

    // Звичайний клік — вибір предмета для налаштувань
    state.setSelectedItem(id);
  }, []);

  return {
    selectedItem,
    checkIsHidden,
    handleSlotClick,
    checkIsSameTier
  };
};