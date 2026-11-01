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
  categoryId?: string; 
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
  categoryId?: string;
  config: TooltipFormatConfig;
}

export const FormattedTooltipDescription: React.FC<FormattedTooltipProps> = ({ text, config }) => {
  let cleanedText = text
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // 1. Базові переноси
  cleanedText = cleanedText.replace(/\s+(Bonded:|Armour:|Evasion Rating:|Energy Shield:|Block Chance:|Spirit:|Requires:|Physical Damage:|Fire Damage:|Cold Damage:|Lightning Damage:|Chaos Damage:|Critical Hit Chance:|Attacks per Second:|Reload Time:)/gi, '\n$1');
  cleanedText = cleanedText.replace(/(Requires:\s*[A-Za-z0-9,\s]+?)\s+(?=[A-Z\+\-\(])/gi, '$1\n');
  cleanedText = cleanedText.replace(/\s*🔹\s*/g, '\n🔹 ');
  cleanedText = cleanedText.replace(/(Has Charm Slots)\s+/gi, '$1\n');
  cleanedText = cleanedText.replace(/\s*•\s*/g, '\n• ');

  // 2. Розбиття за ключовими словами
  if (config.splitKeywordsRegex) {
    cleanedText = cleanedText.replace(config.splitKeywordsRegex, '\n');
  }

// 3. Специфічні патерни (застосовуються для всіх конфігів, де вони є)
  if (config.splitPatterns && config.splitPatterns.length > 0) {
    config.splitPatterns.forEach(pattern => {
      cleanedText = cleanedText.replace(pattern, '\n');
    });
  }

  // ==========================================
  // РОЗДІЛЕННЯ НА ОСНОВНУ ТА BONDED СЕКЦІЇ
  // ==========================================
  const splitByBonded = cleanedText.split(/(?=Bonded:)/i);
  const mainText = splitByBonded[0];
  
  const bondedText = splitByBonded.length > 1 
    ? splitByBonded.slice(1).join(' ').replace(/Bonded:/i, '').trim() 
    : null;

  const parseSection = (sectionText: string) => {
    if (!sectionText) return { intro: '', mods: [] };
    const parts = sectionText.split(KEYWORD_REGEX);
    const intro = parts[0]?.trim();
    const mods: { label: string; value: string }[] = [];
    
    for (let i = 1; i < parts.length; i += 2) {
      mods.push({ label: parts[i].trim(), value: parts[i + 1]?.trim() || '' });
    }
    return { intro, mods };
  };

  const mainSection = parseSection(mainText);
  const bondedSection = bondedText ? parseSection(bondedText) : null;

const renderIntro = (introText: string, isBondedSection: boolean = false) => {
    if (!introText) return null;
    return introText.split('\n').map((line, index) => {
      const isRequires = line.trim().startsWith('Requires:');
      const isVarMarker = line.trim().startsWith('🔹');
      const isVariation = line.trim().startsWith('•');

      return (
        <div 
          key={index} 
          style={{ 
            color: isRequires ? 'rgba(255, 255, 255, 0.35)' : (isVarMarker ? '#a38d6d' : undefined), 
            fontSize: isRequires ? '1.0em' : undefined, 
            fontStyle: isBondedSection ? 'italic' : 'normal',
            marginLeft: isVariation ? '12px' : '0px', 
            marginTop: isVarMarker ? '10px' : '0px', 
            fontWeight: isVarMarker ? 'bold' : 'normal',
            opacity: isVariation ? 0.9 : 1
          }}
        >
          {line}
        </div>
      );
    });
  };

  return (
    <div className="tooltip-description-text">
      {mainSection.intro && (
        <div className="poe-tooltip-intro">
          {renderIntro(mainSection.intro)}
        </div>
      )}
      {mainSection.mods.length > 0 && (
        <div className="poe-tooltip-mods">
          {mainSection.mods.map((mod, index) => (
            <div key={`main-${index}`} className="poe-mod-row">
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

      {bondedSection && (
        <div 
          className="poe-tooltip-bonded-section" 
          style={{ 
            marginTop: '12px', 
            paddingTop: '10px', 
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            opacity: 0.7
          }}
        >
          <div 
            className="poe-tooltip-bonded-title" 
            style={{ color: '#a38d6d', textAlign: 'center', marginBottom: '6px', fontWeight: 'bold' }}
          >
            Bonded:
          </div>
          
          {bondedSection.intro && (
            <div className="poe-tooltip-intro">
              {renderIntro(bondedSection.intro, true)}
            </div>
          )}
          
          {bondedSection.mods.length > 0 && (
            <div className="poe-tooltip-mods">
              {bondedSection.mods.map((mod, index) => (
                <div key={`bonded-${index}`} className="poe-mod-row poe-bonded-row">
                  <span style={{ color: getLabelColor(mod.label), fontWeight: 600, marginRight: '4px' }}>
                    {mod.label}
                  </span>
                  <span 
                    className="poe-mod-value" 
                    style={{ whiteSpace: 'pre-line', fontStyle: 'italic', filter: 'brightness(0.85)' }} 
                  >
                    {mod.value}
                  </span>
                </div>
              ))}
            </div>
          )}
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
            categoryId={categoryId}
            config={currentFormatConfig} 
          />
        </div>
      )}
    </div>,
    document.body
  );
};