import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RuleOverride, ItemStyle } from '../../Store/useStore'
import { SharedColorPicker } from './Shared/SharedColorPicker'
import { SharedMinimapEditor } from './Shared/SharedMinimapEditor'
import { SharedBeamEditor } from './Shared/SharedBeamEditor'
import { SharedSoundEditor } from './Shared/SharedSoundEditor'

type RuleSubTab = 'colors' | 'minimap' | 'beam' | 'sound'

interface RuleStyleOverridesProps {
  activeRule: RuleOverride
  onUpdateStyle: (ruleId: string, styleUpdates: Partial<ItemStyle>) => void
}

export const RuleStyleOverrides: React.FC<RuleStyleOverridesProps> = ({
  activeRule,
  onUpdateStyle
}) => {
  const { t } = useTranslation()
  const [isOverridesOpen, setIsOverridesOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<RuleSubTab>('colors')

  const handleUpdate = (updates: Partial<ItemStyle>): void => {
    onUpdateStyle(activeRule.id, updates)
  }

  const hasFontSize = activeRule.style.fontSize !== undefined
  const hasColors = !!(
    activeRule.style.textColor ||
    activeRule.style.backgroundColor ||
    activeRule.style.borderColor
  )
  const hasMinimap = !!activeRule.style.minimapIcon
  const hasBeam = !!activeRule.style.playEffect
  const hasSound = !!(
    activeRule.style.alertSound ||
    activeRule.style.customSound ||
    activeRule.style.enableDropSound !== undefined
  )

  return (
    <div className="rule-overrides-section">
      {/* Клікабельна шапка акордеона */}
      <div className="rule-overrides-header" onClick={() => setIsOverridesOpen(!isOverridesOpen)}>
        <div className="settings-block-title rule-overrides-title">
          🎨 {t('ruleOverrides.title')}
        </div>
        <div className={`rule-overrides-icon ${isOverridesOpen ? 'is-open' : ''}`}>▼</div>
      </div>

      {/* Акордеон */}
      <div className={`rule-overrides-grid ${isOverridesOpen ? 'is-open' : 'is-closed'}`}>
        <div className="rule-overrides-grid-inner">
          <div className={`rule-overrides-content ${isOverridesOpen ? 'is-open' : 'is-closed'}`}>
            <div className="settings-description rule-overrides-desc">
              {t('ruleOverrides.description')}
            </div>

            <div className="rule-overrides-controls">
              {/* Розмір шрифту над табами */}
              <div className="settings-block rule-override-block">
                <div className="settings-row-between">
                  <label
                    className={`settings-checkbox-label rule-override-label ${hasFontSize ? 'is-active' : 'is-inactive'}`}
                  >
                    <input
                      type="checkbox"
                      checked={hasFontSize}
                      onChange={(e) =>
                        handleUpdate({ fontSize: e.target.checked ? 32 : undefined })
                      }
                      className="settings-checkbox-green"
                    />
                    {t('ruleOverrides.changeFontSize')}{' '}
                    {hasFontSize && `(${activeRule.style.fontSize})`}
                  </label>
                </div>
                {hasFontSize && (
                  <div className="rule-override-range-wrapper">
                    <input
                      type="range"
                      min="18"
                      max="45"
                      value={activeRule.style.fontSize}
                      onChange={(e) => handleUpdate({ fontSize: Number(e.target.value) })}
                      className="settings-range-full"
                    />
                  </div>
                )}
              </div>

              {/* Вкладки перевизначень */}
              <div className="settings-subtabs-header">
                <button
                  type="button"
                  className={`settings-subtab-btn ${activeTab === 'colors' ? 'active' : ''}`}
                  onClick={() => setActiveTab('colors')}
                >
                  🎨 {t('ruleOverrides.tabColors')} {hasColors && '•'}
                </button>
                <button
                  type="button"
                  className={`settings-subtab-btn ${activeTab === 'minimap' ? 'active' : ''}`}
                  onClick={() => setActiveTab('minimap')}
                >
                  📍 {t('ruleOverrides.tabMinimap')} {hasMinimap && '•'}
                </button>
                <button
                  type="button"
                  className={`settings-subtab-btn ${activeTab === 'beam' ? 'active' : ''}`}
                  onClick={() => setActiveTab('beam')}
                >
                  ✨ {t('ruleOverrides.tabBeam')} {hasBeam && '•'}
                </button>
                <button
                  type="button"
                  className={`settings-subtab-btn ${activeTab === 'sound' ? 'active' : ''}`}
                  onClick={() => setActiveTab('sound')}
                >
                  🔊 {t('ruleOverrides.tabSound')} {hasSound && '•'}
                </button>
              </div>

              {/* Вміст вкладок */}
              <div className="settings-subtabs-content">
                {activeTab === 'colors' && (
                  <div className="settings-tab-pane">
                    <div className="settings-colors-grid">
                      <SharedColorPicker
                        isOverrideMode
                        label={t('ruleOverrides.textColor')}
                        color={activeRule.style.textColor}
                        onChange={(c) => handleUpdate({ textColor: c })}
                      />
                      <SharedColorPicker
                        isOverrideMode
                        label={t('ruleOverrides.bgColor')}
                        color={activeRule.style.backgroundColor}
                        onChange={(c) => handleUpdate({ backgroundColor: c })}
                      />
                      <SharedColorPicker
                        isOverrideMode
                        label={t('ruleOverrides.borderColor')}
                        color={activeRule.style.borderColor}
                        onChange={(c) => handleUpdate({ borderColor: c })}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'minimap' && (
                  <div className="settings-tab-pane">
                    <SharedMinimapEditor
                      isOverrideMode
                      label={t('ruleOverrides.overrideMinimap')}
                      icon={activeRule.style.minimapIcon}
                      onChange={(i) => handleUpdate({ minimapIcon: i })}
                    />
                  </div>
                )}

                {activeTab === 'beam' && (
                  <div className="settings-tab-pane">
                    <SharedBeamEditor
                      isOverrideMode
                      label={t('ruleOverrides.overrideBeam')}
                      beam={activeRule.style.playEffect}
                      onChange={(b) => handleUpdate({ playEffect: b })}
                    />
                  </div>
                )}

                {activeTab === 'sound' && (
                  <div className="settings-tab-pane">
                    <SharedSoundEditor
                      isOverrideMode
                      alertSound={activeRule.style.alertSound}
                      customSound={activeRule.style.customSound}
                      enableDropSound={activeRule.style.enableDropSound}
                      onChange={handleUpdate}
                      itemKey={activeRule.id}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
