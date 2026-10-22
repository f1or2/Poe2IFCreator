import React, { useMemo, useState } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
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

  // 2. Стан для збереження поточної активної вкладки (за замовчуванням 'Ring')
  const [activeCategory, setActiveCategory] = useState<string>('Ring');

  // 3. Фільтруємо предмети ТІЛЬКИ для обраної категорії
  const activeItems = useMemo(() => {
    return items.filter((i) => i.categoryId === activeCategory && i.group !== 'Unique' && i.group !== 'Breach');
  }, [items, activeCategory]);

  return (
    <div className="tab-container">
      
      {/* 4. Блок з кнопками (навігація під-вкладок) */}
      <div className="base-tabs-navigation">
        {BASE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`base-tab-button ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 5. Відображаємо секцію відповідно до обраної вкладки */}
      <StashSection 
        items={activeItems} 
        selection={selection} 
      />
      
    </div>
  );
};