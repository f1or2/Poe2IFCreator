import React from 'react';
import { EffectColor } from '../../Store/useStore';
import './PoeBeamIcon.css'; // Підключаємо стилі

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
    return <div className="beam-icon-fallback">Зображення не знайдено</div>;
  }

  return (
    <img
      src={src}
      alt={`${color} Beam`}
      className="beam-icon-img"
    />
  );
};