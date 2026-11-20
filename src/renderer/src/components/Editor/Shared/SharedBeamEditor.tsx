import React from 'react'
import { useTranslation } from 'react-i18next'
import { EffectColor } from '../../../Store/useStore'
import { EFFECT_COLORS, EFFECT_COLOR_TRANSLATIONS } from '../../../constants/filterConstants'
import { PoeBeamIcon } from '../PoeBeamIcon'

interface SharedBeamEditorProps {
  label: string
  beam?: { color: EffectColor; temp?: boolean }
  onChange: (val: { color: EffectColor; temp?: boolean } | undefined) => void
  isOverrideMode?: boolean
}

export const SharedBeamEditor: React.FC<SharedBeamEditorProps> = ({
  label,
  beam,
  onChange,
  isOverrideMode
}) => {
  const { t } = useTranslation()
  const isActive = !!beam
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
                onChange(e.target.checked ? { color: 'Red', temp: false } : undefined)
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
                onChange(e.target.checked ? { color: 'Red', temp: false } : undefined)
              }
              className="settings-checkbox"
            />
          </>
        )}
      </div>

      {isActive && beam && (
        <div className="settings-preview-card" style={isOverrideMode ? { marginTop: '12px' } : {}}>
          <div className="settings-preview-controls">
            <div className="settings-control-row">
              <span className="settings-control-label">{t('sharedBeam.color')}</span>
              <select
                value={beam.color}
                onChange={(e) => onChange({ ...beam, color: e.target.value as EffectColor })}
                className="settings-select"
              >
                {EFFECT_COLORS.map((c) => (
                  <option key={c} value={c}>
                    {EFFECT_COLOR_TRANSLATIONS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="settings-control-row">
              <span className="settings-control-label">{t('sharedBeam.style')}</span>
              <label className="settings-checkbox-label-small" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={beam.temp ?? false}
                  onChange={(e) => onChange({ ...beam, temp: e.target.checked })}
                  className="settings-checkbox"
                />
                {t('sharedBeam.temp')}
              </label>
            </div>
          </div>
          <div className="settings-preview-box">
            <PoeBeamIcon color={beam.color} />
          </div>
        </div>
      )}
    </div>
  )
}
