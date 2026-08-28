
import React from 'react';
import { Color } from '../../../Store/useStore';
import { rgbToHex, hexToRgb } from '../../../utils/filterUtils';

interface SharedColorPickerProps {
  label: string;
  color?: Color;
  onChange: (c: Color | undefined) => void;
  isOverrideMode?: boolean;
}

export const SharedColorPicker: React.FC<SharedColorPickerProps> = ({ label, color, onChange, isOverrideMode }) => {
  const isActive = isOverrideMode ? !!color : true;
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 };
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b);

  const containerStyle = isOverrideMode 
    ? { backgroundColor: '#121215', padding: '12px', borderRadius: '6px', border: '1px solid #262626' } 
    : {};

  return (
    <div className="settings-block" style={containerStyle}>
      {isOverrideMode ? (
        <div className="settings-row-between">
          <label className="settings-checkbox-label" style={{ fontSize: '14px', color: isActive ? '#e5a93c' : '#ccc', margin: 0, width: '100%', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={isActive} 
              onChange={(e) => e.target.checked ? onChange(safeColor) : onChange(undefined)} 
              className="settings-checkbox-green" 
            />
            {label}
          </label>
        </div>
      ) : (
        <div className="settings-block-title">{label}</div>
      )}
      
      {isActive && (
        <div className="settings-flex-row" style={{ marginTop: isOverrideMode ? '12px' : '0' }}>
          <input 
            type="color" 
            value={hexColor} 
            onChange={(e) => { const { r, g, b } = hexToRgb(e.target.value); onChange({ r, g, b, a: safeColor.a }); }} 
            className="settings-color-input" 
          />
          <div className="settings-alpha-row">
            <span className="settings-alpha-label">Прозорість</span>
            <input 
              type="range" min="0" max="255" 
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