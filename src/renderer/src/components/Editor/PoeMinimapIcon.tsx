import React from 'react';
import { MinimapColor, MinimapShape } from '../../Store/useStore';

// Автоматичне сканування всіх png-файлів у папці minimap-icon
const icons = import.meta.glob('../../assets/img/minimap-icon/*.png', {
  eager: true,
  import: 'default'
}) as Record<string, string>;

interface Props {
  shape: MinimapShape;
  color: MinimapColor;
  size: 0 | 1 | 2;
}

export const PoeMinimapIcon: React.FC<Props> = ({ shape, color, size }) => {
  const exactKey = `../../assets/img/minimap-icon/${shape}_${color}_${size}.png`;
  const baseKey = `../../assets/img/minimap-icon/${shape}_${color}.png`;

  // Спочатку шукаємо точний файл з цифрою, якщо немає — беремо базовий
  const exactSrc = icons[exactKey];
  const baseSrc = icons[baseKey];
  const src = exactSrc || baseSrc;

  // Збільшені розміри для кращої видимості в редакторі
  // Велика: 80px | Середня: 60px | Мала: 40px
  const displayPx = exactSrc 
    ? 80 
    : (size === 0 ? 80 : size === 1 ? 60 : 40);

  // Фіксований розмір обгортки, щоб дизайн не стрибав
  const containerPx = 84; 

  if (!src) {
    return (
      <div
        style={{
          width: `${containerPx}px`,
          height: `${containerPx}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <div
          style={{
            width: `${displayPx}px`,
            height: `${displayPx}px`,
            border: '1px dashed #666',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            color: '#888'
          }}
          title={`Файл не знайдено`}
        >
          ?
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: `${containerPx}px`,
        height: `${containerPx}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      <div
        style={{
          width: `${displayPx}px`,
          height: `${displayPx}px`,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.9))'
        }}
      >
        <img
          src={src}
          alt={`${shape} ${color}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            imageRendering: 'pixelated'
          }}
        />
      </div>
    </div>
  );
};