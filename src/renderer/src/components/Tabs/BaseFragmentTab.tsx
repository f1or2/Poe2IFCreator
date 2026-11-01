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
    const crisis = ITEMS.filter(i => i.categoryId === 'Pinnacle Keys' && i.group === 'The Arbiter of Ash');
    const origin = ITEMS.filter(i => i.categoryId === 'Pinnacle Keys' && i.group === 'The Arbiter of Divinity');

    const originOrder = ['origin core', 'origin cradle', 'origin spark'];

    const sortedOrigin = [...origin].sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      const indexA = originOrder.indexOf(nameA);
      const indexB = originOrder.indexOf(nameB);
      const weightA = indexA === -1 ? 999 : indexA;
      const weightB = indexB === -1 ? 999 : indexB;
      
      return weightA - weightB;
    });

    return {
      crisisFragments: crisis, 
      originFragments: sortedOrigin,
    };
  }, []); 

  return (
    <div className="tab-container">
      <StashSection title="Crisis Fragments" items={crisisFragments} selection={selection} />
      <StashSection title="Origin Fragments" items={originFragments} selection={selection} />
    </div>
  );
};