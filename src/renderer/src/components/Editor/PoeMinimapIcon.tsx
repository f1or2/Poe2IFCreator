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
  const safeColor = color || 'Red';
  const safeShape = shape || 'Star';
  const safeSize = size ?? 0;

  // Бажаний розмір іконки на екрані
  const displayPx = safeSize === 0 ? 80 : safeSize === 1 ? 60 : 40;

  // --- ВИПРАВЛЕНА МАТЕМАТИКА СПРАЙТІВ ---
  const ICON_SIZE = 64;  // Розмір самої іконки
  const STRIDE_X = 192;  // Відстань між колонками (кольорами) по горизонталі (128 відстань між іконками + 64 розмір самої іконки)
  const STRIDE_Y = 64;   // Відстань між рядками (формами) по вертикалі

  const colIdx = MINIMAP_COLOR_INDEX[safeColor] ?? 0;
  const rowIdx = MINIMAP_SHAPE_INDEX[safeShape] ?? 0;

  // Вираховуємо точні координати з різними кроками
  const posX = colIdx * STRIDE_X;
  const posY = rowIdx * STRIDE_Y;

  // Коефіцієнт масштабування (наприклад, 80 / 64 = 1.25)
  const scaleRatio = displayPx / ICON_SIZE;

  return (
    <div 
      className="minimap-icon-wrapper"
      style={{ 
        width: `${displayPx}px`, 
        height: `${displayPx}px`,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        flexShrink: 0
      }}
      title={`Форма: ${safeShape}, Колір: ${safeColor} | PosX: ${posX}, PosY: ${posY}`}
    >
      <div
        className="minimap-icon-sprite"
        style={{
          width: `${ICON_SIZE}px`,
          height: `${ICON_SIZE}px`,
          minWidth: `${ICON_SIZE}px`,
          minHeight: `${ICON_SIZE}px`,
          backgroundPosition: `-${posX}px -${posY}px`,
          transform: `scale(${scaleRatio})`,
          transformOrigin: 'center center',
          flexShrink: 0
        }}
      />
    </div>
  );
};