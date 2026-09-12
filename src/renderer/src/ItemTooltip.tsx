import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom'; 
import './ItemTooltip.css';

export interface ItemTooltipData {
  description?: string;
}

export interface ItemTooltipProps {
  name: string;
  tooltip?: ItemTooltipData;
  mousePos: { x: number; y: number };
}

// ============================================================================
// Хелпер для красивого форматування описів предметів (виділяє слоти)
// ============================================================================
export const FormattedTooltipDescription: React.FC<{ text: string }> = ({ text }) => {
  // Очищаємо текст від випадкових потрійних розривів рядків та зайвих пробілів
  const cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();

  // Розбиваємо текст за ключовими словами слотів екіпірування
  const slotRegex = /(Helmets?:|Body Armours?:|Boots?:|Gloves?:|Weapons?:|Bows?:|Wands?:|Shields?:|Quivers?:|Amulets?:|Rings?:|Belts?:|Limited to:)/gi;
  const parts = cleanText.split(slotRegex);

  return (
    <div className="tooltip-description-text" style={{ whiteSpace: 'pre-line', lineHeight: '1.45' }}>
      {parts.map((part, index) => {
        if (slotRegex.test(part)) {
          return (
            <span 
              key={index} 
              style={{ 
                color: '#e5a93c', // Золотистий колір для назв частин броні
                fontWeight: 600,
                display: 'inline-block',
                marginTop: index > 0 ? '6px' : '0px'
              }}
            >
              {part}{' '}
            </span>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </div>
  );
};

export const ItemTooltip: React.FC<ItemTooltipProps> = ({ name, tooltip, mousePos }) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [adjustedPos, setAdjustedPos] = useState({ x: mousePos.x + 16, y: mousePos.y + 16 });

  useLayoutEffect(() => {
    if (!tooltipRef.current) return;
    const { offsetWidth, offsetHeight } = tooltipRef.current;
    const padding = 12;

    let targetX = mousePos.x + 16;
    let targetY = mousePos.y + 16;

    if (targetX + offsetWidth > window.innerWidth - padding) {
      targetX = mousePos.x - offsetWidth - 12;
    }
    if (targetY + offsetHeight > window.innerHeight - padding) {
      targetY = window.innerHeight - offsetHeight - padding;
    }
    if (targetY < padding) {
      targetY = padding;
    }

    setAdjustedPos({ x: targetX, y: targetY });
  }, [mousePos]);

  if (typeof document === 'undefined') return null;

  // Використовуємо createPortal, щоб рендерити тултіп у <body>, а не в Grid-сітці
  return createPortal(
    <div
      ref={tooltipRef}
      className="poe-item-tooltip"
      style={{
        left: `${adjustedPos.x}px`,
        top: `${adjustedPos.y}px`
      }}
    >
      <div className="poe-item-tooltip-header">
        <span className="poe-item-tooltip-title">{name}</span>
      </div>

      {tooltip?.description && (
        <div className="poe-item-tooltip-body">
          <div className="poe-item-tooltip-desc">
            <FormattedTooltipDescription text={tooltip.description} />
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};