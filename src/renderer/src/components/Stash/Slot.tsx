import React from 'react';

interface SlotProps {
  id: string;
  tier?: string;
  iconUrl?: string;
  isSelected?: boolean;
  isSameTier?: boolean;
  isHidden?: boolean;
  isOrnate?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export const Slot: React.FC<SlotProps> = ({
  id,
  tier,
  iconUrl,
  isSelected,
  isSameTier,
  isHidden,
  isOrnate,
  onClick
}) => {
  const classes = [
    'currency-slot',
    isSelected ? 'selected' : '',
    isSameTier ? 'same-tier' : '',
    isHidden ? 'is-hidden-item' : '',
    isOrnate ? 'ornate' : ''
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={classes} 
      onClick={onClick} 
      title={`${id}`}
    >
      {iconUrl && <img src={iconUrl} alt={id} className="currency-slot-icon" />}
      {tier && <span className="currency-slot-tier">{tier}</span>}
      {isHidden && <span className="currency-hidden-indicator" title="Приховано">🙈</span>}
    </div>
  );
};