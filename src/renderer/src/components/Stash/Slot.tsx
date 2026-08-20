import React from 'react';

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
  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1 / 1',
        minWidth: 0,
        backgroundColor: '#121215', // Зробили фон самого слота на краплю світлішим
        border: isSelected
          ? '1px solid #e5a93c'
          : isOrnate
            ? '1px solid #6b502b' // Орнаментні (золоті) рамки стали яскравішими
            : '1px solid #423c33', // Звичайні рамки стали помітно світлішими (було #242220)
        borderRadius: '3px',
        boxShadow: isSelected
          ? '0 0 8px rgba(229, 169, 60, 0.6), inset 0 0 6px #000'
          : isOrnate
            ? '0 0 4px rgba(107, 80, 43, 0.3), inset 0 0 8px rgba(0, 0, 0, 0.7)'
            : '0 0 4px rgba(0, 0, 0, 0.8), inset 0 0 8px rgba(0, 0, 0, 0.9)', // Додано зовнішню тінь для відриву від фону
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        boxSizing: 'border-box',
        transition: 'all 0.15s ease',
        ...style 
      }}
    >
      {/* Іконка предмета (якщо є) */}
      {iconUrl && (
        <img
          src={iconUrl}
          alt="item"
          style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain', pointerEvents: 'none' }}
        />
      )}

{/* Римські цифри тиру залишаємо в правому нижньому кутку */}
      {tier && (
        <span
          style={{
            position: 'absolute',
            bottom: '2px',
            right: '4px',
            fontSize: 'clamp(12px, 1vw, 16px)', 
            fontWeight: 'bold',
            color: '#8ba4b4',
            textShadow: '1px 1px 2px #000, -1px -1px 2px #000',
            pointerEvents: 'none'
          }}
        >
          {tier}
        </span>
      )}
    </div>
  );
};