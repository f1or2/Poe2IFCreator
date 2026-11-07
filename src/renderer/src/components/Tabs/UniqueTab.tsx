import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import { useSearchQuery } from '../Stash/StashContainer'; 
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
  { id: 'Boot', label: 'Boots' },
  { id: 'Body Armour', label: 'Body Armours' },
  { id: 'Shield', label: 'Shields' },
  { id: 'Focus', label: 'Foci' },
  { id: 'Flask', label: 'Flasks' },
  { id: 'Wand', label:'Wands' },
  { id: 'One Hand Mace', label: 'One Hand Maces' },
  { id: 'Two Hand Mace', label: 'Two Hand Maces' },
  { id: 'Bow', label: 'Bows'},
  { id: 'Quiver', label: 'Quivers'},
  { id: 'Stave', label: 'Staves' },
  { id: 'Quarterstave', label: 'Quarterstaves' },
  { id: 'Talisman', label: 'Talismans' },
  { id: 'Spear', label: 'Spears'},
  { id: 'Sceptre', label: 'Sceptres'},
  { id: 'Crossbow', label: 'Crossbows' },
  { id: 'One Hand Sword', label: 'One Hand Swords' },
  { id: 'Two Hand Sword', label: 'Two Hand Swords' },
];

export const UniqueTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  // Отримуємо пошуковий запит
  const searchQuery = useSearchQuery();
  const [activeCategory, setActiveCategory] = useState<string>('Ring');

  // Посилання на контейнер вкладок для перехоплення скролу
  const tabsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tabsScrollRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault(); // Блокуємо вертикальний скрол сітки/сторінки
        el.scrollLeft += e.deltaY; // Прокручуємо вкладки по горизонталі
      }
    };

    // passive: false обов'язковий для роботи e.preventDefault()
    el.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const matchingCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = new Set<string>();

    if (!query) return matches;

    items.forEach((item) => {
      // 2. Перевіряємо лише унікальні предмети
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
        <div 
          className="tabs-scroll-wrapper"
          ref={tabsScrollRef}
        >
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
      </div>

      {/* 5. Відображаємо секцію відповідно до обраної вкладки */}
      <StashSection 
        items={activeItems} 
        selection={selection} 
      />
      
    </div>
  );
};