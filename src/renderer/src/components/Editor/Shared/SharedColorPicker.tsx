import React from 'react';
import { Color } from '../../../Store/useStore';
import { rgbToHex, hexToRgb } from '@renderer/utils/filterGenerator';

interface SharedColorPickerProps {
  label: string;
  color?: Color;
  onChange: (c: Color | undefined) => void;
  isOverrideMode?: boolean;
}

export const SharedColorPicker: React.FC<SharedColorPickerProps> = ({ 
  label, 
  color, 
  onChange, 
  isOverrideMode 
}) => {
  const isActive = isOverrideMode ? !!color : true;
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 };
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b);

  return (
    <div className={`compact-color-card ${!isActive ? 'inactive' : ''}`}>
      <div className="compact-color-card-header">
        {isOverrideMode ? (
          <label className="settings-checkbox-label" style={{ margin: 0, fontSize: '12px', color: isActive ? '#e5a93c' : '#888' }}>
            <input 
              type="checkbox" 
              checked={isActive} 
              onChange={(e) => e.target.checked ? onChange(safeColor) : onChange(undefined)} 
              className="settings-checkbox-green" 
            />
            {label}
          </label>
        ) : (
          <span className="compact-color-card-title">{label}</span>
        )}
      </div>

      {isActive && (
        <div className="compact-color-card-body">
          <input 
            type="color" 
            value={hexColor} 
            onChange={(e) => {
              const { r, g, b } = hexToRgb(e.target.value);
              onChange({ r, g, b, a: safeColor.a });
            }} 
            className="compact-color-input" 
            title="Обрати колір"
          />

          <div className="compact-alpha-group" title="Прозорість (0-255)">
  <span className="compact-alpha-icon">α</span>
  <input 
    type="range" 
    min="0" 
    max="255" 
    value={safeColor.a ?? 255} 
    onChange={(e) => onChange({ ...safeColor, a: Number(e.target.value) })} 
    className="compact-alpha-slider" 
  />
  <span className="compact-alpha-val">
    {safeColor.a ?? 255}
  </span>
</div>
        </div>
      )}
    </div>
  );
};