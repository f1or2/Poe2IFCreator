import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom'; // ДОДАНО
import './ItemTooltip.css';

export interface ItemTooltipData {
  description?: string;
}

export interface ItemTooltipProps {
  name: string;
  tooltip?: ItemTooltipData;
  mousePos: { x: number; y: number };
}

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
            {tooltip.description}
          </div>
        </div>
      )}
    </div>,
    document.body // <-- Портал малює елемент тут
  );
};