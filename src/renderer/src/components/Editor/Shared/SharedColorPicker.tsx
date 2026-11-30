import React, { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Color } from '../../../Store/useStore'
import { rgbToHex, hexToRgb } from '@renderer/utils/filterGenerator'

interface SharedColorPickerProps {
  label: string
  color?: Color
  onChange: (c: Color | undefined) => void
  onPreviewChange?: (c: Color) => void
  isOverrideMode?: boolean
}

export const SharedColorPicker: React.FC<SharedColorPickerProps> = ({
  label,
  color,
  onChange,
  onPreviewChange,
  isOverrideMode
}) => {
  const { t } = useTranslation()
  const isActive = isOverrideMode ? !!color : true
  const safeColor = color || { r: 255, g: 255, b: 255, a: 255 }
  const hexColor = rgbToHex(safeColor.r, safeColor.g, safeColor.b)
  const incomingAlpha = safeColor.a ?? 255

  const [localHex, setLocalHex] = useState(hexColor)
  const [prevHex, setPrevHex] = useState(hexColor)
  const [localAlpha, setLocalAlpha] = useState(incomingAlpha)
  const [prevAlpha, setPrevAlpha] = useState(incomingAlpha)

  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  if (hexColor !== prevHex) {
    setPrevHex(hexColor)
    setLocalHex(hexColor)
  }

  if (incomingAlpha !== prevAlpha) {
    setPrevAlpha(incomingAlpha)
    setLocalAlpha(incomingAlpha)
  }

  useEffect(() => {
    return () => {
      if (commitTimerRef.current) {
        clearTimeout(commitTimerRef.current)
      }
    }
  }, [])

  const commitColor = (hex: string, alpha: number): void => {
    if (commitTimerRef.current) {
      clearTimeout(commitTimerRef.current)
      commitTimerRef.current = null
    }
    const { r, g, b } = hexToRgb(hex)
    if (r !== safeColor.r || g !== safeColor.g || b !== safeColor.b || alpha !== safeColor.a) {
      onChange({ r, g, b, a: alpha })
    }
  }

  const handleAlphaCommit = (): void => {
    commitColor(localHex, localAlpha)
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
            value={localHex}
            onChange={(e) => {
              const nextHex = e.target.value
              setLocalHex(nextHex)
              const { r, g, b } = hexToRgb(nextHex)
              onPreviewChange?.({ r, g, b, a: localAlpha })

              if (commitTimerRef.current) {
                clearTimeout(commitTimerRef.current)
              }
              commitTimerRef.current = setTimeout(() => {
                commitTimerRef.current = null
                onChange({ r, g, b, a: localAlpha })
              }, 120)
            }}
            onBlur={(e) => commitColor(e.target.value, localAlpha)}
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
              onChange={(e) => {
                const nextAlpha = Number(e.target.value)
                setLocalAlpha(nextAlpha)
                const { r, g, b } = hexToRgb(localHex)
                onPreviewChange?.({ r, g, b, a: nextAlpha })
              }}
              onMouseUp={handleAlphaCommit}
              onTouchEnd={handleAlphaCommit}
              onKeyUp={handleAlphaCommit}
              className="compact-alpha-slider"
            />
            <span className="compact-alpha-val">{localAlpha}</span>
          </div>
        </div>
      )}
    </div>
  )
}
