import React, { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ItemStyle } from '../../../Store/useStore'
import { soundService } from '../../../utils/audioService'

interface AlertSoundConfig {
  id: number
  volume: number
}

interface CustomSoundConfig {
  soundFile: string
  soundDataUrl?: string
  volume: number
  optional?: boolean
}

const customSoundFileCache: Record<string, string> = {}
const previousSoundSettings: Record<
  string,
  { custom?: CustomSoundConfig; builtin?: AlertSoundConfig }
> = {}

interface SharedSoundEditorProps {
  alertSound?: AlertSoundConfig
  customSound?: CustomSoundConfig
  enableDropSound?: boolean
  onChange: (updates: Partial<ItemStyle>) => void
  isOverrideMode?: boolean
  itemKey: string
}

export const SharedSoundEditor: React.FC<SharedSoundEditorProps> = ({
  alertSound,
  customSound,
  enableDropSound,
  onChange,
  isOverrideMode,
  itemKey
}) => {
  const { t } = useTranslation()
  const soundInputRef = useRef<HTMLInputElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [soundMode, setSoundMode] = useState<'builtin' | 'custom'>(
    customSound ? 'custom' : 'builtin'
  )
  const [prevItemKey, setPrevItemKey] = useState(itemKey)

  if (itemKey !== prevItemKey) {
    setPrevItemKey(itemKey)
    setSoundMode(customSound ? 'custom' : 'builtin')
  }

  useEffect(() => {
    if (customSound)
      previousSoundSettings[itemKey] = { ...previousSoundSettings[itemKey], custom: customSound }
    if (alertSound)
      previousSoundSettings[itemKey] = { ...previousSoundSettings[itemKey], builtin: alertSound }
  }, [itemKey, customSound, alertSound])

  // Scroll listener for volume inputs
  useEffect(() => {
    const el = soundInputRef.current
    if (!el || !alertSound || soundMode !== 'builtin') return
    const handleWheelNative = (e: WheelEvent): void => {
      e.preventDefault()
      const delta = e.deltaY < 0 ? 1 : -1
      const currentId = alertSound.id ?? 1
      onChange({ alertSound: { ...alertSound, id: Math.max(1, Math.min(16, currentId + delta)) } })
    }
    el.addEventListener('wheel', handleWheelNative, { passive: false })
    return () => el.removeEventListener('wheel', handleWheelNative)
  }, [alertSound, soundMode, onChange])

  const hasAnySound = !!(alertSound || customSound)

  const handleSoundCheckbox = (enabled: boolean): void => {
    if (!enabled) {
      onChange({ alertSound: undefined, customSound: undefined })
    } else {
      if (soundMode === 'builtin') {
        onChange({
          alertSound: previousSoundSettings[itemKey]?.builtin || { id: 1, volume: 300 },
          customSound: undefined
        })
      } else {
        const fallbackCustom = previousSoundSettings[itemKey]?.custom || {
          soundFile: 'sound.mp3',
          volume: 300,
          optional: false
        }
        if (!fallbackCustom.soundDataUrl && customSoundFileCache[fallbackCustom.soundFile]) {
          fallbackCustom.soundDataUrl = customSoundFileCache[fallbackCustom.soundFile]
        }
        onChange({ customSound: fallbackCustom, alertSound: undefined })
      }
    }
  }

  const handleModeSwitch = (mode: 'builtin' | 'custom'): void => {
    setSoundMode(mode)
    if (!hasAnySound) return
    if (mode === 'builtin') {
      const vol = customSound?.volume ?? 300
      onChange({
        alertSound: previousSoundSettings[itemKey]?.builtin || { id: 1, volume: vol },
        customSound: undefined
      })
    } else {
      const vol = alertSound?.volume ?? 300
      const fallbackCustom = previousSoundSettings[itemKey]?.custom || {
        soundFile: 'sound.mp3',
        volume: vol,
        optional: false
      }
      if (
        !fallbackCustom.soundDataUrl &&
        fallbackCustom.soundFile &&
        customSoundFileCache[fallbackCustom.soundFile]
      ) {
        fallbackCustom.soundDataUrl = customSoundFileCache[fallbackCustom.soundFile]
      }
      onChange({ customSound: fallbackCustom, alertSound: undefined })
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      customSoundFileCache[file.name] = dataUrl
      const updatedCustomSound = {
        soundFile: file.name,
        soundDataUrl: dataUrl,
        volume: customSound?.volume ?? 300,
        optional: customSound?.optional ?? false
      }
      previousSoundSettings[itemKey] = {
        ...previousSoundSettings[itemKey],
        custom: updatedCustomSound
      }
      onChange({ customSound: updatedCustomSound, alertSound: undefined })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const blockStyle = isOverrideMode
    ? {
        backgroundColor: '#121215',
        padding: '12px',
        borderRadius: '6px',
        border: '1px solid #262626',
        marginBottom: '16px'
      }
    : { marginBottom: '16px' }

  return (
    <>
      <div className="settings-block" style={blockStyle}>
        <div className="settings-row-between" style={!isOverrideMode ? { marginBottom: 0 } : {}}>
          {isOverrideMode ? (
            <label
              className="settings-checkbox-label"
              style={{
                fontSize: '14px',
                color: hasAnySound ? '#e5a93c' : '#ccc',
                margin: 0,
                width: '100%',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={hasAnySound}
                onChange={(e) => handleSoundCheckbox(e.target.checked)}
                className="settings-checkbox-green"
              />
              {t('sharedSound.changeAlertSound')}
            </label>
          ) : (
            <>
              <span className="settings-block-title" style={{ marginBottom: 0 }}>
                {t('sharedSound.alertSoundTitle')}
              </span>
              <input
                type="checkbox"
                checked={hasAnySound}
                onChange={(e) => handleSoundCheckbox(e.target.checked)}
                className="settings-checkbox"
              />
            </>
          )}
        </div>

        {hasAnySound && (
          <div className="settings-sound-group" style={isOverrideMode ? { marginTop: '12px' } : {}}>
            <div className="settings-sound-mode-toggle">
              <button
                type="button"
                className={`settings-sound-mode-btn ${soundMode === 'builtin' ? 'settings-sound-mode-btn-active' : ''}`}
                onClick={() => handleModeSwitch('builtin')}
              >
                {t('sharedSound.modeBuiltin')}
              </button>
              <button
                type="button"
                className={`settings-sound-mode-btn ${soundMode === 'custom' ? 'settings-sound-mode-btn-active' : ''}`}
                onClick={() => handleModeSwitch('custom')}
              >
                {t('sharedSound.modeCustom')}
              </button>
            </div>

            {soundMode === 'builtin' && alertSound && (
              <>
                <div className="settings-sound-row">
                  <span className="settings-sound-label">{t('sharedSound.soundNumber')}</span>
                  <input
                    ref={soundInputRef}
                    type="number"
                    min="1"
                    max="16"
                    value={alertSound.id}
                    onChange={(e) =>
                      onChange({
                        alertSound: {
                          ...alertSound,
                          id: Math.max(1, Math.min(16, Number(e.target.value)))
                        }
                      })
                    }
                    className="settings-select settings-sound-input"
                  />
                  <button
                    type="button"
                    onClick={() => soundService.playAlertSound(alertSound.id, alertSound.volume)}
                    className="settings-select settings-sound-btn"
                  >
                    🔊 {t('sharedSound.testBtn')}
                  </button>
                </div>
                <div className="settings-sound-row">
                  <span className="settings-sound-label">{t('sharedSound.volume')}</span>
                  <input
                    type="range"
                    min="0"
                    max="300"
                    value={alertSound.volume}
                    onChange={(e) =>
                      onChange({ alertSound: { ...alertSound, volume: Number(e.target.value) } })
                    }
                    className="settings-range-flex"
                  />
                  <span className="settings-value-display" style={{ width: '35px' }}>
                    {alertSound.volume}
                  </span>
                </div>
              </>
            )}

            {soundMode === 'custom' && customSound && (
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
                    📁 {t('sharedSound.chooseFileBtn')}
                  </button>
                  <span className="settings-file-name" title={customSound.soundFile}>
                    {customSound.soundFile}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const dataUrl =
                        customSound.soundDataUrl || customSoundFileCache[customSound.soundFile]
                      if (dataUrl) soundService.playCustomSound(dataUrl, customSound.volume)
                      else
                        alert(t('sharedSound.fileNotLoadedAlert', { file: customSound.soundFile }))
                    }}
                    className="settings-select settings-sound-btn"
                  >
                    🔊 {t('sharedSound.testBtn')}
                  </button>
                </div>
                <div className="settings-sound-row">
                  <span className="settings-sound-label">{t('sharedSound.volume')}</span>
                  <input
                    type="range"
                    min="0"
                    max="300"
                    value={customSound.volume}
                    onChange={(e) =>
                      onChange({ customSound: { ...customSound, volume: Number(e.target.value) } })
                    }
                    className="settings-range-flex"
                  />
                  <span className="settings-value-display" style={{ width: '35px' }}>
                    {customSound.volume}
                  </span>
                </div>
                <div className="settings-sub-row" style={{ borderTop: 'none', paddingTop: 0 }}>
                  <input
                    id={`opt-snd-${itemKey}`}
                    type="checkbox"
                    checked={customSound.optional ?? false}
                    onChange={(e) =>
                      onChange({ customSound: { ...customSound, optional: e.target.checked } })
                    }
                    className="settings-checkbox-sub"
                  />
                  <label
                    htmlFor={`opt-snd-${itemKey}`}
                    style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                  >
                    <span style={{ fontSize: '13px', color: '#b0b0b0' }}>
                      {t('sharedSound.optional')}
                    </span>
                  </label>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div
        className="settings-block"
        style={
          isOverrideMode
            ? {
                backgroundColor: '#121215',
                padding: '12px',
                borderRadius: '6px',
                border: '1px solid #262626'
              }
            : {}
        }
      >
        <div className="settings-row-between">
          {isOverrideMode ? (
            <label
              className="settings-checkbox-label"
              style={{
                fontSize: '14px',
                color: enableDropSound !== undefined ? '#e5a93c' : '#ccc',
                margin: 0,
                width: '100%',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={enableDropSound !== undefined}
                onChange={(e) => onChange({ enableDropSound: e.target.checked ? true : undefined })}
                className="settings-checkbox-green"
              />
              {t('sharedSound.changeDropSound')}
            </label>
          ) : (
            <label
              className="settings-checkbox-label"
              style={{ fontSize: '13px', color: '#b0b0b0', width: '100%', cursor: 'pointer' }}
            >
              <input
                type="checkbox"
                checked={enableDropSound ?? true}
                onChange={(e) => onChange({ enableDropSound: e.target.checked })}
                className="settings-checkbox-sub"
              />
              <span style={{ marginLeft: '4px' }}>{t('sharedSound.dropSound')}</span>
              <div className="settings-tooltip-container">
                <span className="settings-tooltip-icon">?</span>
                <div className="settings-tooltip-text">{t('sharedSound.dropSoundTooltip')}</div>
              </div>
            </label>
          )}
        </div>

        {isOverrideMode && enableDropSound !== undefined && (
          <div style={{ marginTop: '12px', paddingLeft: '28px' }}>
            <label
              className="settings-checkbox-label"
              style={{ fontSize: '14px', margin: 0, cursor: 'pointer' }}
            >
              <input
                type="checkbox"
                checked={enableDropSound}
                onChange={(e) => onChange({ enableDropSound: e.target.checked })}
                className="settings-checkbox-green"
              />
              {t('sharedSound.enableDefaultDropSound')}
            </label>
          </div>
        )}
      </div>
    </>
  )
}
