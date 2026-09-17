import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import './TabStyle.css';

const getIcon = (id: string, categoryId: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

  let folder ='augments';
  if (categoryId === 'Map Fragments' || categoryId === 'Map Fragment') {
    folder = 'mapFragments';
  } else if (categoryId === 'Currency') {
    folder = 'currency';
  } else if (categoryId === 'Omen') {
    folder = 'omens';
  }

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};

export const ExpeditionTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTag, handleSlotClick } = useStashSlotSelection();

    // 1. Валюта Expedition
  const expeditionCurrency = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Currency') && item.group === 'Expedition'
    );
  }, []);

  // 2. Augment Expedition
  const expeditionAugment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Augment') && item.group === 'Expedition'
    );
  }, []);

    // 3. Omens expedition
  const expeditionOmens = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) =>
        (item.categoryId === 'Omen' ) && item.group === 'Expedition'
    );
  }, []);

  // 4. Фрагменти expedition
  const expeditionFragment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) =>
        (item.categoryId === 'Map Fragments' || item.categoryId === 'Map Fragment') &&
        item.group === 'Expedition'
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
      {/* Секція currency expedition */}
      {expeditionCurrency.length > 0 && (
        <div className="section">
          <h3 className="section-title">Expedition augments</h3>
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
          <h3 className="section-title">Expedition augments</h3>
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