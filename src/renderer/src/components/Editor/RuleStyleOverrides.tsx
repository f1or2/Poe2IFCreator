import React, { useState } from 'react';
import { RuleOverride, ItemStyle } from '../../Store/useStore';
import { SharedColorPicker } from './Shared/SharedColorPicker';
import { SharedMinimapEditor } from './Shared/SharedMinimapEditor';
import { SharedBeamEditor } from './Shared/SharedBeamEditor';
import { SharedSoundEditor } from './Shared/SharedSoundEditor';

interface RuleStyleOverridesProps {
  activeRule: RuleOverride;
  onUpdateStyle: (ruleId: string, styleUpdates: Partial<ItemStyle>) => void;
}

export const RuleStyleOverrides: React.FC<RuleStyleOverridesProps> = ({ activeRule, onUpdateStyle }) => {
  const [isOverridesOpen, setIsOverridesOpen] = useState(false);

  const handleUpdate = (updates: Partial<ItemStyle>) => {
    onUpdateStyle(activeRule.id, updates);
  };

  const hasFontSize = activeRule.style.fontSize !== undefined;

  return (
    <div className="rule-overrides-section">
      
      {/* Клікабельна шапка */}
      <div 
        className="rule-overrides-header"
        onClick={() => setIsOverridesOpen(!isOverridesOpen)} 
      >
        <div className="settings-block-title rule-overrides-title">🎨 Перевизначення стилю</div>
        <div className={`rule-overrides-icon ${isOverridesOpen ? 'is-open' : ''}`}>▼</div>
      </div>

      {/* Акордеон */}
      <div className={`rule-overrides-grid ${isOverridesOpen ? 'is-open' : 'is-closed'}`}>
        <div className="rule-overrides-grid-inner">
          <div className={`rule-overrides-content ${isOverridesOpen ? 'is-open' : 'is-closed'}`}>
            <div className="settings-description rule-overrides-desc">
              Увімкніть параметри нижче, якщо хочете, щоб за цієї умови предмет виглядав інакше.
            </div>

            <div className="rule-overrides-controls">
              
              {/* Блок розміру шрифту */}
              <div className="settings-block rule-override-block">
                <div className="settings-row-between">
                  <label className={`settings-checkbox-label rule-override-label ${hasFontSize ? 'is-active' : 'is-inactive'}`}>
                    <input 
                      type="checkbox" 
                      checked={hasFontSize} 
                      onChange={(e) => handleUpdate({ fontSize: e.target.checked ? 32 : undefined })} 
                      className="settings-checkbox-green" 
                    />
                    Змінити розмір шрифту {hasFontSize && `(${activeRule.style.fontSize})`}
                  </label>
                </div>
                {hasFontSize && (
                  <div className="rule-override-range-wrapper">
                    <input 
                      type="range" min="18" max="45" 
                      value={activeRule.style.fontSize} 
                      onChange={(e) => handleUpdate({ fontSize: Number(e.target.value) })} 
                      className="settings-range-full" 
                    />
                  </div>
                )}
              </div>

              {/* УНІВЕРСАЛЬНІ КОМПОНЕНТИ (РЕЖИМ ПЕРЕВИЗНАЧЕННЯ) */}
              <SharedColorPicker isOverrideMode label="Змінити колір тексту" color={activeRule.style.textColor} onChange={(c) => handleUpdate({ textColor: c })} />
              <SharedColorPicker isOverrideMode label="Змінити колір фону" color={activeRule.style.backgroundColor} onChange={(c) => handleUpdate({ backgroundColor: c })} />
              <SharedColorPicker isOverrideMode label="Змінити колір рамки" color={activeRule.style.borderColor} onChange={(c) => handleUpdate({ borderColor: c })} />
              
              <SharedMinimapEditor isOverrideMode label="Змінити іконку на міні-карті" icon={activeRule.style.minimapIcon} onChange={(i) => handleUpdate({ minimapIcon: i })} />
              <SharedBeamEditor isOverrideMode label="Змінити промінь світла" beam={activeRule.style.playEffect} onChange={(b) => handleUpdate({ playEffect: b })} />
              
              <SharedSoundEditor 
                isOverrideMode 
                alertSound={activeRule.style.alertSound} 
                customSound={activeRule.style.customSound} 
                enableDropSound={activeRule.style.enableDropSound} 
                onChange={handleUpdate} 
                itemKey={activeRule.id} 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};