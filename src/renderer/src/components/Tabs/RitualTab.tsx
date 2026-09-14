import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import './TabStyle.css';

const getIcon = (id: string, categoryId: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

  let folder = 'omens';
       if (categoryId === 'Map Fragments') { folder = 'mapFragments'; }
       else if (categoryId === 'Currency') { folder = 'currency'; }
       else if (categoryId === 'Pinnacle Keys') { folder = 'pinnacleKeys'; }


  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};

export const RitualTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTag, handleSlotClick } = useStashSlotSelection();

  // 1. фрагменти Ritual
  const ritualFragment = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Currency' || item.categoryId === 'Map Fragments' || item.categoryId === 'Pinnacle Keys') && item.group === 'Ritual'
    );
  }, []);

  // 2. Omens

    const ritualOmens = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => (item.categoryId === 'Omen') && item.group === 'Ritual'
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
      {/* Секція оменів */}
      <div className="section">
        <h3 className="section-title">Ritual omens</h3>
        <div className="tab-grid">
          {ritualOmens.map(renderSlot)}
        </div>
      </div>

      {/* Секція фрагментів */}
      <div className="section">
        <h3 className="section-title">Ritual Fragments</h3>
        <div className="tab-grid">
          {ritualFragment.map(renderSlot)}
        </div>
      </div>

    </div>
  );
};