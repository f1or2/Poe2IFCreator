import React, { useState, useRef, useEffect } from 'react';
import { 
  useStore, RuleOverride, FilterCondition, ConditionType, ComparisonOp, Color, 
  MinimapColor, MinimapShape, EffectColor, ItemStyle // ДОДАНО: ItemStyle
} from '../../Store/useStore';
import { rgbToHex, hexToRgb } from '../../utils/filterUtils';
import { PoeMinimapIcon } from './PoeMinimapIcon';
import { PoeBeamIcon } from './PoeBeamIcon';
import { 
  ICON_COLOR_TRANSLATIONS, 
  EFFECT_COLOR_TRANSLATIONS, 
  SHAPE_TRANSLATIONS, 
  MINIMAP_COLORS, 
  MINIMAP_SHAPES, 
  EFFECT_COLORS 
} from '../../constants/filterConstants';
import { soundService } from '../../utils/audioService';
import './RuleEditorPanel.css';

// Локальний кеш для аудіофайлів у межах правил
const ruleCustomSoundFileCache: Record<string, string> = {};

// Локальний компонент для вибору кольору з можливістю УВІМКНЕННЯ/ВИМКНЕННЯ
const RuleColorPicker = ({ 
  label, 
  color, 
  onChange, 
  onClear 
}: { 
  label: string; 
  color?: Color; 
  onChange: (c: Color) => void; 
  onClear: () => void;
}) => {
  const isOverridden = !!color;
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 };
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b);

  return (
    <div className="settings-block" style={{ backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' }}>
      <div className="settings-row-between">
        <label className="settings-checkbox-label" style={{ fontSize: '14px', color: isOverridden ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={isOverridden} 
            onChange={(e) => e.target.checked ? onChange(safeColor) : onClear()} 
            className="settings-checkbox-green" 
          />
          {label}
        </label>
      </div>
      {isOverridden && (
        <div className="settings-flex-row" style={{ marginTop: '12px' }}>
          <input 
            type="color" 
            value={hexColor} 
            onChange={(e) => { 
              const { r, g, b } = hexToRgb(e.target.value); 
              onChange({ r, g, b, a: safeColor.a }); 
            }} 
            className="settings-color-input" 
          />
          <div className="settings-alpha-row">
            <span className="settings-alpha-label">Прозорість</span>
            <input 
              type="range" 
              min="0" 
              max="255" 
              value={safeColor.a ?? 255} 
              onChange={(e) => onChange({ ...safeColor, a: Number(e.target.value) })} 
              className="settings-range-flex" 
            />
            <span className="settings-value-display">{safeColor.a ?? 255}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const RuleEditorPanel: React.FC = () => {
  const { selectedItem, styles, updateItemStyle, setIsAdvancedOpen } = useStore();
  const currentRules: RuleOverride[] = (selectedItem && styles[selectedItem]?.rules) || [];
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(currentRules[0]?.id || null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const soundInputRef = useRef<HTMLInputElement | null>(null);

  if (!selectedItem) return null;

  const activeRule = currentRules.find(r => r.id === selectedRuleId);

  const [ruleSoundMode, setRuleSoundMode] = useState<'builtin' | 'custom'>('builtin');
  
  // Стан для розкриття/згортання блоку стилів
  const [isOverridesOpen, setIsOverridesOpen] = useState(false);

  // Синхронізуємо таб звуку при перемиканні правил
  useEffect(() => {
    if (activeRule?.style.customSound) {
      setRuleSoundMode('custom');
    } else {
      setRuleSoundMode('builtin');
    }
  }, [activeRule?.id]);

  const handleAddRule = () => {
    const newRule: RuleOverride = {
      id: `rule_${Date.now()}`,
      name: `Нове правило ${currentRules.length + 1}`,
      conditions: [{ id: `cond_${Date.now()}`, type: 'AreaLevel', operator: '<=', value: 64 }],
      style: { hidden: false }
    };
    const updated = [...currentRules, newRule];
    updateItemStyle(selectedItem, { rules: updated });
    setSelectedRuleId(newRule.id);
    setIsOverridesOpen(true); // Автоматично відкриваємо стилі для нового правила
  };

  const handleRemoveRule = (ruleId: string) => {
    const updated = currentRules.filter(r => r.id !== ruleId);
    updateItemStyle(selectedItem, { rules: updated });
    if (selectedRuleId === ruleId) {
      setSelectedRuleId(updated[0]?.id || null);
    }
  };

  const handleNameChange = (ruleId: string, newName: string) => {
    const updated = currentRules.map(r => r.id === ruleId ? { ...r, name: newName } : r);
    updateItemStyle(selectedItem, { rules: updated });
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
    updateItemStyle(selectedItem, { rules: updated });
  };

  // ВИПРАВЛЕННЯ ТИПУ: використовуємо Partial<ItemStyle> замість typeof activeRule.style
  const handleRuleStyleUpdate = (ruleId: string, styleUpdates: Partial<ItemStyle>) => {
    const updated = currentRules.map(r => {
      if (r.id !== ruleId) return r;
      return { ...r, style: { ...r.style, ...styleUpdates } };
    });
    updateItemStyle(selectedItem, { rules: updated });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const currentRule = activeRule; // ВИПРАВЛЕННЯ: локальна змінна для TS

    if (!file || !currentRule) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      ruleCustomSoundFileCache[file.name] = dataUrl;

      handleRuleStyleUpdate(currentRule.id, {
        customSound: {
          soundFile: file.name,
          soundDataUrl: dataUrl,
          volume: currentRule.style.customSound?.volume ?? 300,
          optional: currentRule.style.customSound?.optional ?? false
        },
        alertSound: undefined
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="rule-editor-container" style={{ overflowY: 'auto', paddingRight: '8px' }}>
      
      {/* HEADER */}
      <div className="rule-editor-header">
        <h3 className="settings-header" style={{ margin: 0 }}>
          Правила для <span className="settings-header-highlight">{selectedItem}</span>
        </h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            type="button" 
            onClick={() => setIsAdvancedOpen(false)} 
            className="rule-back-btn"
          >
            ⬅ Назад
          </button>
          <button type="button" onClick={handleAddRule} className="rule-add-btn">
            <span>+</span> Створити правило
          </button>
        </div>
      </div>

      {currentRules.length > 0 ? (
        <>
          {/* TABS (Список правил) */}
          <div className="rule-tabs-list">
            {currentRules.map((r) => (
              <div 
                key={r.id} 
                className={`rule-tab ${selectedRuleId === r.id ? 'rule-tab-active' : ''}`}
                onClick={() => setSelectedRuleId(r.id)}
              >
                <span>{r.name || 'Без назви'}</span>
                <button 
                  type="button" 
                  className="rule-tab-del" 
                  title="Видалити правило"
                  onClick={(e) => { e.stopPropagation(); handleRemoveRule(r.id); }}
                >
                  ✖
                </button>
              </div>
            ))}
          </div>

          {/* ACTIVE RULE EDITOR */}
          {activeRule && (
            <div className="rule-detail-card" style={{ paddingBottom: '40px' }}>
              
              <div>
                <div className="settings-block-title">Назва правила</div>
                <input 
                  type="text" 
                  value={activeRule.name || ''} 
                  onChange={(e) => handleNameChange(activeRule.id, e.target.value)}
                  className="rule-input-name"
                  placeholder="Наприклад: Для сюжетки"
                />
              </div>

              <div>
                <div className="settings-block-title">Умова спрацьовування</div>
                {activeRule.conditions.map(cond => (
                  <div key={cond.id} className="rule-condition-wrapper" style={{ marginBottom: '8px' }}>
                    <div className="rule-condition-row">
                      <select 
                        value={cond.type} 
                        onChange={(e) => handleConditionChange(activeRule.id, cond.id, 'type', e.target.value as ConditionType)}
                        className="settings-select"
                        style={{ flex: 1 }}
                      >
                        <option value="AreaLevel">Рівень зони</option>
                        <option value="StackSize">Розмір стаку</option>
                      </select>

                      <select 
                        value={cond.operator} 
                        onChange={(e) => handleConditionChange(activeRule.id, cond.id, 'operator', e.target.value as ComparisonOp)}
                        className="settings-select rule-operator-select"
                      >
                        <option value="<=">&le;</option>
                        <option value=">=">&ge;</option>
                        <option value="==">==</option>
                        <option value="<">&lt;</option>
                        <option value=">">&gt;</option>
                      </select>

                      <input 
                        type="number" 
                        value={cond.value} 
                        onChange={(e) => handleConditionChange(activeRule.id, cond.id, 'value', Number(e.target.value))}
                        className="settings-select rule-value-input"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* ДІЯ (ПОКАЗАТИ/СХОВАТИ) */}
              <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #262626' }}>
                <div className="settings-block-title">Що робити з предметом?</div>
                <label className="settings-checkbox-label" style={{ marginTop: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={!activeRule.style.hidden}
                    onChange={(e) => handleRuleStyleUpdate(activeRule.id, { hidden: !e.target.checked })}
                    className="settings-checkbox-green"
                  />
                  Показувати
                </label>
              </div>

              {/* ПЕРЕВИЗНАЧЕННЯ СТИЛЮ (АКОРДЕОН З ПЛАВНОЮ АНІМАЦІЄЮ) */}
              {!activeRule.style.hidden && (
                <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #262626' }}>
                  
                  {/* Клікабельна шапка */}
                  <div 
                    onClick={() => setIsOverridesOpen(!isOverridesOpen)}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      cursor: 'pointer',
                      userSelect: 'none',
                      padding: '8px 0'
                    }}
                  >
                    <div className="settings-block-title" style={{ color: '#fff', margin: 0 }}>
                      🎨 Перевизначення стилю
                    </div>
                    <div style={{ 
                      transform: isOverridesOpen ? 'rotate(180deg)' : 'rotate(0deg)', 
                      transition: 'transform 0.2s ease', 
                      color: '#888',
                      fontSize: '12px'
                    }}>
                      ▼
                    </div>
                  </div>

                  {/* Вміст, який розкривається (Плавна Grid-анімація висоти) */}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateRows: isOverridesOpen ? '1fr' : '0fr',
                    transition: 'grid-template-rows 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)'
                  }}>
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ 
                        paddingTop: '12px', 
                        opacity: isOverridesOpen ? 1 : 0, 
                        transition: 'opacity 0.3s ease',
                        pointerEvents: isOverridesOpen ? 'auto' : 'none'
                      }}>
                        <div className="settings-description" style={{ marginBottom: '20px' }}>
                          Увімкніть параметри нижче, якщо хочете, щоб за цієї умови предмет виглядав інакше. Вимкнені параметри успадковуються від базового стилю.
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          
                          {/* Розмір шрифту */}
                          <div className="settings-block" style={{ backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' }}>
                            <div className="settings-row-between">
                              <label className="settings-checkbox-label" style={{ fontSize: '14px', color: activeRule.style.fontSize !== undefined ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
                                <input 
                                  type="checkbox" 
                                  checked={activeRule.style.fontSize !== undefined} 
                                  onChange={(e) => handleRuleStyleUpdate(activeRule.id, { fontSize: e.target.checked ? 32 : undefined })}
                                  className="settings-checkbox-green" 
                                />
                                Змінити розмір шрифту {activeRule.style.fontSize !== undefined && `(${activeRule.style.fontSize})`}
                              </label>
                            </div>
                            {activeRule.style.fontSize !== undefined && (
                              <div style={{ marginTop: '12px' }}>
                                <input 
                                  type="range" 
                                  min="18" 
                                  max="45" 
                                  value={activeRule.style.fontSize} 
                                  onChange={(e) => handleRuleStyleUpdate(activeRule.id, { fontSize: Number(e.target.value) })} 
                                  className="settings-range-full" 
                                />
                              </div>
                            )}
                          </div>

                          {/* Кольори */}
                          <RuleColorPicker 
                            label="Змінити колір тексту" 
                            color={activeRule.style.textColor} 
                            onChange={(c) => handleRuleStyleUpdate(activeRule.id, { textColor: c })} 
                            onClear={() => handleRuleStyleUpdate(activeRule.id, { textColor: undefined })} 
                          />
                          <RuleColorPicker 
                            label="Змінити колір фону" 
                            color={activeRule.style.backgroundColor} 
                            onChange={(c) => handleRuleStyleUpdate(activeRule.id, { backgroundColor: c })} 
                            onClear={() => handleRuleStyleUpdate(activeRule.id, { backgroundColor: undefined })} 
                          />
                          <RuleColorPicker 
                            label="Змінити колір рамки" 
                            color={activeRule.style.borderColor} 
                            onChange={(c) => handleRuleStyleUpdate(activeRule.id, { borderColor: c })} 
                            onClear={() => handleRuleStyleUpdate(activeRule.id, { borderColor: undefined })} 
                          />

                          {/* Іконка на міні-карті */}
                          <div className="settings-block" style={{ backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' }}>
                            <div className="settings-row-between">
                              <label className="settings-checkbox-label" style={{ fontSize: '14px', color: activeRule.style.minimapIcon ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
                                <input 
                                  type="checkbox" 
                                  checked={!!activeRule.style.minimapIcon} 
                                  onChange={(e) => handleRuleStyleUpdate(activeRule.id, { minimapIcon: e.target.checked ? { size: 0, color: 'Red', shape: 'Star' } : undefined })}
                                  className="settings-checkbox-green" 
                                />
                                Змінити іконку на міні-карті
                              </label>
                            </div>
                            {activeRule.style.minimapIcon && (
                              <div className="settings-preview-card" style={{ marginTop: '12px' }}>
                                <div className="settings-preview-controls">
                                  <div className="settings-control-row">
                                    <span className="settings-control-label">Розмір</span>
                                    <select 
                                      value={activeRule.style.minimapIcon.size} 
                                      onChange={(e) => handleRuleStyleUpdate(activeRule.id, { minimapIcon: { ...activeRule.style.minimapIcon!, size: Number(e.target.value) as 0 | 1 | 2 } })}
                                      className="settings-select"
                                    >
                                      <option value={0}>Великий</option>
                                      <option value={1}>Середній</option>
                                      <option value={2}>Малий</option>
                                    </select>
                                  </div>
                                  <div className="settings-control-row">
                                    <span className="settings-control-label">Колір</span>
                                    <select 
                                      value={activeRule.style.minimapIcon.color} 
                                      onChange={(e) => handleRuleStyleUpdate(activeRule.id, { minimapIcon: { ...activeRule.style.minimapIcon!, color: e.target.value as MinimapColor } })}
                                      className="settings-select"
                                    >
                                      {MINIMAP_COLORS.map(c => <option key={c} value={c}>{ICON_COLOR_TRANSLATIONS[c]}</option>)}
                                    </select>
                                  </div>
                                  <div className="settings-control-row">
                                    <span className="settings-control-label">Форма</span>
                                    <select 
                                      value={activeRule.style.minimapIcon.shape} 
                                      onChange={(e) => handleRuleStyleUpdate(activeRule.id, { minimapIcon: { ...activeRule.style.minimapIcon!, shape: e.target.value as MinimapShape } })}
                                      className="settings-select"
                                    >
                                      {MINIMAP_SHAPES.map(s => <option key={s} value={s}>{SHAPE_TRANSLATIONS[s]}</option>)}
                                    </select>
                                  </div>
                                </div>
                                <div className="settings-preview-box">
                                  <PoeMinimapIcon shape={activeRule.style.minimapIcon.shape} color={activeRule.style.minimapIcon.color} size={activeRule.style.minimapIcon.size} />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Промінь світла */}
                          <div className="settings-block" style={{ backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' }}>
                            <div className="settings-row-between">
                              <label className="settings-checkbox-label" style={{ fontSize: '14px', color: activeRule.style.playEffect ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
                                <input 
                                  type="checkbox" 
                                  checked={!!activeRule.style.playEffect} 
                                  onChange={(e) => handleRuleStyleUpdate(activeRule.id, { playEffect: e.target.checked ? { color: 'Red', temp: false } : undefined })}
                                  className="settings-checkbox-green" 
                                />
                                Змінити промінь світла
                              </label>
                            </div>
                            {activeRule.style.playEffect && (
                              <div className="settings-preview-card" style={{ marginTop: '12px' }}>
                                <div className="settings-preview-controls">
                                  <div className="settings-control-row">
                                    <span className="settings-control-label">Колір</span>
                                    <select 
                                      value={activeRule.style.playEffect.color} 
                                      onChange={(e) => handleRuleStyleUpdate(activeRule.id, { playEffect: { ...activeRule.style.playEffect!, color: e.target.value as EffectColor } })}
                                      className="settings-select"
                                    >
                                      {EFFECT_COLORS.map(c => <option key={c} value={c}>{EFFECT_COLOR_TRANSLATIONS[c]}</option>)}
                                    </select>
                                  </div>
                                  <div className="settings-control-row">
                                    <span className="settings-control-label">Стиль</span>
                                    <label className="settings-checkbox-label-small" style={{ margin: 0 }}>
                                      <input 
                                        type="checkbox" 
                                        checked={activeRule.style.playEffect.temp ?? false} 
                                        onChange={(e) => handleRuleStyleUpdate(activeRule.id, { playEffect: { ...activeRule.style.playEffect!, temp: e.target.checked } })}
                                        className="settings-checkbox"
                                      />
                                      Зникаючий
                                    </label>
                                  </div>
                                </div>
                                <div className="settings-preview-box">
                                  <PoeBeamIcon color={activeRule.style.playEffect.color} />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Звук сповіщення */}
                          <div className="settings-block" style={{ backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' }}>
                            <div className="settings-row-between">
                              <label className="settings-checkbox-label" style={{ fontSize: '14px', color: (activeRule.style.alertSound || activeRule.style.customSound) ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
                                <input 
                                  type="checkbox" 
                                  checked={!!(activeRule.style.alertSound || activeRule.style.customSound)} 
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      handleRuleStyleUpdate(activeRule.id, { alertSound: { id: 1, volume: 300 }, customSound: undefined });
                                      setRuleSoundMode('builtin');
                                    } else {
                                      handleRuleStyleUpdate(activeRule.id, { alertSound: undefined, customSound: undefined });
                                    }
                                  }}
                                  className="settings-checkbox-green" 
                                />
                                Змінити звук сповіщення
                              </label>
                            </div>
                            
                            {(activeRule.style.alertSound || activeRule.style.customSound) && (
                              <div className="settings-sound-group" style={{ marginTop: '12px' }}>
                                <div className="settings-sound-mode-toggle">
                                  <button 
                                    type="button" 
                                    className={`settings-sound-mode-btn ${ruleSoundMode === 'builtin' ? 'settings-sound-mode-btn-active' : ''}`}
                                    onClick={() => {
                                      setRuleSoundMode('builtin');
                                      handleRuleStyleUpdate(activeRule.id, { alertSound: { id: 1, volume: 300 }, customSound: undefined });
                                    }}
                                  >
                                    Вбудований (1-16)
                                  </button>
                                  <button 
                                    type="button" 
                                    className={`settings-sound-mode-btn ${ruleSoundMode === 'custom' ? 'settings-sound-mode-btn-active' : ''}`}
                                    onClick={() => {
                                      setRuleSoundMode('custom');
                                      handleRuleStyleUpdate(activeRule.id, { customSound: { soundFile: 'sound.mp3', volume: 300, optional: false }, alertSound: undefined });
                                    }}
                                  >
                                    Кастомний (.mp3)
                                  </button>
                                </div>

                                {ruleSoundMode === 'builtin' && activeRule.style.alertSound && (
                                  <>
                                    <div className="settings-sound-row">
                                      <span className="settings-sound-label">Звук №:</span>
                                      <input 
                                        ref={soundInputRef}
                                        type="number" min="1" max="16" 
                                        value={activeRule.style.alertSound.id} 
                                        onChange={(e) => handleRuleStyleUpdate(activeRule.id, { alertSound: { ...activeRule.style.alertSound!, id: Math.max(1, Math.min(16, Number(e.target.value))) } })}
                                        className="settings-select settings-sound-input"
                                      />
                                      <button 
                                        type="button"
                                        onClick={() => soundService.playAlertSound(activeRule.style.alertSound!.id, activeRule.style.alertSound!.volume)}
                                        className="settings-select settings-sound-btn"
                                      >
                                        🔊 Тест
                                      </button>
                                    </div>
                                    <div className="settings-sound-row">
                                      <span className="settings-sound-label">Гучність:</span>
                                      <input 
                                        type="range" min="0" max="300" 
                                        value={activeRule.style.alertSound.volume} 
                                        onChange={(e) => handleRuleStyleUpdate(activeRule.id, { alertSound: { ...activeRule.style.alertSound!, volume: Number(e.target.value) } })}
                                        className="settings-range-flex"
                                      />
                                      <span className="settings-value-display" style={{ width: '35px' }}>{activeRule.style.alertSound.volume}</span>
                                    </div>
                                  </>
                                )}

                                {ruleSoundMode === 'custom' && activeRule.style.customSound && (
                                  <>
                                    <div className="settings-sound-row">
                                      <input 
                                        type="file" ref={fileInputRef} accept=".mp3,.wav,.ogg,audio/*" style={{ display: 'none' }} 
                                        onChange={handleFileUpload} 
                                      />
                                      <button type="button" onClick={() => fileInputRef.current?.click()} className="settings-select settings-sound-btn">
                                        📁 Обрати файл
                                      </button>
                                      <span className="settings-file-name" title={activeRule.style.customSound.soundFile}>
                                        {activeRule.style.customSound.soundFile}
                                      </span>
                                      <button 
                                        type="button"
                                        onClick={() => {
                                          const dataUrl = activeRule.style.customSound?.soundDataUrl || ruleCustomSoundFileCache[activeRule.style.customSound?.soundFile || ''];
                                          if (dataUrl) soundService.playCustomSound(dataUrl, activeRule.style.customSound!.volume);
                                        }}
                                        className="settings-select settings-sound-btn"
                                      >
                                        🔊 Тест
                                      </button>
                                    </div>
                                    <div className="settings-sound-row">
                                      <span className="settings-sound-label">Гучність:</span>
                                      <input 
                                        type="range" min="0" max="300" 
                                        value={activeRule.style.customSound.volume} 
                                        onChange={(e) => handleRuleStyleUpdate(activeRule.id, { customSound: { ...activeRule.style.customSound!, volume: Number(e.target.value) } })}
                                        className="settings-range-flex"
                                      />
                                      <span className="settings-value-display" style={{ width: '35px' }}>{activeRule.style.customSound.volume}</span>
                                    </div>
                                    <div className="settings-sub-row" style={{ borderTop: 'none', paddingTop: 0 }}>
                                      <input 
                                        id="rule-optional-sound-checkbox" type="checkbox" 
                                        checked={activeRule.style.customSound.optional ?? false} 
                                        onChange={(e) => handleRuleStyleUpdate(activeRule.id, { customSound: { ...activeRule.style.customSound!, optional: e.target.checked } })}
                                        className="settings-checkbox-sub"
                                      />
                                      <label htmlFor="rule-optional-sound-checkbox" style={{ fontSize: '13px', color: '#b0b0b0', cursor: 'pointer' }}>Опціональний</label>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Звук падіння */}
                          <div className="settings-block" style={{ backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' }}>
                            <div className="settings-row-between">
                              <label className="settings-checkbox-label" style={{ fontSize: '14px', color: activeRule.style.enableDropSound !== undefined ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
                                <input 
                                  type="checkbox" 
                                  checked={activeRule.style.enableDropSound !== undefined} 
                                  onChange={(e) => handleRuleStyleUpdate(activeRule.id, { enableDropSound: e.target.checked ? true : undefined })}
                                  className="settings-checkbox-green" 
                                />
                                Змінити налаштування звуку падіння
                              </label>
                            </div>
                            {activeRule.style.enableDropSound !== undefined && (
                              <div style={{ marginTop: '12px', paddingLeft: '28px' }}>
                                <label className="settings-checkbox-label" style={{ fontSize: '14px', margin: 0, cursor: 'pointer' }}>
                                  <input 
                                    type="checkbox" 
                                    checked={activeRule.style.enableDropSound} 
                                    onChange={(e) => handleRuleStyleUpdate(activeRule.id, { enableDropSound: e.target.checked })}
                                    className="settings-checkbox-green" 
                                  />
                                  Увімкнути стандартний звук падіння
                                </label>
                              </div>
                            )}
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}
              
            </div>
          )}
        </>
      ) : (
        /* EMPTY STATE */
        <div className="rule-empty-state">
          <div className="rule-empty-icon">📋</div>
          <div>Немає жодного правила для <b>{selectedItem}</b>.</div>
          <div style={{ fontSize: '12px' }}>Створіть правило, щоб налаштувати дроп за рівнем локації чи розміром стаку.</div>
        </div>
      )}

    </div>
  );
};