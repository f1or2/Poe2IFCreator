import React from 'react';
import { useStore } from '../Store/useStore';

export const useStashSlotSelection = () => {

const { 
    selectedItem, 
    setSelectedItem, 
    tiers, 
    styles, 
    updateItemStyle, 
    updateTierStyle 
  } = useStore();

  // Хелпер: чи прихований предмет
    const checkIsHidden = (id: string) => {
      const parent = Object.values(tiers).find((t) => t.items.includes(id));
      if (parent) {
        return Boolean(parent.style?.hidden);
      }
      return Boolean(styles[id]?.hidden);
    };
  
    const handleSlotClick = (id: string, e: React.MouseEvent<HTMLDivElement>) => {
      // Якщо затиснуто Ctrl або Cmd (Mac) — перемикаємо видимість
      if (e.ctrlKey || e.metaKey) {
        const currentHidden = checkIsHidden(id);
        const parentTier = Object.values(tiers).find((t) => t.items.includes(id));
  
        if (parentTier) {
          // Оновлюємо весь тег
          updateTierStyle(parentTier.id, { hidden: !currentHidden });
        } else {
          // Оновлюємо індивідуальний предмет
          updateItemStyle(id, { hidden: !currentHidden });
        }
        return;
      }
  
      // Звичайний клік — вибір предмета для налаштувань
      setSelectedItem(id);
    };
  
    const activeTier = Object.values(tiers).find((t) => t.items.includes(selectedItem || ''));
  
    const checkIsSameTier = (id: string) => {
      if (!activeTier) return false;
      return activeTier.items.includes(id) && id !== selectedItem;
    };

    return {
      selectedItem,
      checkIsHidden,
      handleSlotClick,
      checkIsSameTier
    };
}