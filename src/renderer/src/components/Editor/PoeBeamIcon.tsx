import React from 'react';
import { EffectColor } from '../../Store/useStore';

// Скануємо всі картинки променів
const beamIcons = import.meta.glob('../../assets/img/beams/*_Beam.png', {
  eager: true,
  import: 'default'
}) as Record<string, string>;

interface Props {
  color: EffectColor;
}

export const PoeBeamIcon: React.FC<Props> = ({ color }) => {
  // Формуємо шлях до конкретного кольору
  const src = beamIcons[`../../assets/img/beams/${color}_Beam.png`];

  if (!src) {
    return <div style={{ color: '#666', fontSize: '12px' }}>Зображення не знайдено</div>;
  }

  return (
    <img
      src={src}
      alt={`${color} Beam`}
      style={{
        height: '110px', // Висота картинки для прев'ю
        objectFit: 'contain',
        borderRadius: '4px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        border: '1px solid #262626'
      }}
    />
  );
};