import React, { useMemo, useState } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import { useSearchQuery } from '../Stash/StashContainer'; // ДОДАНО: Імпорт хука пошуку
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

// 1. Список доступних категорій
const UNIQUE_CATEGORIES = [
  { id: 'Ring', label: 'Rings' },
  { id: 'Amulet', label: 'Amulets' },
  { id: 'Belt', label : 'Belts' },
  { id: 'Helmet', label: 'Helmets' },
  { id: 'Glove', label: 'Gloves' },
  { id: 'Boot', label: 'Boots' }
];

export const UniqueTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  // Отримуємо пошуковий запит
  const searchQuery = useSearchQuery();
  const [activeCategory, setActiveCategory] = useState<string>('Ring');

  const matchingCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = new Set<string>();

    if (!query) return matches;

    items.forEach((item) => {
      //2. Перевіряємо лише унікальні предмети
      if (item.group === 'Unique') {
        const itemName = (item.name || item.id || '').toLowerCase();
        if (itemName.includes(query) && item.categoryId) {
          matches.add(item.categoryId);
        }
      }
    });

    return matches;
  }, [searchQuery, items]);

  // 3. Фільтруємо предмети ТІЛЬКИ для обраної категорії
  const activeItems = useMemo(() => {
    return items.filter((i) => i.categoryId === activeCategory && i.group === 'Unique');
  }, [items, activeCategory]);

  return (
    <div className="tab-container">
      
      {/* 4. Блок з кнопками (навігація під-вкладок) */}
      <div className="unique-tabs-navigation">
        {UNIQUE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          const hasMatch = matchingCategories.has(cat.id);
          const showHighlight = hasMatch && !isActive;
          return (
            <button
              key={cat.id}
              className={`unique-tab-button ${isActive ? 'active' : ''} ${showHighlight ? 'has-match' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
              {showHighlight && <span className="tab-match-dot" />}
            </button>
          );
        })}
      </div>

      {/* 5. Відображаємо секцію відповідно до обраної вкладки */}
      <StashSection 
        items={activeItems} 
        selection={selection} 
      />
      
    </div>
  );
};