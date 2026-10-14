import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

const ITEMS = itemsData as ItemRecord[];

export const BaseFragmentTab: React.FC = () => {
  const selection = useStashSlotSelection();

  const { crisisFragments, originFragments } = useMemo(() => {
    const base = ITEMS.filter(
      (i) => i.categoryId === 'Pinnacle Keys' && i.group === 'Pinnacle Keys'
    );

    const crisis: ItemRecord[] = [];
    const origin: ItemRecord[] = [];

    for (const item of base) {
      const itemName = (item.name || item.id || '').toLowerCase();

      if (itemName.includes('crisis')) {
        crisis.push(item);
      } else if (itemName.includes('origin')) {
        origin.push(item);
      }
    }

    return { crisisFragments: crisis, originFragments: origin };
  }, []); 

  return (
    <div className="tab-container">
      <StashSection title="Crisis Fragments" items={crisisFragments} selection={selection} />
      <StashSection title="Origin Fragments" items={originFragments} selection={selection} />
    </div>
  );
};