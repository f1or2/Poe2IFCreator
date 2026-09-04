import React, { useState, useEffect, useMemo } from 'react';
import { useStore, RuleOverride, FilterCondition, ItemStyle } from '../../Store/useStore';
import { toRgbaString } from '../../utils/filterGenerator';
import { SharedColorPicker } from './Shared/SharedColorPicker';
import { SharedMinimapEditor } from './Shared/SharedMinimapEditor';
import { SharedBeamEditor } from './Shared/SharedBeamEditor';
import { SharedSoundEditor } from './Shared/SharedSoundEditor';
import { RuleCardItem } from './RuleCardItem';
import './SettingsTab.css';

type SettingsSubTab = 'colors' | 'minimap' | 'beam' | 'sound';

// ==========================================================================
// Оптимізований повзунок шрифту (Оновлює глобальний стор лише на відпускання)
// ==========================================================================
const OptimizedFontSizeSlider: React.FC<{ value: number; onChange: (val: number) => void }> = ({ value, onChange }) => {
  const [localSize, setLocalSize] = useState(value);

  useEffect(() => {
    setLocalSize(value);
  }, [value]);

  const handleCommit = () => {
    if (localSize !== value) onChange(localSize);
  };

  return (
    <div className="settings-block">
      <div className="settings-block-title">Розмір шрифту: {localSize}</div>
      <input 
        type="range" 
        min="18" 
        max="45" 
        value={localSize} 
        onChange={(e) => setLocalSize(Number(e.target.value))} 
        onMouseUp={handleCommit}
        onTouchEnd={handleCommit}
        onKeyUp={handleCommit}
        className="settings-range-full" 
      />
    </div>
  );
};

// ==========================================================================
// Головний компонент
// ==========================================================================
export const SettingsTab: React.FC = () => {
  const { 
    selectedItem, 
    styles, 
    tiers, 
    updateItemStyle, 
    updateTierStyle, 
    resetItemStyle,
    createTierWithItem,
    addItemToTier,
    removeItemFromTier,
    renameTier
  } = useStore();

  const [activeSubTab, setActiveSubTab] = useState<SettingsSubTab>('colors');
  const [isCreatingTier, setIsCreatingTier] = useState(false);
  const [newTierName, setNewTierName] = useState('');
  const [isEditingTierName, setIsEditingTierName] = useState(false);
  const [tempTierName, setTempTierName] = useState('');
  const [showItemsList, setShowItemsList] = useState(false);

  const parentTier = Object.values(tiers).find((t) => t.items.includes(selectedItem ?? ''));
  const isTierMode = Boolean(parentTier);

  useEffect(() => {
    setIsCreatingTier(false);
    setIsEditingTierName(false);
    setShowItemsList(false);
    setNewTierName('');
  }, [selectedItem]);

  const availableTiers = useMemo(() => {
    return Object.values(tiers);
  }, [tiers]);

  if (!selectedItem) {
    return <p className="settings-placeholder">Оберіть предмет у лівій панелі.</p>;
  }

  const currentStyle: ItemStyle = parentTier ? parentTier.style : (styles[selectedItem] ?? {});
  const currentRules: RuleOverride[] = currentStyle.rules || [];

  const handleReset = () => {
    if (window.confirm(`Скинути налаштування для "${selectedItem}" до стандартних?`)) {
      resetItemStyle(selectedItem);
    }
  };

  const handleUpdate = (updates: Partial<ItemStyle>) => {
    if (isTierMode && parentTier) {
      updateTierStyle(parentTier.id, updates);
    } else {
      updateItemStyle(selectedItem, updates);
    }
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
    handleUpdate({ rules: currentRules.filter((r) => r.id !== ruleId) });
  };

  const handleNameChange = (ruleId: string, newName: string) => {
    const updated = currentRules.map((r) => (r.id === ruleId ? { ...r, name: newName } : r));
    handleUpdate({ rules: updated });
  };

  const handleConditionChange = (
    ruleId: string, 
    condId: string, 
    field: keyof FilterCondition, 
    val: any
  ) => {
    const updated = currentRules.map((r) => {
      if (r.id !== ruleId) return r;
      return {
        ...r,
        conditions: r.conditions.map((c) => (c.id === condId ? { ...c, [field]: val } : c))
      };
    });
    handleUpdate({ rules: updated });
  };

  const handleRuleStyleUpdate = (ruleId: string, styleUpdates: Partial<ItemStyle>) => {
    const updated = currentRules.map((r) => {
      if (r.id !== ruleId) return r;
      return { ...r, style: { ...r.style, ...styleUpdates } };
    });
    handleUpdate({ rules: updated });
  };

  const handleCreateTier = () => {
    if (newTierName.trim()) {
      createTierWithItem(newTierName.trim(), selectedItem, 'Currency');
      setNewTierName('');
      setIsCreatingTier(false);
    }
  };

  const handleRenameTierSubmit = () => {
    if (parentTier && tempTierName.trim()) {
      renameTier(parentTier.id, tempTierName.trim());
    }
    setIsEditingTierName(false);
  };

  return (
    <div className="settings-tab-layout">
      <div className="settings-main-column">
        
        {/* Шапка */}
        <div className="settings-top-header">
          <div className="settings-header-title">
            {isTierMode && parentTier ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', position: 'relative' }}>
                <span>Тег:</span>
                {isEditingTierName ? (
                  <input
                    type="text"
                    value={tempTierName}
                    onChange={(e) => setTempTierName(e.target.value)}
                    onBlur={handleRenameTierSubmit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameTierSubmit();
                      if (e.key === 'Escape') setIsEditingTierName(false);
                    }}
                    autoFocus
                    className="rule-card-name-input"
                    style={{ width: '140px', fontSize: '13px' }}
                  />
                ) : (
                  <strong 
                    className="settings-header-highlight" 
                    onClick={() => {
                      setTempTierName(parentTier.name);
                      setIsEditingTierName(true);
                    }}
                    style={{ cursor: 'pointer' }}
                    title="Натисніть, щоб змінити назву тегу"
                  >
                    🏷️ {parentTier.name} ✏️
                  </strong>
                )}

                {/* Список предметів у тезі */}
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setShowItemsList(!showItemsList)}
                    className="rule-card-badge"
                    style={{ 
                      cursor: 'pointer', 
                      border: '1px solid rgba(229, 169, 60, 0.4)', 
                      background: showItemsList ? '#e5a93c' : 'rgba(229, 169, 60, 0.1)', 
                      color: showItemsList ? '#000' : '#e5a93c',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                    title="Показати всі предмети під цим тегом"
                  >
                    {parentTier.items.length} предм. ▾
                  </button>

                  {showItemsList && (
                    <div 
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        width: '240px',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        backgroundColor: '#121216',
                        border: '1px solid #332b20',
                        borderRadius: '6px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
                        padding: '8px',
                        zIndex: 1000,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div style={{ fontSize: '11px', color: '#888', paddingBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        Предмети з тегом <strong>{parentTier.name}</strong>:
                      </div>
                      {parentTier.items.map((itemName) => (
                        <div
                          key={itemName}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '4px 6px',
                            borderRadius: '4px',
                            backgroundColor: itemName === selectedItem ? 'rgba(229, 169, 60, 0.15)' : '#18181d',
                            fontSize: '12px',
                            color: itemName === selectedItem ? '#e5a93c' : '#ccc'
                          }}
                        >
                          <span 
                            onClick={() => {
                              useStore.getState().setSelectedItem(itemName);
                              setShowItemsList(false);
                            }}
                            style={{ cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            title={`Перейти до ${itemName}`}
                          >
                            {itemName === selectedItem ? '👉 ' : ''}{itemName}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItemFromTier(parentTier.id, itemName)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ff6666',
                              cursor: 'pointer',
                              fontSize: '13px',
                              padding: '0 2px',
                              lineHeight: 1
                            }}
                            title={`Вилучити ${itemName} з тегу`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeItemFromTier(parentTier.id, selectedItem)}
                  className="settings-reset-btn"
                  style={{ padding: '2px 8px', fontSize: '11px', color: '#ff7777', borderColor: 'rgba(255, 119, 119, 0.3)' }}
                  title="Прибрати цей тег з предмета"
                >
                  Вилучити
                </button>
              </div>
            ) : (
              <div>
                Налаштування: <strong className="settings-header-highlight">{selectedItem}</strong>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!isTierMode && (
              <>
                {isCreatingTier ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input
                      type="text"
                      placeholder="Назва тегу (напр. T1)"
                      value={newTierName}
                      onChange={(e) => setNewTierName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateTier();
                        if (e.key === 'Escape') setIsCreatingTier(false);
                      }}
                      autoFocus
                      className="rule-card-name-input"
                      style={{ width: '130px', fontSize: '12px' }}
                    />
                    <button
                      type="button"
                      onClick={handleCreateTier}
                      className="settings-sound-btn"
                      style={{ padding: '4px 8px', fontSize: '11px' }}
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCreatingTier(true)}
                    className="settings-sound-btn"
                    style={{ padding: '4px 8px', fontSize: '11px' }}
                    title="Створити новий тег для цього предмета"
                  >
                    + Новий тег
                  </button>
                )}

                {/* Додати до вже створених власних тегів */}
                {availableTiers.length > 0 && (
                  <select
                    className="settings-select"
                    style={{ fontSize: '11px', padding: '4px 6px', maxWidth: '140px' }}
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        addItemToTier(e.target.value, selectedItem);
                        e.target.value = '';
                      }
                    }}
                  >
                    <option value="" disabled>+ Додати тег...</option>
                    {availableTiers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}
              </>
            )}

            <button type="button" onClick={handleReset} className="settings-reset-btn" title="Скинути до початкових">
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
              Скинути
            </button>
          </div>
        </div>
        
        {/* Статус відображення */}
        <div className="settings-row-between">
          <div>
            <span className={`settings-status-text ${currentStyle.hidden ? 'settings-status-hidden' : 'settings-status-visible'}`}>
              {currentStyle.hidden ? '🙈 Сховано' : '👁️ Показувати'}
            </span>
            <div className="settings-description">
              {isTierMode ? 'Всі предмети з цим тегом матимуть такий статус' : (currentStyle.hidden ? 'Предмет буде невидимим' : 'Предмет відображатиметься')}
            </div>
          </div>
          <label className="settings-checkbox-label">
            <input 
              type="checkbox" 
              checked={!currentStyle.hidden} 
              onChange={(e) => handleUpdate({ hidden: !e.target.checked })} 
              className="settings-checkbox-green" 
            />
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
          }}>
            {selectedItem}
          </div>
        </div>

        {/* ОПТИМІЗОВАНИЙ ПОВЗУНОК РОЗМІРУ ШРИФТУ */}
        <OptimizedFontSizeSlider 
          value={currentStyle.fontSize ?? 32} 
          onChange={(val) => handleUpdate({ fontSize: val })} 
        />

        {/* Вкладки стилів */}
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

        {/* Додаткові правила */}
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