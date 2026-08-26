import React, { useRef, useEffect, useState } from 'react';
import { useStore, Color, MinimapColor, MinimapShape, EffectColor } from '../../Store/useStore';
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
import { rgbToHex, hexToRgb, toRgbaString } from '../../utils/filterUtils';
import { soundService } from '../../utils/audioService';
import { RuleEditorPanel } from './RuleEditorPanel';
import './SettingsTab.css';

// ГЛОБАЛЬНИЙ КЕШ
const customSoundFileCache: Record<string, string> = {};
const previousSoundSettings: Record<string, { custom?: any; builtin?: any }> = {};

const ColorPickerBlock = ({ 
  label, 
  color, 
  onChange 
}: { 
  label: string; 
  color?: Color; 
  onChange: (newColor: Color) => void 
}) => {
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 };
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { r, g, b } = hexToRgb(e.target.value);
    onChange({ r, g, b, a: safeColor.a });
  };

  const handleAlphaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...safeColor, a: Number(e.target.value) });
  };

  return (
    <div className="settings-block">
      <div className="settings-block-title">{label}</div>
      <div className="settings-flex-row">
        <input 
          type="color" 
          value={hexColor} 
          onChange={handleHexChange} 
          className="settings-color-input" 
        />
        <div className="settings-alpha-row">
          <span className="settings-alpha-label">Прозорість</span>
          <input 
            type="range" 
            min="0" 
            max="255" 
            value={safeColor.a ?? 255} 
            onChange={handleAlphaChange} 
            className="settings-range-flex" 
          />
          <span className="settings-value-display">{safeColor.a ?? 255}</span>
        </div>
      </div>
    </div>
  );
};

export const SettingsTab: React.FC = () => {
  const { selectedItem, styles, updateItemStyle, resetItemStyle, isAdvancedOpen, setIsAdvancedOpen } = useStore();
  const currentStyle = selectedItem ? (styles[selectedItem] ?? {}) : {};
  const soundInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [soundMode, setSoundMode] = useState<'builtin' | 'custom'>(
    currentStyle.customSound ? 'custom' : 'builtin'
  );

  useEffect(() => {
    if (currentStyle.customSound) {
      setSoundMode('custom');
    } else {
      setSoundMode('builtin');
    }
  }, [selectedItem]);

  useEffect(() => {
    if (!selectedItem) return;
    if (currentStyle.customSound) {
      previousSoundSettings[selectedItem] = { ...previousSoundSettings[selectedItem], custom: currentStyle.customSound };
    }
    if (currentStyle.alertSound) {
      previousSoundSettings[selectedItem] = { ...previousSoundSettings[selectedItem], builtin: currentStyle.alertSound };
    }
  }, [selectedItem, currentStyle.customSound, currentStyle.alertSound]);

  useEffect(() => {
    const el = soundInputRef.current;
    if (!el || !currentStyle.alertSound || !selectedItem || soundMode !== 'builtin') return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1 : -1;
      const currentId = currentStyle.alertSound?.id ?? 1;
      const newId = Math.max(1, Math.min(16, currentId + delta));
      updateItemStyle(selectedItem, {
        alertSound: { ...currentStyle.alertSound!, id: newId }
      });
    };

    el.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheelNative);
    };
  }, [selectedItem, currentStyle.alertSound?.id, currentStyle.alertSound?.volume, soundMode, updateItemStyle]);

  if (!selectedItem) {
    return <p className="settings-placeholder">Оберіть предмет у лівій панелі.</p>;
  }

  const handleReset = () => {
    const confirm = window.confirm(`Скинути всі налаштування та правила для "${selectedItem}" до стандартних?`);
    if (confirm) {
      resetItemStyle(selectedItem);
    }
  };

  const hasAnySound = !!(currentStyle.alertSound || currentStyle.customSound);

  const handleSoundCheckbox = (enabled: boolean) => {
    if (!enabled) {
      updateItemStyle(selectedItem, { alertSound: undefined, customSound: undefined });
    } else {
      if (soundMode === 'builtin') {
        updateItemStyle(selectedItem, { 
          alertSound: previousSoundSettings[selectedItem]?.builtin || { id: 1, volume: 300 }, 
          customSound: undefined 
        });
      } else {
        const fallbackCustom = previousSoundSettings[selectedItem]?.custom || { soundFile: 'sound.mp3', volume: 300, optional: false };
        if (!fallbackCustom.soundDataUrl && customSoundFileCache[fallbackCustom.soundFile]) {
          fallbackCustom.soundDataUrl = customSoundFileCache[fallbackCustom.soundFile];
        }
        updateItemStyle(selectedItem, {
          customSound: fallbackCustom,
          alertSound: undefined
        });
      }
    }
  };

  const handleModeSwitch = (mode: 'builtin' | 'custom') => {
    setSoundMode(mode);
    if (!hasAnySound) return;

    if (mode === 'builtin') {
      const vol = currentStyle.customSound?.volume ?? 300;
      updateItemStyle(selectedItem, {
        alertSound: previousSoundSettings[selectedItem]?.builtin || { id: 1, volume: vol },
        customSound: undefined
      });
    } else {
      const vol = currentStyle.alertSound?.volume ?? 300;
      const fallbackCustom = previousSoundSettings[selectedItem]?.custom || { soundFile: 'sound.mp3', volume: vol, optional: false };
      
      if (!fallbackCustom.soundDataUrl && fallbackCustom.soundFile && customSoundFileCache[fallbackCustom.soundFile]) {
        fallbackCustom.soundDataUrl = customSoundFileCache[fallbackCustom.soundFile];
      }

      updateItemStyle(selectedItem, {
        customSound: fallbackCustom,
        alertSound: undefined
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedItem) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      customSoundFileCache[file.name] = dataUrl;

      const updatedCustomSound = {
        soundFile: file.name,
        soundDataUrl: dataUrl,
        volume: currentStyle.customSound?.volume ?? 300,
        optional: currentStyle.customSound?.optional ?? false
      };

      previousSoundSettings[selectedItem] = {
        ...previousSoundSettings[selectedItem],
        custom: updatedCustomSound
      };

      updateItemStyle(selectedItem, {
        customSound: updatedCustomSound,
        alertSound: undefined
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleColorUpdate = (type: 'textColor' | 'backgroundColor' | 'borderColor', newColor: Color) => {
    updateItemStyle(selectedItem, { [type]: newColor });
  };

  return (
    <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', width: '100%' }}>
      
      {/* ЛІВА КОЛОНКА (Основні налаштування предмета) З ПЛАВНОЮ АНІМАЦІЄЮ */}
      <div style={{ 
        width: isAdvancedOpen ? '450px' : '100%', 
        flexShrink: 0,
        transition: 'width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
        overflow: 'hidden'
      }}>
        
        {/* ШАПКА ВКЛАДКИ З НАЗВОЮ ТА КНОПКОЮ СКИДАННЯ */}
        <div className="settings-top-header">
          <div className="settings-header-title">
            Налаштування: <strong className="settings-header-highlight">{selectedItem}</strong>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="settings-reset-btn"
            title="Скинути всі кольори, звуки, ефекти та правила цього предмета до початкових"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="13" 
              height="13" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Скинути до дефолту
          </button>
        </div>
        
        {/* Відображення предмета */}
        <div className="settings-block settings-row-between">
          <div>
            <span className={`settings-status-text ${currentStyle.hidden ? 'settings-status-hidden' : 'settings-status-visible'}`}>
              {currentStyle.hidden ? '🙈 Сховано' : '👁️ Показувати'}
            </span>
            <div className="settings-description">
              {currentStyle.hidden ? 'Предмет буде невидимим на землі' : 'Предмет відображатиметься при випадінні'}
            </div>
          </div>
          <label className="settings-checkbox-label">
            <input 
              type="checkbox" 
              checked={!currentStyle.hidden} 
              onChange={(e) => updateItemStyle(selectedItem, { hidden: !e.target.checked })} 
              className="settings-checkbox-green"
            />
            Показувати
          </label>
        </div>

        {/* ВІКОНЦЕ ПОПЕРЕДНЬОГО ПЕРЕГЛЯДУ */}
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

        {/* Розмір шрифту */}
        <div className="settings-block">
          <div className="settings-block-title">Розмір шрифту: {currentStyle.fontSize ?? 32}</div>
          <input 
            type="range" 
            min="18" 
            max="45" 
            value={currentStyle.fontSize ?? 32} 
            onChange={(e) => updateItemStyle(selectedItem, { fontSize: Number(e.target.value) })} 
            className="settings-range-full" 
          />
        </div>
        
        {/* Кольори */}
        <ColorPickerBlock label="Колір тексту" color={currentStyle.textColor} onChange={(c) => handleColorUpdate('textColor', c)} />
        <ColorPickerBlock label="Колір фону" color={currentStyle.backgroundColor} onChange={(c) => handleColorUpdate('backgroundColor', c)} />
        <ColorPickerBlock label="Колір рамки" color={currentStyle.borderColor} onChange={(c) => handleColorUpdate('borderColor', c)} />

        {/* Іконка на міні-карті */}
        <div className="settings-block">
          <div className="settings-row-between settings-block-title" style={{ marginBottom: 0 }}>
            <span>Іконка на міні-карті</span>
            <input 
              type="checkbox" 
              checked={!!currentStyle.minimapIcon} 
              onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: e.target.checked ? { size: 0, color: 'Red', shape: 'Star' } : undefined })}
              className="settings-checkbox"
            />
          </div>
          {currentStyle.minimapIcon && (
            <div className="settings-preview-card">
              <div className="settings-preview-controls">
                
                <div className="settings-control-row">
                  <span className="settings-control-label">Розмір</span>
                  <select 
                    value={currentStyle.minimapIcon.size} 
                    onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, size: Number(e.target.value) as 0 | 1 | 2 } })}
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
                    value={currentStyle.minimapIcon.color} 
                    onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, color: e.target.value as MinimapColor } })}
                    className="settings-select"
                  >
                    {MINIMAP_COLORS.map(c => <option key={c} value={c}>{ICON_COLOR_TRANSLATIONS[c]}</option>)}
                  </select>
                </div>

                <div className="settings-control-row">
                  <span className="settings-control-label">Форма</span>
                  <select 
                    value={currentStyle.minimapIcon.shape} 
                    onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, shape: e.target.value as MinimapShape } })}
                    className="settings-select"
                  >
                    {MINIMAP_SHAPES.map(s => <option key={s} value={s}>{SHAPE_TRANSLATIONS[s]}</option>)}
                  </select>
                </div>

              </div>
              <div className="settings-preview-box">
                <PoeMinimapIcon 
                  shape={currentStyle.minimapIcon.shape} 
                  color={currentStyle.minimapIcon.color} 
                  size={currentStyle.minimapIcon.size} 
                />
              </div>
            </div>
          )}
        </div>

        {/* Промінь світла */}
        <div className="settings-block">
          <div className="settings-row-between settings-block-title" style={{ marginBottom: 0 }}>
            <span>Промінь світла</span>
            <input 
              type="checkbox" 
              checked={!!currentStyle.playEffect} 
              onChange={(e) => updateItemStyle(selectedItem, { playEffect: e.target.checked ? { color: 'Red', temp: false } : undefined })}
              className="settings-checkbox"
            />
          </div>
          {currentStyle.playEffect && (
            <div className="settings-preview-card">
              <div className="settings-preview-controls">
                
                <div className="settings-control-row">
                  <span className="settings-control-label">Колір</span>
                  <select 
                    value={currentStyle.playEffect.color} 
                    onChange={(e) => updateItemStyle(selectedItem, { playEffect: { ...currentStyle.playEffect!, color: e.target.value as EffectColor } })}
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
                      checked={currentStyle.playEffect.temp ?? false} 
                      onChange={(e) => updateItemStyle(selectedItem, { playEffect: { ...currentStyle.playEffect!, temp: e.target.checked } })}
                      className="settings-checkbox"
                    />
                    Зникаючий
                  </label>
                </div>

              </div>
              <div className="settings-preview-box">
                <PoeBeamIcon color={currentStyle.playEffect.color} />
              </div>
            </div>
          )}
        </div>

        {/* Звук сповіщення */}
        <div className="settings-block">
          <div className="settings-row-between settings-block-title" style={{ marginBottom: 0 }}>
            <span>Звук сповіщення</span>
            <input 
              type="checkbox" 
              checked={hasAnySound} 
              onChange={(e) => handleSoundCheckbox(e.target.checked)}
              className="settings-checkbox"
            />
          </div>

          {hasAnySound && (
            <div className="settings-sound-group">
              <div className="settings-sound-mode-toggle">
                <button 
                  type="button" 
                  className={`settings-sound-mode-btn ${soundMode === 'builtin' ? 'settings-sound-mode-btn-active' : ''}`}
                  onClick={() => handleModeSwitch('builtin')}
                >
                  Вбудований (1-16)
                </button>
                <button 
                  type="button" 
                  className={`settings-sound-mode-btn ${soundMode === 'custom' ? 'settings-sound-mode-btn-active' : ''}`}
                  onClick={() => handleModeSwitch('custom')}
                >
                  Кастомний (.mp3)
                </button>
              </div>

              {/* Вбудований звук */}
              {soundMode === 'builtin' && currentStyle.alertSound && (
                <>
                  <div className="settings-sound-row">
                    <span className="settings-sound-label">Звук №:</span>
                    <input 
                      ref={soundInputRef}
                      type="number" 
                      min="1" 
                      max="16" 
                      value={currentStyle.alertSound.id} 
                      onChange={(e) => updateItemStyle(selectedItem, { alertSound: { ...currentStyle.alertSound!, id: Math.max(1, Math.min(16, Number(e.target.value))) } })}
                      className="settings-select settings-sound-input"
                    />
                    <button 
                      type="button"
                      onClick={() => soundService.playAlertSound(currentStyle.alertSound!.id, currentStyle.alertSound!.volume)}
                      className="settings-select settings-sound-btn"
                      title="Прослухати звук"
                    >
                      🔊 Тест
                    </button>
                  </div>

                  <div className="settings-sound-row">
                    <span className="settings-sound-label">Гучність:</span>
                    <input 
                      type="range" 
                      min="0" 
                      max="300" 
                      value={currentStyle.alertSound.volume} 
                      onChange={(e) => updateItemStyle(selectedItem, { alertSound: { ...currentStyle.alertSound!, volume: Number(e.target.value) } })}
                      className="settings-range-flex"
                    />
                    <span className="settings-value-display" style={{ width: '35px' }}>{currentStyle.alertSound.volume}</span>
                  </div>
                </>
              )}

              {/* Кастомний звук */}
              {soundMode === 'custom' && currentStyle.customSound && (
                <>
                  <div className="settings-sound-row">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      accept=".mp3,.wav,.ogg,audio/*" 
                      style={{ display: 'none' }} 
                      onChange={handleFileUpload} 
                    />
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="settings-select settings-sound-btn"
                    >
                      📁 Обрати файл
                    </button>
                    <span className="settings-file-name" title={currentStyle.customSound.soundFile}>
                      {currentStyle.customSound.soundFile}
                    </span>
                    <button 
                      type="button"
                      onClick={() => {
                        const dataUrl = currentStyle.customSound?.soundDataUrl || customSoundFileCache[currentStyle.customSound?.soundFile || ''];
                        if (dataUrl) {
                          soundService.playCustomSound(dataUrl, currentStyle.customSound!.volume);
                        } else {
                          alert(`Файл "${currentStyle.customSound?.soundFile}" не завантажено в пам'ять додатка.\n\nЗ міркувань безпеки браузер не має доступу до ваших дисків. Будь ласка, натисніть "📁 Обрати файл" і вкажіть його ще раз, щоб прослухати.`);
                        }
                      }}
                      className="settings-select settings-sound-btn"
                      title="Прослухати обраний файл"
                    >
                      🔊 Тест
                    </button>
                  </div>

                  <div className="settings-sound-row">
                    <span className="settings-sound-label">Гучність:</span>
                    <input 
                      type="range" 
                      min="0" 
                      max="300" 
                      value={currentStyle.customSound.volume} 
                      onChange={(e) => updateItemStyle(selectedItem, { customSound: { ...currentStyle.customSound!, volume: Number(e.target.value) } })}
                      className="settings-range-flex"
                    />
                    <span className="settings-value-display" style={{ width: '35px' }}>{currentStyle.customSound.volume}</span>
                  </div>

                  <div className="settings-sub-row" style={{ borderTop: 'none', paddingTop: 0 }}>
                    <input 
                      id="optional-sound-checkbox"
                      type="checkbox" 
                      checked={currentStyle.customSound.optional ?? false} 
                      onChange={(e) => updateItemStyle(selectedItem, { customSound: { ...currentStyle.customSound!, optional: e.target.checked } })}
                      className="settings-checkbox-sub"
                    />
                    <label htmlFor="optional-sound-checkbox" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                      <span style={{ fontSize: '13px', color: '#b0b0b0' }}>Опціональний</span>
                      <div className="settings-tooltip-container">
                        <span className="settings-tooltip-icon">?</span>
                        <div className="settings-tooltip-text">
                          Якщо увімкнено (CustomAlertSoundOptional), гра не видаватиме помилку завантаження фільтра, якщо вказаний аудіофайл відсутній у папці з фільтрами. Корисно при передачі фільтра іншим гравцям.
                        </div>
                      </div>
                    </label>
                  </div>
                </>
              )}

              {/* Звук падіння */}
              <div className="settings-sub-row">
                <input 
                  id="drop-sound-checkbox"
                  type="checkbox" 
                  checked={currentStyle.enableDropSound ?? true} 
                  onChange={(e) => updateItemStyle(selectedItem, { enableDropSound: e.target.checked })}
                  className="settings-checkbox-sub"
                />
                <label htmlFor="drop-sound-checkbox" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <span style={{ fontSize: '13px', color: '#b0b0b0' }}>Звук падіння</span>
                  <div className="settings-tooltip-container">
                    <span className="settings-tooltip-icon">?</span>
                    <div className="settings-tooltip-text">
                      Коли увімкнено, предмет зберігає свій стандартний звук падіння (металевий дзвін зброї, звук валюти тощо). Предмет може мати одночасно звук падіння та звук сповіщення.
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Додаткові правила (Кнопка включення Фокус-моду) */}
        {!isAdvancedOpen && (
          <div className="settings-block" style={{ marginTop: '16px' }}>
            <button 
              type="button" 
              onClick={() => setIsAdvancedOpen(true)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#1a1a1d',
                border: '1px solid #e5a93c',
                color: '#e5a93c',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#e5a93c';
                e.currentTarget.style.color = '#121215';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1a1a1d';
                e.currentTarget.style.color = '#e5a93c';
              }}
            >
              ⚙️ Налаштувати додаткові правила
            </button>
          </div>
        )}
      </div>

      {/* ПРАВА КОЛОНКА (Додаткові правила) */}
      {isAdvancedOpen && (
        <div style={{ flex: 1, minWidth: '400px' }}>
          <RuleEditorPanel />
        </div>
      )}

    </div>
  );
};