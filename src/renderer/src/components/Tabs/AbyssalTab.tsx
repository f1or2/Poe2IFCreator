import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import './AbyssalTab.css';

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

const getIcon = (id: string, categoryId: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

  let folder = 'currency';
       if (categoryId === 'Omen') { folder = 'omens'; }
  else if (categoryId === 'Augment'){ folder = 'augments'; }


  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};

export const AbyssalTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTag, handleSlotClick } = useStashSlotSelection();

  // 1. Валюта Abyss
  const abyssCurrency = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Currency' && item.group === 'Abyssal'
    );
  }, []);

    // 2. Омени Abyss
  const abyssOmens = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Omen' && item.group === 'Abyssal'
    );
  }, []);

      // 3. Augment Abyss
  const abyssAugment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Augment' && item.group === 'Abyssal'
    );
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
    <div className="abyss-tab-container">
      {/* Секція валюти */}
      <div className="abyss-section">
        <h3 className="abyss-section-title">Abyss Currency</h3>
        <div className="abyss-tab-grid">
          {abyssCurrency.map(renderSlot)}
        </div>
      </div>

      {/* Секція Оменів */}
      <div className="abyss-section">
        <h3 className="abyss-section-title">Abyss Omens</h3>
        <div className="abyss-tab-grid">
          {abyssOmens.map(renderSlot)}
        </div>
      </div>

      {/* Секція Augments */}
      <div className="abyss-section">
        <h3 className="abyss-section-title">Abyss Omens</h3>
        <div className="abyss-tab-grid">
          {abyssAugment.map(renderSlot)}
        </div>
      </div>

    </div>
  );
};