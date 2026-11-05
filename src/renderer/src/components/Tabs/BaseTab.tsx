import React, { useMemo, useState } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import { useSearchQuery } from '../Stash/StashContainer'; 
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

// 1. Список доступних категорій
const BASE_CATEGORIES = [
  { id: 'Ring', label: 'Rings' },
  { id: 'Amulet', label: 'Amulets' },
  { id: 'Belt', label: 'Belts' },
  { id: 'Helmet', label: 'Helmets' },
];

export const BaseTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];
  
  // ДОДАНО: Отримуємо пошуковий запит
  const searchQuery = useSearchQuery(); 

  // 2. Стан для збереження поточної активної вкладки (за замовчуванням 'Ring')
  const [activeCategory, setActiveCategory] = useState<string>('Ring');

  // ДОДАНО: Знаходимо категорії, в яких є збіги з пошуком
  const matchingCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = new Set<string>();

    if (!query) return matches;

    items.forEach((item) => {
      // Перевіряємо лише предмети базового типу
      if (item.group !== 'Unique' && item.group !== 'Breach') {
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
    return items.filter((i) => i.categoryId === activeCategory && i.group !== 'Unique' && i.group !== 'Breach');
  }, [items, activeCategory]);

  return (
    <div className="tab-container">
      
      {/* 4. Блок з кнопками (навігація під-вкладок) */}
      <div className="base-tabs-navigation">
        {BASE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          const hasMatch = matchingCategories.has(cat.id);
          const showHighlight = hasMatch && !isActive;

          return (
            <button
              key={cat.id}
              className={`base-tab-button ${isActive ? 'active' : ''} ${showHighlight ? 'has-match' : ''}`}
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