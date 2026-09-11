import React from 'react';
import { useTranslation } from 'react-i18next';
import { MinimapColor, MinimapShape } from '../../Store/useStore';
import { MINIMAP_COLOR_INDEX, MINIMAP_SHAPE_INDEX } from '../../constants/filterConstants';
import './PoeMinimapIcon.css';

interface Props {
  shape: MinimapShape;
  color: MinimapColor;
  size: 0 | 1 | 2;
}

export const PoeMinimapIcon: React.FC<Props> = ({ shape, color, size }) => {
  const { t } = useTranslation();
  const safeColor = color || 'Red';
  const safeShape = shape || 'Star';
  const safeSize = size ?? 0;

  // Бажаний розмір іконки на екрані
  const displayPx = safeSize === 0 ? 80 : safeSize === 1 ? 60 : 40;

  // --- ВИПРАВЛЕНА МАТЕМАТИКА СПРАЙТІВ ---
  const ICON_SIZE = 64;  // Розмір самої іконки (зафіксовано в CSS)
  const STRIDE_X = 192;  // Відстань між колонками (кольорами)
  const STRIDE_Y = 64;   // Відстань між рядками (формами)

  const colIdx = MINIMAP_COLOR_INDEX[safeColor] ?? 0;
  const rowIdx = MINIMAP_SHAPE_INDEX[safeShape] ?? 0;

  // Вираховуємо точні координати
  const posX = colIdx * STRIDE_X;
  const posY = rowIdx * STRIDE_Y;

  // Коефіцієнт масштабування (наприклад, 80 / 64 = 1.25)
  const scaleRatio = displayPx / ICON_SIZE;

  return (
    <div 
      className="minimap-icon-wrapper"
      style={{ 
        width: `${displayPx}px`, 
        height: `${displayPx}px`
      }}
      title={t('minimapIcon.tooltip', { shape: safeShape, color: safeColor, posX, posY })}
    >
      <div
        className="minimap-icon-sprite"
        style={{
          backgroundPosition: `-${posX}px -${posY}px`,
          transform: `scale(${scaleRatio})`
        }}
      />
    </div>
  );
};