import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

export const SekhemaTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  const SekhemaRelic = useMemo(() => items.filter((i) => i.categoryId === 'Sekhema' && i.group === 'Relic'), []);
  
  const SekhemaJewel = useMemo(() => items.filter((i) => i.categoryId === 'Sekhema' && i.group === 'Jewel'), []);
  
  const SekhemaMap = useMemo(() => items.filter((i) => i.categoryId === 'Sekhema' && i.group === 'Map'), []);

  return (
    <div className="tab-container">
      <StashSection title="Sekhema Relics" items={SekhemaRelic} selection={selection} />
      <StashSection title="Sekhema Jewels" items={SekhemaJewel} selection={selection} />
      <StashSection title="Sekhema Maps" items={SekhemaMap} selection={selection} />
    </div>
  );
};