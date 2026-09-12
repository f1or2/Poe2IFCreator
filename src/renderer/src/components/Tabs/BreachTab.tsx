import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import './BreachTab.css';

interface ItemRecord {
  id: string;
  name: string;
  categoryId: string;
  group: string;
  iconUrl: string;
  width?: number;
  height?: number;
  tooltip?: {
    description?: string;
  };
}

// Динамічно визначаємо папку залежно від categoryId
const getIcon = (id: string, categoryId: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

  let folder = 'currency';
  if (categoryId === 'Ring' || categoryId === 'Rings') {
    folder = 'rings';
  } else if (categoryId === 'Map Fragment' || categoryId === 'Map Fragments') {
    folder = 'mapFragments';
  }
    else if (categoryId === 'Breachstone'){
      folder = "breachstone"
  }
    else if (categoryId === 'Wombgifts') {
      folder = 'wombgifts'
    }

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};

export const BreachTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTag, handleSlotClick } = useStashSlotSelection();

// 1. Валюта Breach (Breach Splinter, потім Breachstone, далі каталізатори тощо)
  const breachCurrency = React.useMemo(() => {
    const rawCurrency = (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Currency' && item.group === 'Breach'
    );

    const breachstone = (itemsData as ItemRecord[]).find(
      (item) => item.id === 'Breachstone'
    );

    const splinterIndex = rawCurrency.findIndex(
      (item) => item.id.toLowerCase().includes('splinter')
    );

    if (breachstone && splinterIndex !== -1) {
      const result = [...rawCurrency];
      // Вставляємо Breachstone на позицію одразу за Breach Splinter
      result.splice(splinterIndex + 1, 0, breachstone);
      return result;
    }

    // Якщо раптом Splinter не знайдено, просто додаємо на початок або в кінець
    return breachstone ? [breachstone, ...rawCurrency] : rawCurrency;
  }, []);

  // 2. Кільця Breach (Grasping Ring, Breach Ring тощо)
  const breachRings = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Ring' || item.categoryId === 'Rings') && item.group === 'Breach'
    );
  }, []);

  // 3. Фрагменти Breach
  const breachFragment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Map Fragment' || item.categoryId === 'Map Fragments') && item.group === 'Breach'
    );
  }, []);

    // 4. wombgifts
  const wombgifts  = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Wombgifts') && item.group === 'Breach'
    );
  }, []);

  // Хелпер для рендеру слота
  const renderSlot = (item: ItemRecord) => (
    <Slot
      key={item.id}
      id={item.id}
      width={item.width}
      height={item.height}
      iconUrl={getIcon(item.id, item.categoryId)}
      tooltip={item.tooltip}
      isSelected={selectedItem === item.id}
      isSameTier={checkIsSameTag(item.id)}
      isHidden={checkIsHidden(item.id)}
      onClick={handleSlotClick}
    />
  );

  return (
    <div className="breach-tab-container">
      {/* Секція валюти */}
      <div className="breach-section">
        <h3 className="breach-section-title">Breach Currency</h3>
        <div className="breach-tab-grid">
          {breachCurrency.map(renderSlot)}
        </div>
      </div>

      {/* Секція кілець */}
      {breachRings.length > 0 && (
        <div className="breach-section">
          <h3 className="breach-section-title">Breach Rings</h3>
          <div className="breach-tab-grid">
            {breachRings.map(renderSlot)}
          </div>
        </div>
      )}

      {/* Секція wombgifts */}
      {wombgifts.length > 0 && (
        <div className="breach-section">
          <h3 className="breach-section-title">Wombgifts</h3>
          <div className="breach-tab-grid">
            {wombgifts.map(renderSlot)}
          </div>
        </div>
      )}

      {/* Секція фрагментів */}
      {breachFragment.length > 0 && (
        <div className="breach-section">
          <h3 className="breach-section-title">Breach Fragment</h3>
          <div className="breach-tab-grid">
            {breachFragment.map(renderSlot)}
          </div>
        </div>
      )}
    </div>
  );
};