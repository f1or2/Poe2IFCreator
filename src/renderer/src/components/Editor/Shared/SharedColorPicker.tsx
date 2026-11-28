import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Color } from '../../../Store/useStore'
import { rgbToHex, hexToRgb } from '@renderer/utils/filterGenerator'

interface SharedColorPickerProps {
  label: string
  color?: Color
  onChange: (c: Color | undefined) => void
  isOverrideMode?: boolean
}

export const SharedColorPicker: React.FC<SharedColorPickerProps> = ({
  label,
  color,
  onChange,
  isOverrideMode
}) => {
  const { t } = useTranslation()
  const isActive = isOverrideMode ? !!color : true
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 }
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b)
  const incomingAlpha = safeColor.a ?? 255

  // 1. ЛОКАЛЬНИЙ СТАН для повзунка прозорості
  const [localAlpha, setLocalAlpha] = useState(incomingAlpha)
  const [prevAlpha, setPrevAlpha] = useState(incomingAlpha)

  // Синхронізуємо локальний стан, якщо прозорість змінилася ззовні (наприклад, вибрали інший предмет)
  if (incomingAlpha !== prevAlpha) {
    setPrevAlpha(incomingAlpha)
    setLocalAlpha(incomingAlpha)
  }

  // Відправляємо значення в глобальний стор ТІЛЬКИ коли відпустили мишку
  const handleAlphaCommit = (): void => {
    if (localAlpha !== safeColor.a) {
      onChange({ ...safeColor, a: localAlpha })
    }
  }

  return (
    <div className={`compact-color-card ${!isActive ? 'inactive' : ''}`}>
      <div className="compact-color-card-header">
        {isOverrideMode ? (
          <label
            className="settings-checkbox-label"
            style={{ margin: 0, fontSize: '12px', color: isActive ? '#e5a93c' : '#888' }}
          >
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => (e.target.checked ? onChange(safeColor) : onChange(undefined))}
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
              const { r, g, b } = hexToRgb(e.target.value)
              onChange({ r, g, b, a: localAlpha })
            }}
            className="compact-color-input"
            title={t('sharedColorPicker.pickColorTooltip')}
          />

          <div className="compact-alpha-group" title={t('sharedColorPicker.alphaTooltip')}>
            <span className="compact-alpha-icon">α</span>
            <input
              type="range"
              min="0"
              max="255"
              value={localAlpha}
              onChange={(e) => setLocalAlpha(Number(e.target.value))} // Швидке оновлення (60 FPS)
              onMouseUp={handleAlphaCommit} // Збереження при відпусканні миші
              onTouchEnd={handleAlphaCommit} // Збереження на сенсорах
              onKeyUp={handleAlphaCommit} // Збереження при керуванні стрілками клавіатури
              className="compact-alpha-slider"
            />
            <span className="compact-alpha-val">{localAlpha}</span>
          </div>
        </div>
      )}
    </div>
  )
}
