import React from 'react';
import './Slot.css'; // Підключаємо стилі

export interface SlotProps {
  id?: string;
  tier?: string;
  iconUrl?: string;
  isOrnate?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties; 
}

export const Slot: React.FC<SlotProps> = ({
  tier,
  iconUrl,
  isOrnate = false,
  isSelected = false,
  onClick,
  style
}) => {
  // Визначаємо, який клас застосувати для рамки та тіні
  let stateClass = 'slot-default';
  if (isSelected) {
    stateClass = 'slot-selected';
  } else if (isOrnate) {
    stateClass = 'slot-ornate';
  }

  return (
    <div
      onClick={onClick}
      className={`slot-container ${stateClass}`}
      style={style}
    >
      {/* Іконка предмета (якщо є) */}
      {iconUrl && (
        <img
          src={iconUrl}
          alt="item"
          className="slot-icon"
        />
      )}

      {/* Римські цифри тиру */}
      {tier && (
        <span className="slot-tier">
          {tier}
        </span>
      )}
    </div>
  );
};