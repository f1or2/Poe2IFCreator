import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

export const EssenceTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  const Essence = useMemo(() => items.filter((i) => i.categoryId === 'Currency' && i.group === 'Essence'), []);
  

  return (
    <div className="tab-container">
      <StashSection title="Essence" items={Essence} selection={selection} />
    </div>
  );
};