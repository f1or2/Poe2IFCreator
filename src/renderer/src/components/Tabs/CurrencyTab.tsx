import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import './CurrencyTab.css';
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

const getTierBadge = (name: string): string | undefined => {
  const lower = name.toLowerCase();
  if (lower.startsWith('perfect')) return 'III';
  if (lower.startsWith('greater')) return 'II';
  return undefined;
};

const getIcon = (id: string) => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  return new URL(`../../assets/img/currency/${fileName}.webp`, import.meta.url).href;
};

export const CurrencyTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTier, handleSlotClick } = useStashSlotSelection();

const basicCurrencyItems = React.useMemo(() => {
    // 1. Беремо всі предмети категорії Currency
    const currency = (itemsData as ItemRecord[]).filter(
      (item) => item.categoryId === 'Currency'
    );
    // 2. Відбираємо окремо базову валюту і окремо шарди
    const basic = currency.filter((item) => item.group === 'Basic');
    const shards = currency.filter((item) => item.group === 'Shards');
    // 3. З'єднуємо їх: спочатку вся базова валюта, а в кінці — шарди
    return [...basic, ...shards];
  }, []);

  return (
    <div className="currency-tab-container">
      <div className="currency-tab-grid">
        {basicCurrencyItems.map((item) => (
          <Slot
            key={item.id}
            id={item.id}
            width={item.width}
            height={item.height}
            tier={getTierBadge(item.name)}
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