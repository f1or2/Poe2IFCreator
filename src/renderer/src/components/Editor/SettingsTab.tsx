import React from 'react';
import { useStore } from '../../Store/useStore';
import { toRgbaString } from '../../utils/filterUtils';
import { RuleEditorPanel } from './RuleEditorPanel';
import { SharedColorPicker } from './Shared/SharedColorPicker';
import { SharedMinimapEditor } from './Shared/SharedMinimapEditor';
import { SharedBeamEditor } from './Shared/SharedBeamEditor';
import { SharedSoundEditor } from './Shared/SharedSoundEditor';
import './SettingsTab.css';

export const SettingsTab: React.FC = () => {
  const { selectedItem, styles, updateItemStyle, resetItemStyle, isAdvancedOpen, setIsAdvancedOpen } = useStore();
  const currentStyle = selectedItem ? (styles[selectedItem] ?? {}) : {};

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

  return (
    <div className="settings-tab-layout">
      
      <div className={`settings-main-column ${isAdvancedOpen ? 'advanced-open' : ''}`}>
        
        <div className="settings-top-header">
          <div className="settings-header-title">Налаштування: <strong className="settings-header-highlight">{selectedItem}</strong></div>
          <button type="button" onClick={handleReset} className="settings-reset-btn" title="Скинути до початкових">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            Скинути до дефолту
          </button>
        </div>
        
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

        <div className="settings-preview-wrapper">
          <div className="settings-preview-text" style={{
            /* Кольори для тексту залишаються інлайн, оскільки вони генеруються динамічно від стейту користувача */
            color: toRgbaString(currentStyle.textColor, { r: 255, g: 255, b: 255, a: 255 }),
            backgroundColor: toRgbaString(currentStyle.backgroundColor, { r: 0, g: 0, b: 0, a: 200 }),
            border: `1.5px solid ${toRgbaString(currentStyle.borderColor, { r: 120, g: 120, b: 120, a: 255 })}`,
            fontSize: `${(currentStyle.fontSize ?? 32) * 0.65}px`
          }}>{selectedItem}</div>
        </div>

        <div className="settings-block">
          <div className="settings-block-title">Розмір шрифту: {currentStyle.fontSize ?? 32}</div>
          <input type="range" min="18" max="45" value={currentStyle.fontSize ?? 32} onChange={(e) => handleUpdate({ fontSize: Number(e.target.value) })} className="settings-range-full" />
        </div>
        
        {/* УНІВЕРСАЛЬНІ КОМПОНЕНТИ (БАЗОВИЙ РЕЖИМ) */}
        <SharedColorPicker label="Колір тексту" color={currentStyle.textColor} onChange={(c) => handleUpdate({ textColor: c })} />
        <SharedColorPicker label="Колір фону" color={currentStyle.backgroundColor} onChange={(c) => handleUpdate({ backgroundColor: c })} />
        <SharedColorPicker label="Колір рамки" color={currentStyle.borderColor} onChange={(c) => handleUpdate({ borderColor: c })} />
        
        <SharedMinimapEditor label="Іконка на міні-карті" icon={currentStyle.minimapIcon} onChange={(i) => handleUpdate({ minimapIcon: i })} />
        <SharedBeamEditor label="Промінь світла" beam={currentStyle.playEffect} onChange={(b) => handleUpdate({ playEffect: b })} />
        
        <SharedSoundEditor 
          alertSound={currentStyle.alertSound} 
          customSound={currentStyle.customSound} 
          enableDropSound={currentStyle.enableDropSound} 
          onChange={handleUpdate} 
          itemKey={selectedItem} 
        />

        {!isAdvancedOpen && (
          <div className="settings-block" style={{ marginTop: '16px' }}>
            <button 
              type="button" 
              onClick={() => setIsAdvancedOpen(true)} 
              className="settings-advanced-btn"
            >
              ⚙️ Налаштувати додаткові правила
            </button>
          </div>
        )}
      </div>

      {isAdvancedOpen && (
        <div className="settings-advanced-panel">
          <RuleEditorPanel />
        </div>
      )}
    </div>
  );
};