import React from 'react'
import { useTranslation } from 'react-i18next'
import { MinimapColor, MinimapShape } from '../../../Store/useStore'
import {
  MINIMAP_COLORS,
  MINIMAP_SHAPES,
  ICON_COLOR_TRANSLATIONS,
  SHAPE_TRANSLATIONS
} from '../../../constants/filterConstants'
import { PoeMinimapIcon } from '../PoeMinimapIcon'

interface SharedMinimapEditorProps {
  label: string
  icon?: { size: 0 | 1 | 2; color: MinimapColor; shape: MinimapShape }
  onChange: (val: { size: 0 | 1 | 2; color: MinimapColor; shape: MinimapShape } | undefined) => void
  isOverrideMode?: boolean
}

export const SharedMinimapEditor: React.FC<SharedMinimapEditorProps> = ({
  label,
  icon,
  onChange,
  isOverrideMode
}) => {
  const { t } = useTranslation()
  const isActive = !!icon
  const containerStyle = isOverrideMode
    ? {
        backgroundColor: '#121215',
        padding: '12px',
        borderRadius: '6px',
        border: '1px solid #262626'
      }
    : {}

  return (
    <div className="settings-block" style={containerStyle}>
      <div className="settings-row-between" style={!isOverrideMode ? { marginBottom: 0 } : {}}>
        {isOverrideMode ? (
          <label
            className="settings-checkbox-label"
            style={{
              fontSize: '14px',
              color: isActive ? '#e5a93c' : '#ccc',
              margin: 0,
              width: '100%',
              cursor: 'pointer'
            }}
          >
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) =>
                onChange(e.target.checked ? { size: 0, color: 'Red', shape: 'Star' } : undefined)
              }
              className="settings-checkbox-green"
            />
            {label}
          </label>
        ) : (
          <>
            <span className="settings-block-title" style={{ marginBottom: 0 }}>
              {label}
            </span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) =>
                onChange(e.target.checked ? { size: 0, color: 'Red', shape: 'Star' } : undefined)
              }
              className="settings-checkbox"
            />
          </>
        )}
      </div>

      {isActive && icon && (
        <div className="settings-preview-card" style={isOverrideMode ? { marginTop: '12px' } : {}}>
          <div className="settings-preview-controls">
            <div className="settings-control-row">
              <span className="settings-control-label">{t('sharedMinimap.size')}</span>
              <select
                value={icon.size}
                onChange={(e) => onChange({ ...icon, size: Number(e.target.value) as 0 | 1 | 2 })}
                className="settings-select"
              >
                <option value={0}>{t('sharedMinimap.sizeLarge')}</option>
                <option value={1}>{t('sharedMinimap.sizeMedium')}</option>
                <option value={2}>{t('sharedMinimap.sizeSmall')}</option>
              </select>
            </div>
            <div className="settings-control-row">
              <span className="settings-control-label">{t('sharedMinimap.color')}</span>
              <select
                value={icon.color}
                onChange={(e) => onChange({ ...icon, color: e.target.value as MinimapColor })}
                className="settings-select"
              >
                {MINIMAP_COLORS.map((c) => (
                  <option key={c} value={c}>
                    {ICON_COLOR_TRANSLATIONS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="settings-control-row">
              <span className="settings-control-label">{t('sharedMinimap.shape')}</span>
              <select
                value={icon.shape}
                onChange={(e) => onChange({ ...icon, shape: e.target.value as MinimapShape })}
                className="settings-select"
              >
                {MINIMAP_SHAPES.map((s) => (
                  <option key={s} value={s}>
                    {SHAPE_TRANSLATIONS[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="settings-preview-box">
            <PoeMinimapIcon shape={icon.shape} color={icon.color} size={icon.size} />
          </div>
        </div>
      )}
    </div>
  )
}
