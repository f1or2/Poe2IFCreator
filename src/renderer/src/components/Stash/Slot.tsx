import React from 'react';
import './Slot.css';

export type SlotSize = 'normal' | 'large' | 'wide';

interface SlotProps {
  id: string;
  size?: SlotSize;
  tier?: string;
  iconUrl?: string;
  isSelected?: boolean;
  isSameTier?: boolean;
  isHidden?: boolean;
  onClick?: (id: string, e: React.MouseEvent<HTMLDivElement>) => void;
}

// Обгортаємо компонент у React.memo, щоб він не перемальовувався без потреби
export const Slot = React.memo<SlotProps>(({
  id,
  size = 'normal',
  tier,
  iconUrl,
  isSelected,
  isSameTier,
  isHidden,
  onClick
}) => {
  const classes = [
    'item-slot',
    `item-slot-${size}`,
    isSelected ? 'selected' : '',
    isSameTier ? 'same-tier' : '',
    isHidden ? 'is-hidden-item' : '',
  ].filter(Boolean).join(' ');

  // Внутрішній обробник, який прокидає id нагору
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (onClick) {
      onClick(id, e);
    }
  };

  return (
    <div 
      className={classes} 
      onClick={handleClick} 
      title={`${id}`}
    >
      {iconUrl && <img src={iconUrl} alt={id} className="item-slot-icon" />}
      {tier && <span className="item-slot-tier">{tier}</span>}
      {isHidden && <span className="item-hidden-indicator" title="Приховано">🙈</span>}
    </div>
  );
});