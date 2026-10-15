import React, { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom'; 
import './ItemTooltip.css';

export interface ItemTooltipData {
  description?: string;
}

export interface ItemTooltipProps {
  name: string;
  group?: string;
  isUnique?: boolean;
  tooltip?: ItemTooltipData;
  mousePos: { x: number; y: number };
}

// ============================================================================
// Універсальний словник базових категорій предметів
// ============================================================================
const BASE_CATEGORIES = [
  'One Handed Melee Weapon',
  'Two Handed Melee Weapon',
  'One Hand Mace',
  'Two Hand Mace',
  'Martial Weapon',
  'Caster Weapon',
  'Melee Weapon',
  'All Equipment',
  'Body Armour',
  'Quarterstaff',
  'Jewellery',
  'Equipment',
  'Talisman',
  'Buckler',
  'Sceptre',
  'Helmet',
  'Shield',
  'Quiver',
  'Amulet',
  'Armour',
  'Weapon',
  'Staff',
  'Gloves',
  'Boots',
  'Ring',
  'Bow',
  'Wand',
  'Belt',
  'Foci',
  'Spear',
  'Focus',
  'Crossbow',
  'Grants Skill',
];

// Патерн, який підтримує будь-які комбінації слотів зі сполучниками (or, and, кома) перед двокрапкою
const itemSlotWord = `(?:${BASE_CATEGORIES.join('|')})s?`;
const combinedCategoryPattern = `(?:${itemSlotWord}(?:\\s*,?\\s*(?:or|and)\\s+|\\s*,\\s*)*)+:`;

const KEYWORDS = [
  '(?:Ruby|Sapphire|Emerald|Diamond) (?:Prefix|Suffix):',
  'Limited to:',
  combinedCategoryPattern,
  '-1 (?:Prefix|Suffix) Modifier allowed',
  '\\+1 (?:Prefix|Suffix) Modifier allowed',
];

const KEYWORD_REGEX = new RegExp(`(${KEYWORDS.join('|')})`, 'gi');

const getLabelColor = (label: string) => {
  const lower = label.toLowerCase();
  if (lower.includes('ruby')) return '#ff5555';     
  if (lower.includes('sapphire')) return '#4da6ff'; 
  if (lower.includes('emerald')) return '#44dd77';  
  if (lower.includes('diamond')) return '#e0e0ff';  
  return '#e5a93c'; 
};

export const FormattedTooltipDescription: React.FC<{ text: string }> = ({ text }) => {
  const singleLineText = text
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Розбиваємо текст за знайденими категоріями
  const parts = singleLineText.split(KEYWORD_REGEX);
  
  // Текст до першого знайденого тегу (вступ/загальний опис)
  const intro = parts[0]?.trim();

  // Пари "Тег" -> "Текст значення"
  const mods: { label: string; value: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    mods.push({
      label: parts[i].trim(),
      value: parts[i + 1]?.trim() || ''
    });
  }

  return (
    <div className="tooltip-description-text">
      {/* Базовий опис предмета */}
      {intro && (
        <div className="poe-tooltip-intro">
          {intro}
        </div>
      )}

      {/* Список властивостей/модифікаторів */}
      {mods.length > 0 && (
        <div className="poe-tooltip-mods">
          {mods.map((mod, index) => (
            <div key={index} className="poe-mod-row">
              <span 
                style={{ 
                  color: getLabelColor(mod.label), 
                  fontWeight: 600,
                  marginRight: '4px'
                }}
              >
                {mod.label}
              </span>
              <span className="poe-mod-value">
                {mod.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ItemTooltip: React.FC<ItemTooltipProps> = ({ name, group, isUnique, tooltip, mousePos }) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [adjustedPos, setAdjustedPos] = useState({ x: mousePos.x + 16, y: mousePos.y + 16 });
  const isItemUnique = isUnique ?? (group ? group.toLowerCase().includes('unique') : false);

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

// ====================================================================
  // Глобальне перехоплення скролу
  // ====================================================================
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const scrollableBody = tooltipRef.current?.querySelector('.poe-item-tooltip-body');
      
      if (scrollableBody) {
        const canScroll = scrollableBody.scrollHeight > scrollableBody.clientHeight;
        if (canScroll) {
          // Блокуємо скрол самої сторінки
          e.preventDefault(); 
          
          // Крутимо лише тултіп
          scrollableBody.scrollTop += e.deltaY;
        }
      }
    };

    // ВАЖЛИВО: passive: false дозволяє використовувати e.preventDefault()
    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);
  // ====================================================================

  if (typeof document === 'undefined') return null;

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
          <FormattedTooltipDescription text={tooltip.description} />
        </div>
      )}
    </div>,
    document.body
  );
};