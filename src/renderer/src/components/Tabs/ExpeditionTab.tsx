import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import './TabStyle.css';

const getIcon = (id: string, categoryId: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

  let folder = 'augments';
  if (categoryId === 'Map Fragments' || categoryId === 'Map Fragment') {
    folder = 'mapFragments';
  } else if (categoryId === 'Currency') {
    folder = 'currency';
  } else if (categoryId === 'Omen') {
    folder = 'omens';
  } else if (categoryId === 'Expedition Logbook') {
    folder = 'expedition_logbook';
  }

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};

export const ExpeditionTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTag, handleSlotClick } = useStashSlotSelection();

  // 1. Валюта Expedition (виключаємо Triskelion)
  const expeditionCurrency = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter((item) => {
      const isTriskelion = item.name.toLowerCase().includes('triskelion');
      return item.categoryId === 'Currency' && item.group === 'Expedition' && !isTriskelion;
    });
  }, []);

  // 2. Augment Expedition
  const expeditionAugment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Augment' && item.group === 'Expedition'
    );
  }, []);

  // 3. Omens expedition
  const expeditionOmens = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Omen' && item.group === 'Expedition'
    );
  }, []);

  // 4. Фрагменти expedition (додаємо Triskelion сюди та сортуємо)
  const expeditionFragment = React.useMemo(() => {
    const fragments = (itemsData as ItemRecord[]).filter((item) => {
      const isTriskelion = item.name.toLowerCase().includes('triskelion');
      const isFragmentCategory = 
        item.categoryId === 'Map Fragments' || 
        item.categoryId === 'Map Fragment' || 
        item.categoryId === 'Expedition Logbook';

      return item.group === 'Expedition' && (isFragmentCategory || isTriskelion);
    });

    // Примусово задаємо красивий порядок для сітки (CSS Grid)
    return fragments.sort((a, b) => {
      const customOrder: Record<string, number> = {
        'expedition logbook': 3,         
        'shattered triskelion': 1,       
        'the triskelion reforged': 2     
      };

      const weightA = customOrder[a.name.toLowerCase()] || 99;
      const weightB = customOrder[b.name.toLowerCase()] || 99;

      return weightA - weightB;
    });
  }, []);

  // Хелпер для рендеру слота
  const renderSlot = (item: ItemRecord) => (
    <Slot
      key={item.id}
      id={item.id}
      width={item.width ?? 1}
      height={item.height ?? 1}
      iconUrl={getIcon(item.id, item.categoryId)}
      tooltip={item.tooltip}
      isSelected={selectedItem === item.id}
      isSameTier={checkIsSameTag(item.id)}
      isHidden={checkIsHidden(item.id)}
      onClick={handleSlotClick}
    />
  );

  return (
    <div className="tab-container">
      {/* Секція currency expedition */}
      {expeditionCurrency.length > 0 && (
        <div className="section">
          <h3 className="section-title">Expedition currency</h3>
          <div className="tab-grid">
            {expeditionCurrency.map(renderSlot)}
          </div>
        </div>
      )}

      {/* Секція augments expedition */}
      {expeditionAugment.length > 0 && (
        <div className="section">
          <h3 className="section-title">Expedition augments</h3>
          <div className="tab-grid">
            {expeditionAugment.map(renderSlot)}
          </div>
        </div>
      )}

      {/* Секція omens expedition */}
      {expeditionOmens.length > 0 && (
        <div className="section">
          <h3 className="section-title">Expedition omens</h3>
          <div className="tab-grid">
            {expeditionOmens.map(renderSlot)}
          </div>
        </div>
      )}

      {/* Секція фрагментів Expedition */}
      {expeditionFragment.length > 0 && (
        <div className="section">
          <h3 className="section-title">Expedition Fragments</h3>
          <div className="tab-grid">
            {expeditionFragment.map(renderSlot)}
          </div>
        </div>
      )}
    </div>
  );
};