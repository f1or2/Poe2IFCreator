import React from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();

  // Формуємо шлях до конкретного кольору
  const src = beamIcons[`../../assets/img/beams/${color}_Beam.png`];

  if (!src) {
    return <div className="beam-icon-fallback">{t('beamIcon.notFound')}</div>;
  }

  return (
    <img
      src={src}
      alt={t('beamIcon.alt', { color })}
      className="beam-icon-img"
    />
  );
};