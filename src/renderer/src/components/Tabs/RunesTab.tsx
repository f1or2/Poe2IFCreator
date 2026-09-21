import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

export const RunesTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  const runeItems = useMemo(() => items.filter(
    (i) => (i.categoryId === 'Augment') && i.group === 'Rune'
  ), []);

  return (
    <div className="tab-container">
      <StashSection title="Runes" items={runeItems} selection={selection} />
    </div>
  );
};