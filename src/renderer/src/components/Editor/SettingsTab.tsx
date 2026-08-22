import React from 'react';
import { useStore, Color, MinimapColor, MinimapShape, EffectColor } from '../../Store/useStore';
import { PoeMinimapIcon } from './PoeMinimapIcon';
import { 
  ICON_COLOR_TRANSLATIONS, 
  EFFECT_COLOR_TRANSLATIONS, 
  SHAPE_TRANSLATIONS, 
  MINIMAP_COLORS, 
  MINIMAP_SHAPES, 
  EFFECT_COLORS 
} from '../../constants/filterConstants';
import { rgbToHex, hexToRgb, toRgbaString } from '../../utils/filterUtils';
import './SettingsTab.css'; // Підключаємо стилі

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
  const { selectedItem, styles, updateItemStyle } = useStore();
  const currentStyle = selectedItem ? (styles[selectedItem] ?? {}) : {};

  if (!selectedItem) {
    return <p className="settings-placeholder">Оберіть предмет у лівій панелі.</p>;
  }

  const handleColorUpdate = (type: 'textColor' | 'backgroundColor' | 'borderColor', newColor: Color) => {
    updateItemStyle(selectedItem, { [type]: newColor });
  };

  return (
    <div>
      <h3 className="settings-header">
        Редагування: <span className="settings-header-highlight">{selectedItem}</span>
      </h3>
      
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

      {/* ВІКОНЦЕ ПОПЕРЕДНЬОГО ПЕРЕГЛЯДУ (Інлайн стилі залишаються, бо вони динамічні) */}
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
          <>
            <div className="settings-select-group">
              <select 
                value={currentStyle.minimapIcon.size} 
                onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, size: Number(e.target.value) as 0 | 1 | 2 } })}
                className="settings-select"
              >
                <option value={0}>Велика</option>
                <option value={1}>Середня</option>
                <option value={2}>Мала</option>
              </select>
              <select 
                value={currentStyle.minimapIcon.color} 
                onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, color: e.target.value as MinimapColor } })}
                className="settings-select"
              >
                {MINIMAP_COLORS.map(c => <option key={c} value={c}>{ICON_COLOR_TRANSLATIONS[c]}</option>)}
              </select>
              <select 
                value={currentStyle.minimapIcon.shape} 
                onChange={(e) => updateItemStyle(selectedItem, { minimapIcon: { ...currentStyle.minimapIcon!, shape: e.target.value as MinimapShape } })}
                className="settings-select"
              >
                {MINIMAP_SHAPES.map(s => <option key={s} value={s}>{SHAPE_TRANSLATIONS[s]}</option>)}
              </select>
            </div>
            <div className="settings-icon-preview">
              <PoeMinimapIcon 
                shape={currentStyle.minimapIcon.shape} 
                color={currentStyle.minimapIcon.color} 
                size={currentStyle.minimapIcon.size} 
              />
            </div>
          </>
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
          <div className="settings-effect-row">
            <select 
              value={currentStyle.playEffect.color} 
              onChange={(e) => updateItemStyle(selectedItem, { playEffect: { ...currentStyle.playEffect!, color: e.target.value as EffectColor } })}
              className="settings-select"
            >
              {EFFECT_COLORS.map(c => <option key={c} value={c}>{EFFECT_COLOR_TRANSLATIONS[c]}</option>)}
            </select>
            <label className="settings-checkbox-label-small">
              <input 
                type="checkbox" 
                checked={currentStyle.playEffect.temp ?? false} 
                onChange={(e) => updateItemStyle(selectedItem, { playEffect: { ...currentStyle.playEffect!, temp: e.target.checked } })}
                className="settings-checkbox"
              />
              Зникаючий
            </label>
          </div>
        )}
      </div>

      {/* Звукове сповіщення */}
      <div className="settings-block">
        <div className="settings-row-between settings-block-title" style={{ marginBottom: 0 }}>
          <span>Звук гри</span>
          <input 
            type="checkbox" 
            checked={!!currentStyle.alertSound} 
            onChange={(e) => updateItemStyle(selectedItem, { alertSound: e.target.checked ? { id: 1, volume: 300 } : undefined })}
            className="settings-checkbox"
          />
        </div>
        {currentStyle.alertSound && (
          <div className="settings-sound-group">
            <div className="settings-sound-row">
              <span className="settings-sound-label">Звук №:</span>
              <input 
                type="number" min="1" max="16" 
                value={currentStyle.alertSound.id} 
                onChange={(e) => updateItemStyle(selectedItem, { alertSound: { ...currentStyle.alertSound!, id: Math.max(1, Math.min(16, Number(e.target.value))) } })}
                className="settings-select settings-sound-input"
              />
            </div>
            <div className="settings-sound-row">
              <span className="settings-sound-label">Гучність:</span>
              <input 
                type="range" min="0" max="300" 
                value={currentStyle.alertSound.volume} 
                onChange={(e) => updateItemStyle(selectedItem, { alertSound: { ...currentStyle.alertSound!, volume: Number(e.target.value) } })}
                className="settings-range-flex"
              />
              <span className="settings-value-display" style={{ width: '35px' }}>{currentStyle.alertSound.volume}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};