import React from 'react';
import { Slot } from '../Stash/Slot';
import { ItemRecord } from '../../types/Item';
import { getItemIconUrl, getTierBadge } from './itemHelper';

interface StashSectionProps {
  title?: string;
  items: ItemRecord[];
  selection: any;
  showTierBadges?: boolean; 
}

export const StashSection: React.FC<StashSectionProps> = ({ 
  title, 
  items, 
  selection, 
  showTierBadges = false 
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div className={title ? "section" : ""}>
      {title && <h3 className="section-title">{title}</h3>}
      <div className="tab-grid">
        {items.map((item) => (
          <Slot
            key={item.id}
            id={item.id}
            width={item.width ?? 1}
            height={item.height ?? 1}
            tier={showTierBadges ? getTierBadge(item.name) : undefined}
            iconUrl={getItemIconUrl(item.id, item.categoryId)}
            tooltip={item.tooltip}
            isSelected={selection.selectedItem === item.id}
            isSameTier={selection.checkIsSameTag(item.id)}
            isHidden={selection.checkIsHidden(item.id)}
            onClick={selection.handleSlotClick}
          />
        ))}
      </div>
    </div>
  );
};