import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import './TabStyle.css';

const getIcon = (id: string, categoryId: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

  let folder = 'omens';
  if (categoryId === 'Map Fragments' || categoryId === 'Map Fragment') {
    folder = 'mapFragments';
  } else if (categoryId === 'Currency') {
    folder = 'currency';
  } else if (categoryId === 'Augment') {
    folder = 'augments';
  }

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};

export const DeliriumTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTag, handleSlotClick } = useStashSlotSelection();

  // 1. Валюта Delirium (Distillations, Simulacrum Splinters тощо)
  const deliriumCurrency = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Currency' || item.categoryId === 'Augment') && item.group === 'Delirium'
    );
  }, []);

  // 2. Фрагменти Delirium (Simulacrum тощо)
  const deliriumFragment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) =>
        (item.categoryId === 'Map Fragments' || item.categoryId === 'Map Fragment') &&
        item.group === 'Delirium'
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
    <div className="tab-container">
      {/* Секція валюти Delirium */}
      {deliriumCurrency.length > 0 && (
        <div className="section">
          <h3 className="section-title">Delirium Currency</h3>
          <div className="tab-grid">
            {deliriumCurrency.map(renderSlot)}
          </div>
        </div>
      )}

      {/* Секція фрагментів Delirium */}
      {deliriumFragment.length > 0 && (
        <div className="section">
          <h3 className="section-title">Delirium Fragments</h3>
          <div className="tab-grid">
            {deliriumFragment.map(renderSlot)}
          </div>
        </div>
      )}
    </div>
  );
};