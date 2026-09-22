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
// Розширений регулярний вираз для слотів броні та префіксів/суфіксів самоцвітів
// ============================================================================
const keywords = [
  // 1. Самоцвіти
  '(?:Ruby|Sapphire|Emerald|Diamond) (?:Prefix|Suffix):',

  // 2. Складні/Довгі назви
  'One Hand Mace, Two Hand Mace or Talisman:',
  'Martial Weapon, Wand or Staff:',
  'Quarterstaff or Spear',
  'Wand or Staff:',
  'Shields and Bucklers:',
  'All Equipment:',
  'Limited to:',

  // 3. Зброя та оффхенди
  'Caster Weapons?:',    
  'Martial Weapons?:',
  'One Hand Maces?:',
  'Two Hand Maces?:',
  'Weapons?:',
  'Sceptres?:',
  'Spears?:',
  'Quarterstaves?:',
  'Staves?:',
  'Crossbows?:',      
  'Bows?:',
  'Wands?:',
  'Foci?:',
  'Bucklers?:',
  'Shields?:',
  'Quivers?:',

  // 4. Броня
  'Helmets?:',
  'Body Armours?:',
  'Armours?:',
  'Boots?:',
  'Gloves?:',

  // 5. Біжутерія
  'Amulets?:',
  'Rings?:',
  'Belts?:',
  'Talismans?:'
];

const KEYWORD_REGEX = new RegExp(`(${keywords.join('|')})`, 'gi');

const getLabelColor = (label: string) => {
  const lower = label.toLowerCase();
  if (lower.includes('ruby')) return '#ff5555';    // Червоний для Ruby
  if (lower.includes('sapphire')) return '#4da6ff'; // Синій для Sapphire
  if (lower.includes('emerald')) return '#44dd77';  // Зелений для Emerald
  if (lower.includes('diamond')) return '#e0e0ff';  // Білий/Кришталевий для Diamond
  return '#e5a93c'; // Золотистий колір для стандартних слотів броні та "Limited to"
};

export const FormattedTooltipDescription: React.FC<{ text: string }> = ({ text }) => {
  // Очищаємо текст
  const cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();

  // split з регулярним виразом у дужках зберігає самі роздільники у масиві
  const parts = cleanText.split(KEYWORD_REGEX);
  
  // Перший елемент масиву — це завжди текст ДО першого знайденого тегу
  const intro = parts[0]?.trim();

  // Збираємо пари "Тег" -> "Текст значення"
  const mods: { label: string; value: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    mods.push({
      label: parts[i],
      value: parts[i + 1]?.replace(/^\s+/, '') || '' // Прибираємо зайвий пробіл на початку
    });
  }

  return (
    <div className="tooltip-description-text">
      {/* Базовий опис предмета (якщо є) */}
      {intro && (
        <div className="poe-tooltip-intro">
          {intro}
        </div>
      )}

      {/* Список властивостей/слотів */}
      {mods.length > 0 && (
        <div className="poe-tooltip-mods">
          {mods.map((mod, index) => (
            <div key={index} className="poe-mod-row">
              <span 
                style={{ 
                  color: getLabelColor(mod.label), 
                  fontWeight: 600,
                  marginRight: '4px' // Пробіл між тегом та значенням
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
          <FormattedTooltipDescription text={tooltip.description} />
        </div>
      )}
    </div>,
    document.body
  );
};