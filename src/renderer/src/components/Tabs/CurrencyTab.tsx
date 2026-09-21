import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

export const CurrencyTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  const basicCurrencyItems = useMemo(() => {
    const currency = items.filter((i) => i.categoryId === 'Currency');
    const basic = currency.filter((i) => i.group === 'Basic');
    const shards = currency.filter((i) => i.group === 'Shards');
    return [...basic, ...shards];
  }, []);

  return (
    <div className="tab-container">
      <StashSection items={basicCurrencyItems} selection={selection} showTierBadges={true} />
    </div>
  );
};