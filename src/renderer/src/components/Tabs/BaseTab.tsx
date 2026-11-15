import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import { useSearchQuery } from '../Stash/StashContainer'; 
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

const BASE_CATEGORIES = [
  { id: 'Ring', label: 'Rings' },
  { id: 'Amulet', label: 'Amulets' },
  { id: 'Belt', label: 'Belts' },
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
  { id: 'One Hand Axe', label: 'One Hand Axes' },
  { id: 'Two Hand Axe', label: 'Two Hand Axes' },
  { id: 'Claw', label: 'Claws' },
  { id: 'Dagger', label: 'Daggers' },
  { id: 'Flail', label: 'Flails' },
  { id: 'Trap', label: 'Traps' },
  { id: 'Buckler', label: 'Bucklers' },
  { id: 'Charm', label: 'Charms' },
  { id: 'Tablet', label: 'Tablets' },

];

export const BaseTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];
  const searchQuery = useSearchQuery(); 

  // 1. Обчислюємо видимі категорії (тільки ті, де є хоча б один базовий предмет)
  const visibleCategories = useMemo(() => {
    return BASE_CATEGORIES.filter((cat) => 
      items.some((item) => item.categoryId === cat.id && item.group !== 'Unique' && item.group !== 'Breach')
    );
  }, [items]);

  // 2. Встановлюємо першу доступну категорію як активну за замовчуванням
  const [activeCategory, setActiveCategory] = useState<string>(
    visibleCategories.length > 0 ? visibleCategories[0].id : ''
  );

  const tabsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tabsScrollRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault(); 
        el.scrollLeft += e.deltaY; 
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const matchingCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = new Set<string>();

    if (!query) return matches;

    items.forEach((item) => {
      if (item.group !== 'Unique' && item.group !== 'Breach') {
        const itemName = (item.name || item.id || '').toLowerCase();
        if (itemName.includes(query) && item.categoryId) {
          matches.add(item.categoryId);
        }
      }
    });

    return matches;
  }, [searchQuery, items]);

  const activeItems = useMemo(() => {
    const filtered = items.filter((i) => i.categoryId === activeCategory && i.group !== 'Unique' && i.group !== 'Breach');
    
    return filtered.sort((a, b) => {
      const areaA = (a.width || 1) * (a.height || 1);
      const areaB = (b.width || 1) * (b.height || 1);
      
      if (areaA !== areaB) return areaB - areaA; 
      return (b.width || 1) - (a.width || 1);
    });
  }, [items, activeCategory]);

  return (
    <div className="tab-container">
      <div className="base-tabs-navigation">
        <div className="tabs-scroll-wrapper" ref={tabsScrollRef}>
          {/* Мапимо тільки ВИДИМІ категорії */}
          {visibleCategories.map((cat) => {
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
      </div>

      <StashSection items={activeItems} selection={selection} />
    </div>
  );
};