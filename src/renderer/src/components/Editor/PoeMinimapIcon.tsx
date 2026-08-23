import React from 'react';
import { MinimapColor, MinimapShape } from '../../Store/useStore';
import { MINIMAP_COLOR_INDEX, MINIMAP_SHAPE_INDEX } from '../../constants/filterConstants';
import './PoeMinimapIcon.css';

interface Props {
  shape: MinimapShape;
  color: MinimapColor;
  size: 0 | 1 | 2;
}

export const PoeMinimapIcon: React.FC<Props> = ({ shape, color, size }) => {
  // Розміри для відображення: Велика: 80px | Середня: 60px | Мала: 40px
  const displayPx = size === 0 ? 80 : size === 1 ? 60 : 40;
  const containerPx = 84; // Обгортка

  // Математика спрайта
  const ICON_SIZE = 64; 
  const STRIDE = 128;

  const colIdx = MINIMAP_COLOR_INDEX[color] ?? 0;
  const rowIdx = MINIMAP_SHAPE_INDEX[shape] ?? 0;

  // Зсув фону
  const posX = colIdx * STRIDE + 3;
  const posY = rowIdx * STRIDE;

  // Вираховуємо коефіцієнт масштабування (наприклад, 80 / 64 = 1.25)
  const scaleRatio = displayPx / ICON_SIZE;

  return (
    <div 
      className="minimap-icon-wrapper"
      style={{ width: `${containerPx}px`, height: `${containerPx}px` }}
    >
      <div
        className="minimap-icon-sprite"
        style={{
          width: `${ICON_SIZE}px`,
          height: `${ICON_SIZE}px`,
          backgroundPosition: `-${posX}px -${posY}px`,
          transform: `scale(${scaleRatio})`
        }}
      />
    </div>
  );
};