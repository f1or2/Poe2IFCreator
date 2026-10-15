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
  '[-+]\\d+ (?:Prefix|Suffix) Modifiers? allowed',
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

// ============================================================================
// НАЛАШТУВАННЯ ДЛЯ РОЗУМНОГО РОЗБИТТЯ ТЕКСТУ (SMART LINE BREAKS)
// ============================================================================

const SPLIT_KEYWORDS = [
  'Gain', 'You', 'Enemies', 'Adds', 'Life Regeneration', 'Leech',
  'Allies', 'Ignites?', 'Bleeding', 'Left ring slot', 'Right ring slot',
  'Projectiles', 'Reflects', 'Skills', 'All Damage', 'Regenerate',
  'Wind Skills', 'Curses', 'Minions', 'Using',  'Spells', 'This item',
  'Inflict', 'Damage Penetrates', 'Blind', 'Critical hits', 'Trigger',
  'All Mage', 'Legacy of Mages Legacy', 'Flasks gain'
];

const DONT_SPLIT_AFTER = [
  'Gain', 'Adds', 'Regenerate', 'Lose', 'Deal', 'Deals', 'Take', 'Takes', 
  'Grant', 'Grants', 'with', 'and', 'or', 'to', 'of', 'from', 'by', 'in', 
  'between', 'per', 'for', 'Leech', 'Extra', 'is', 'you', 'Skills', 
  'Allies in your Presence', 'Enemies in your Presence', 'on', 'Hitting', 
  'against', 'intimidate', 'poison', 'slain', 'flasks', 'ignites', 
  'other', 'bleeding', 'have', 'has', 'Revive', 'Wind', 'your', 'nearby', 
  'Elemental', 'Melee', 'Bow', 'Attack', 'Spell', 'chain', 'inflict',
  'Can', 'can', 'Cannot', 'cannot', 'enemies', 'curses', 'around',
  'while', 'shock', 'hit', 'ignite', 'increased', 'reduced', 'blackflame',
  'withered', 'when', 'chilled', 'legacy', "mage's"
].join('|');

const SPLIT_PATTERNS = [
  new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${DONT_SPLIT_AFTER})\\b)\\s+(?=[+-]\\(?\\d|\\([+-]?\\d)`, 'gi'),
  new RegExp(`(?<!\\b(?:${DONT_SPLIT_AFTER})\\b)\\s+(?=\\d+% (?:increased|reduced|chance|of|more|less))`, 'gi'),
  new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${DONT_SPLIT_AFTER})\\b)\\s+(?=\\d+ (?:Physical|Fire|Cold|Lightning|Chaos) Damage)`, 'gi'),
  new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Left ring slot|Right ring slot)`, 'gi'),
  new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=All Damage)`, 'gi'),
  new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=\\[)`, 'g'),
  new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Withered)`, 'gi'),
  new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Legacy of Mages)`, 'gi')
];

const KEYWORDS_SPLIT_REGEX = new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${DONT_SPLIT_AFTER})\\b)\\s+(?=(?:${SPLIT_KEYWORDS.join('|')})\\b)`, 'gi');

// ============================================================================
// КОМПОНЕНТ
// ============================================================================

export const FormattedTooltipDescription: React.FC<{ text: string; isUnique: boolean }> = ({ text, isUnique }) => {
  let cleanedText = text
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  cleanedText = cleanedText.replace(/\s*🔹\s*/g, '\n🔹 ');
  cleanedText = cleanedText.replace(/(Has Charm Slots)\s+/gi, '$1\n');

  if (isUnique) {
    cleanedText = cleanedText.replace(KEYWORDS_SPLIT_REGEX, '\n');
    SPLIT_PATTERNS.forEach(pattern => {
      cleanedText = cleanedText.replace(pattern, '\n');
    });
  }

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
        <div 
          className="poe-tooltip-intro" 
          style={{ whiteSpace: 'pre-line' }} 
        >
          {intro}
        </div>
      )}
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
              <span 
                className="poe-mod-value"
                style={{ whiteSpace: 'pre-line' }} 
              >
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
          <FormattedTooltipDescription 
            text={tooltip.description} 
            isUnique={isItemUnique} 
          />
        </div>
      )}
    </div>,
    document.body
  );
};