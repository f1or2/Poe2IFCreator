import React, { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom'; 
import './ItemTooltip.css';
import { KEYWORD_REGEX, getLabelColor, getConfigForCategory, TooltipFormatConfig } from './TooltipConfigs';

export interface ItemTooltipData {
  description?: string;
}

export interface ItemTooltipProps {
  name: string;
  group?: string;
  categoryId?: string; // ДОДАНО: Щоб знати, які правила форматування застосувати
  isUnique?: boolean;
  tooltip?: ItemTooltipData;
  mousePos: { x: number; y: number };
}

// ============================================================================
// КОМПОНЕНТ ФОРМАТУВАННЯ
// ============================================================================
interface FormattedTooltipProps {
  text: string;
  isUnique: boolean;
  config: TooltipFormatConfig;
}

export const FormattedTooltipDescription: React.FC<FormattedTooltipProps> = ({ text, isUnique, config }) => {
  let cleanedText = text
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // 1. Базові переноси (однакові для всіх)
  cleanedText = cleanedText.replace(/\s+(Armour:|Evasion Rating:|Energy Shield:|Block Chance:|Spirit:|Requires:|Physical Damage:|Fire Damage:|Cold Damage:|Lightning Damage:|Chaos Damage:|Critical Hit Chance:|Attacks per Second:|Reload Time:)/gi, '\n$1');
  cleanedText = cleanedText.replace(/(Requires:\s*[A-Za-z0-9,\s]+?)\s+(?=[A-Z\+\-])/gi, '$1\n');
  cleanedText = cleanedText.replace(/\s*🔹\s*/g, '\n🔹 ');
  cleanedText = cleanedText.replace(/(Has Charm Slots)\s+/gi, '$1\n');

  // 2. Розбиття за ключовими словами (береться з конфігу!)
  if (config.splitKeywordsRegex) {
    cleanedText = cleanedText.replace(config.splitKeywordsRegex, '\n');
  }

  // 3. Специфічні патерни для Уніків (береться з конфігу!)
  if (isUnique) {
    config.splitPatterns.forEach(pattern => {
      cleanedText = cleanedText.replace(pattern, '\n');
    });
  }

  // Збираємо результат
  const parts = cleanedText.split(KEYWORD_REGEX);
  const intro = parts[0]?.trim();
  const mods: { label: string; value: string }[] = [];
  
  for (let i = 1; i < parts.length; i += 2) {
    mods.push({
      label: parts[i].trim(),
      value: parts[i + 1]?.trim() || ''
    });
  }

  return (
    <div className="tooltip-description-text">
      {intro && (
        <div className="poe-tooltip-intro" style={{ whiteSpace: 'pre-line' }}>
          {intro}
        </div>
      )}
      {mods.length > 0 && (
        <div className="poe-tooltip-mods">
          {mods.map((mod, index) => (
            <div key={index} className="poe-mod-row">
              <span style={{ color: getLabelColor(mod.label), fontWeight: 600, marginRight: '4px' }}>
                {mod.label}
              </span>
              <span className="poe-mod-value" style={{ whiteSpace: 'pre-line' }}>
                {mod.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// ГОЛОВНИЙ КОМПОНЕНТ
// ============================================================================
export const ItemTooltip: React.FC<ItemTooltipProps> = ({ name, group, categoryId, isUnique, tooltip, mousePos }) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [adjustedPos, setAdjustedPos] = useState({ x: mousePos.x + 16, y: mousePos.y + 16 });
  const isItemUnique = isUnique ?? (group ? group.toLowerCase().includes('unique') : false);

  useLayoutEffect(() => {
    if (!tooltipRef.current) return;
    const { offsetWidth, offsetHeight } = tooltipRef.current;
    const padding = 12;

    let targetX = mousePos.x + 16;
    let targetY = mousePos.y + 16;

    if (targetX + offsetWidth > window.innerWidth - padding) targetX = mousePos.x - offsetWidth - 12;
    if (targetY + offsetHeight > window.innerHeight - padding) targetY = window.innerHeight - offsetHeight - padding;
    if (targetY < padding) targetY = padding;

    setAdjustedPos({ x: targetX, y: targetY });
  }, [mousePos]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const scrollableBody = tooltipRef.current?.querySelector('.poe-item-tooltip-body');
      
      if (scrollableBody) {
        const canScroll = scrollableBody.scrollHeight > scrollableBody.clientHeight;
        if (canScroll) {
          e.preventDefault(); 
          scrollableBody.scrollTop += e.deltaY;
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  if (typeof document === 'undefined') return null;

  // Отримуємо словник правил саме для цієї категорії предметів
  const currentFormatConfig = getConfigForCategory(categoryId);

  return createPortal(
    <div
      ref={tooltipRef}
      className={`poe-item-tooltip ${isItemUnique ? 'poe-item-tooltip--unique' : ''}`}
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
          <FormattedTooltipDescription 
            text={tooltip.description} 
            isUnique={isItemUnique} 
            config={currentFormatConfig} 
          />
        </div>
      )}
    </div>,
    document.body
  );
};