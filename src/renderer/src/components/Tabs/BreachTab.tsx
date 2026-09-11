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

const getIcon = (id: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  return new URL(`../../assets/img/currency/${fileName}.webp`, import.meta.url).href;
};

export const BreachTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTier, handleSlotClick } = useStashSlotSelection();

  // Беремо виключно предмети групи Breach з категорії Currency
  const basicCurrencyItems = React.useMemo(() => {
    return (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Currency' && item.group === 'Breach'
    );
  }, []);

  return (
    <div className="breach-tab-container">
      <div className="breach-tab-grid">
        {basicCurrencyItems.map((item) => (
          <Slot
            key={item.id}
            id={item.id}
            width={item.width}
            height={item.height}
            iconUrl={getIcon(item.id)}
            tooltip={item.tooltip}
            isSelected={selectedItem === item.id}
            isSameTier={checkIsSameTier(item.id)}
            isHidden={checkIsHidden(item.id)}
            onClick={handleSlotClick}
          />
        ))}
      </div>
    </div>
  );
};