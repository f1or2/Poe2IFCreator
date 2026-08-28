import React, { useState } from 'react';
import { useStore, RuleOverride, FilterCondition, ItemStyle } from '../../Store/useStore';
import { toRgbaString } from '../../utils/filterUtils';
import { SharedColorPicker } from './Shared/SharedColorPicker';
import { SharedMinimapEditor } from './Shared/SharedMinimapEditor';
import { SharedBeamEditor } from './Shared/SharedBeamEditor';
import { SharedSoundEditor } from './Shared/SharedSoundEditor';
import { RuleCardItem } from './RuleCardItem';
import './SettingsTab.css';

type SettingsSubTab = 'colors' | 'minimap' | 'beam' | 'sound';

export const SettingsTab: React.FC = () => {
  const { selectedItem, styles, updateItemStyle, resetItemStyle } = useStore();
  const currentStyle = selectedItem ? (styles[selectedItem] ?? {}) : {};
  const currentRules: RuleOverride[] = currentStyle.rules || [];

  const [activeSubTab, setActiveSubTab] = useState<SettingsSubTab>('colors');

  if (!selectedItem) {
    return <p className="settings-placeholder">Оберіть предмет у лівій панелі.</p>;
  }

  const handleReset = () => {
    if (window.confirm(`Скинути всі налаштування та правила для "${selectedItem}" до стандартних?`)) {
      resetItemStyle(selectedItem);
    }
  };

  const handleUpdate = (updates: Partial<typeof currentStyle>) => {
    updateItemStyle(selectedItem, updates);
  };

  const handleAddRule = () => {
    const newRule: RuleOverride = {
      id: `rule_${Date.now()}`,
      name: `Правило ${currentRules.length + 1}`,
      conditions: [{ id: `cond_${Date.now()}`, type: 'AreaLevel', operator: '<=', value: 64 }],
      style: { hidden: false }
    };
    handleUpdate({ rules: [...currentRules, newRule] });
  };

  const handleRemoveRule = (ruleId: string) => {
    handleUpdate({ rules: currentRules.filter(r => r.id !== ruleId) });
  };

  const handleNameChange = (ruleId: string, newName: string) => {
    const updated = currentRules.map(r => r.id === ruleId ? { ...r, name: newName } : r);
    handleUpdate({ rules: updated });
  };

  const handleConditionChange = (
    ruleId: string, 
    condId: string, 
    field: keyof FilterCondition, 
    val: any
  ) => {
    const updated = currentRules.map(r => {
      if (r.id !== ruleId) return r;
      return {
        ...r,
        conditions: r.conditions.map(c => c.id === condId ? { ...c, [field]: val } : c)
      };
    });
    handleUpdate({ rules: updated });
  };

  const handleRuleStyleUpdate = (ruleId: string, styleUpdates: Partial<ItemStyle>) => {
    const updated = currentRules.map(r => {
      if (r.id !== ruleId) return r;
      return { ...r, style: { ...r.style, ...styleUpdates } };
    });
    handleUpdate({ rules: updated });
  };

  return (
    <div className="settings-tab-layout">
      <div className="settings-main-column">
        
        {/* Шапка */}
        <div className="settings-top-header">
          <div className="settings-header-title">Налаштування: <strong className="settings-header-highlight">{selectedItem}</strong></div>
          <button type="button" onClick={handleReset} className="settings-reset-btn" title="Скинути до початкових">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            Скинути до дефолту
          </button>
        </div>
        
        {/* Статус відображення */}
        <div className="settings-block settings-row-between">
          <div>
            <span className={`settings-status-text ${currentStyle.hidden ? 'settings-status-hidden' : 'settings-status-visible'}`}>
              {currentStyle.hidden ? '🙈 Сховано' : '👁️ Показувати'}
            </span>
            <div className="settings-description">{currentStyle.hidden ? 'Предмет буде невидимим' : 'Предмет відображатиметься'}</div>
          </div>
          <label className="settings-checkbox-label">
            <input type="checkbox" checked={!currentStyle.hidden} onChange={(e) => handleUpdate({ hidden: !e.target.checked })} className="settings-checkbox-green" />
            Показувати
          </label>
        </div>

        {/* Прев'ю */}
        <div className="settings-preview-wrapper">
          <div className="settings-preview-text" style={{
            color: toRgbaString(currentStyle.textColor, { r: 255, g: 255, b: 255, a: 255 }),
            backgroundColor: toRgbaString(currentStyle.backgroundColor, { r: 0, g: 0, b: 0, a: 200 }),
            border: `1.5px solid ${toRgbaString(currentStyle.borderColor, { r: 120, g: 120, b: 120, a: 255 })}`,
            fontSize: `${(currentStyle.fontSize ?? 32) * 0.65}px`
          }}>{selectedItem}</div>
        </div>

        {/* Розмір шрифту */}
        <div className="settings-block">
          <div className="settings-block-title">Розмір шрифту: {currentStyle.fontSize ?? 32}</div>
          <input type="range" min="18" max="45" value={currentStyle.fontSize ?? 32} onChange={(e) => handleUpdate({ fontSize: Number(e.target.value) })} className="settings-range-full" />
        </div>

        {/* Вкладки базових стилів */}
        <div className="settings-subtabs-header">
          <button 
            type="button" 
            className={`settings-subtab-btn ${activeSubTab === 'colors' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('colors')}
          >
            🎨 Кольори
          </button>
          <button 
            type="button" 
            className={`settings-subtab-btn ${activeSubTab === 'minimap' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('minimap')}
          >
            📍 Міні-карта {currentStyle.minimapIcon && '•'}
          </button>
          <button 
            type="button" 
            className={`settings-subtab-btn ${activeSubTab === 'beam' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('beam')}
          >
            ✨ Промінь {currentStyle.playEffect && '•'}
          </button>
          <button 
            type="button" 
            className={`settings-subtab-btn ${activeSubTab === 'sound' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('sound')}
          >
            🔊 Звук {(currentStyle.alertSound || currentStyle.customSound) && '•'}
          </button>
        </div>

        <div className="settings-subtabs-content">
          {activeSubTab === 'colors' && (
            <div className="settings-tab-pane">
              <div className="settings-colors-grid">
                <SharedColorPicker label="Колір тексту" color={currentStyle.textColor} onChange={(c) => handleUpdate({ textColor: c })} />
                <SharedColorPicker label="Колір фону" color={currentStyle.backgroundColor} onChange={(c) => handleUpdate({ backgroundColor: c })} />
                <SharedColorPicker label="Колір рамки" color={currentStyle.borderColor} onChange={(c) => handleUpdate({ borderColor: c })} />
              </div>
            </div>
          )}

          {activeSubTab === 'minimap' && (
            <div className="settings-tab-pane">
              <SharedMinimapEditor label="Іконка на міні-карті" icon={currentStyle.minimapIcon} onChange={(i) => handleUpdate({ minimapIcon: i })} />
            </div>
          )}

          {activeSubTab === 'beam' && (
            <div className="settings-tab-pane">
              <SharedBeamEditor label="Промінь світла" beam={currentStyle.playEffect} onChange={(b) => handleUpdate({ playEffect: b })} />
            </div>
          )}

          {activeSubTab === 'sound' && (
            <div className="settings-tab-pane">
              <SharedSoundEditor 
                alertSound={currentStyle.alertSound} 
                customSound={currentStyle.customSound} 
                enableDropSound={currentStyle.enableDropSound} 
                onChange={handleUpdate} 
                itemKey={selectedItem} 
              />
            </div>
          )}
        </div>

        {/* Секція додаткових правил */}
        <div className="rules-section-container">
          <div className="rules-section-title">
            <span>⚙️ Додаткові правила ({currentRules.length})</span>
          </div>

          <div className="rules-cards-list">
            {currentRules.map((rule, idx) => (
              <RuleCardItem
                key={rule.id}
                rule={rule}
                index={idx}
                onNameChange={handleNameChange}
                onRemoveRule={handleRemoveRule}
                onConditionChange={handleConditionChange}
                onRuleStyleUpdate={handleRuleStyleUpdate}
              />
            ))}

            {/* Віконце з плюсиком для додавання правила */}
            <button 
              type="button" 
              onClick={handleAddRule} 
              className="rule-add-card-btn"
            >
              <span className="rule-add-icon">+</span>
              <span className="rule-add-label">Додати правило</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};