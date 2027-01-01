import React, { useState, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore, RuleOverride, FilterCondition, ItemStyle, Color } from '../../Store/useStore'
import { toRgbaString } from '../../utils/filterGenerator'
import { getUniqueBaseInfo } from '../../utils/uniqueBaseHelper'
import { getGlobalRuleById, getGlobalRuleLabel } from '../../utils/globalRulesConfig'
import { SharedColorPicker } from './Shared/SharedColorPicker'
import { SharedMinimapEditor } from './Shared/SharedMinimapEditor'
import { SharedBeamEditor } from './Shared/SharedBeamEditor'
import { SharedSoundEditor } from './Shared/SharedSoundEditor'
import { RuleCardItem } from './RuleCardItem'
import './SettingsTab.css'

type SettingsSubTab = 'colors' | 'minimap' | 'beam' | 'sound'

// ==========================================================================
// Оптимізований повзунок шрифту (Оновлює глобальний стор лише на відпускання)
// ==========================================================================
const OptimizedFontSizeSlider: React.FC<{
  value: number
  onChange: (val: number) => void
  onPreviewChange?: (val: number) => void
}> = ({ value, onChange, onPreviewChange }) => {
  const { t } = useTranslation()
  const [localSize, setLocalSize] = useState(value)
  const [prevValue, setPrevValue] = useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    setLocalSize(value)
  }

  const handleCommit = (): void => {
    if (localSize !== value) onChange(localSize)
  }

  return (
    <div className="settings-block">
      <div className="settings-block-title">
        {t('settings.fontSize')}: {localSize}
      </div>
      <input
        type="range"
        min="18"
        max="45"
        value={localSize}
        onChange={(e) => {
          const nextSize = Number(e.target.value)
          setLocalSize(nextSize)
          onPreviewChange?.(nextSize)
        }}
        onMouseUp={handleCommit}
        onTouchEnd={handleCommit}
        onKeyUp={handleCommit}
        className="settings-range-full"
      />
    </div>
  )
}

// ==========================================================================
// Головний компонент
// ==========================================================================
export const SettingsTab: React.FC = () => {
  const { t } = useTranslation()
  const {
    selectedItem,
    selectedItems,
    clearSelectedItems,
    styles,
    tags,
    updateItemStyle,
    updateTagStyle,
    resetItemStyle,
    resetTagStyle,
    createTagWithItem,
    createTagWithItems,
    addItemToTag,
    addItemsToTag,
    removeItemFromTag,
    removeItemsFromTags,
    renameTag
  } = useStore()

  const previewTextRef = useRef<HTMLDivElement>(null)
  const [activeSubTab, setActiveSubTab] = useState<SettingsSubTab>('colors')
  const [isCreatingTag, setIsCreatingTag] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const [isCreatingMultiTag, setIsCreatingMultiTag] = useState(false)
  const [multiTagName, setMultiTagName] = useState('')
  const [isEditingTagName, setIsEditingTagName] = useState(false)
  const [tempTagName, setTempTagName] = useState('')
  const [showItemsList, setShowItemsList] = useState(false)
  const [prevSelectedItem, setPrevSelectedItem] = useState(selectedItem)

  if (selectedItem !== prevSelectedItem) {
    setPrevSelectedItem(selectedItem)
    setIsCreatingTag(false)
    setIsEditingTagName(false)
    setShowItemsList(false)
    setNewTagName('')
  }

  const parentTag = Object.values(tags).find((t) => t.items.includes(selectedItem ?? ''))
  const isTagMode = Boolean(parentTag)

  const availableTags = useMemo(() => {
    return Object.values(tags)
  }, [tags])

  const taggedSelectedCount = useMemo(() => {
    if (selectedItems.length === 0) return 0
    const allTaggedIds = new Set(Object.values(tags).flatMap((tag) => tag.items))
    return selectedItems.filter((id) => allTaggedIds.has(id)).length
  }, [selectedItems, tags])

  if (!selectedItem) {
    return <p className="settings-placeholder">{t('settings.placeholder')}</p>
  }

  const getDisplayItemName = (id: string): string => {
    const globalRule = getGlobalRuleById(id)
    return globalRule ? getGlobalRuleLabel(globalRule, t) : id
  }

  const selectedDisplayName = getDisplayItemName(selectedItem)

  const currentStyle: ItemStyle = parentTag ? parentTag.style : (styles[selectedItem] ?? {})
  const currentRules: RuleOverride[] = currentStyle.rules || []

  const uniqueBaseInfo = getUniqueBaseInfo(selectedItem)
  const sharedBaseSiblings =
    uniqueBaseInfo && uniqueBaseInfo.siblings.length > 1
      ? uniqueBaseInfo.siblings.filter((id) => id !== selectedItem)
      : []

  const handlePreviewFontSize = (size: number): void => {
    if (previewTextRef.current) {
      previewTextRef.current.style.fontSize = `${size * 0.65}px`
    }
  }

  const handlePreviewTextColor = (c: Color): void => {
    if (previewTextRef.current) {
      previewTextRef.current.style.color = toRgbaString(c, { r: 255, g: 255, b: 255, a: 255 })
    }
  }

  const handlePreviewBgColor = (c: Color): void => {
    if (previewTextRef.current) {
      previewTextRef.current.style.backgroundColor = toRgbaString(c, { r: 0, g: 0, b: 0, a: 200 })
    }
  }

  const handlePreviewBorderColor = (c: Color): void => {
    if (previewTextRef.current) {
      previewTextRef.current.style.border = `1.5px solid ${toRgbaString(c, { r: 120, g: 120, b: 120, a: 255 })}`
    }
  }

  const handleReset = (): void => {
    const targetName = isTagMode && parentTag ? parentTag.name : selectedDisplayName
    if (window.confirm(t('settings.resetConfirm', { item: targetName }))) {
      if (isTagMode && parentTag) {
        resetTagStyle(parentTag.id)
      } else {
        resetItemStyle(selectedItem)
      }
    }
  }

  const handleUpdate = (updates: Partial<ItemStyle>): void => {
    if (isTagMode && parentTag) {
      updateTagStyle(parentTag.id, updates)
    } else {
      updateItemStyle(selectedItem, updates)
    }
  }

  const handleAddRule = (): void => {
    const newRule: RuleOverride = {
      id: `rule_${Date.now()}`,
      name: `${t('settings.defaultRuleName')} ${currentRules.length + 1}`,
      conditions: [{ id: `cond_${Date.now()}`, type: 'AreaLevel', operator: '<=', value: 64 }],
      style: { hidden: false }
    }
    handleUpdate({ rules: [...currentRules, newRule] })
  }

  const handleRemoveRule = (ruleId: string): void => {
    handleUpdate({ rules: currentRules.filter((r) => r.id !== ruleId) })
  }

  const handleNameChange = (ruleId: string, newName: string): void => {
    const updated = currentRules.map((r) => (r.id === ruleId ? { ...r, name: newName } : r))
    handleUpdate({ rules: updated })
  }

  const handleConditionChange = (
    ruleId: string,
    condId: string,
    field: keyof FilterCondition,
    val: FilterCondition[keyof FilterCondition]
  ): void => {
    const updated = currentRules.map((r) => {
      if (r.id !== ruleId) return r
      return {
        ...r,
        conditions: r.conditions.map((c) => (c.id === condId ? { ...c, [field]: val } : c))
      }
    })
    handleUpdate({ rules: updated })
  }

  const handleRuleStyleUpdate = (ruleId: string, styleUpdates: Partial<ItemStyle>): void => {
    const updated = currentRules.map((r) => {
      if (r.id !== ruleId) return r
      return { ...r, style: { ...r.style, ...styleUpdates } }
    })
    handleUpdate({ rules: updated })
  }

  const handleCreateTag = (): void => {
    if (newTagName.trim()) {
      createTagWithItem(newTagName.trim(), selectedItem)
      setNewTagName('')
      setIsCreatingTag(false)
    }
  }

  const handleCreateMultiTag = (): void => {
    if (multiTagName.trim() && selectedItems.length > 0) {
      createTagWithItems(multiTagName.trim(), selectedItems)
      setMultiTagName('')
      setIsCreatingMultiTag(false)
    }
  }

  const handleRenameTagSubmit = (): void => {
    if (parentTag && tempTagName.trim()) {
      renameTag(parentTag.id, tempTagName.trim())
    }
    setIsEditingTagName(false)
  }

  return (
    <div className="settings-tab-layout">
      <div className="settings-main-column">
        {/* Панель мультивиділення */}
        {selectedItems.length > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              padding: '8px 10px',
              marginBottom: '10px',
              borderRadius: '6px',
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              fontSize: '12px',
              color: '#bae6fd'
            }}
          >
            <span>
              ✓{' '}
              {t('settings.multiSelectedCount', {
                count: selectedItems.length,
                defaultValue: `Виділено предметів: ${selectedItems.length}`
              })}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              {isCreatingMultiTag ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <input
                    type="text"
                    placeholder={t('settings.newTagPlaceholder')}
                    value={multiTagName}
                    onChange={(e) => setMultiTagName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateMultiTag()
                      if (e.key === 'Escape') {
                        setIsCreatingMultiTag(false)
                        setMultiTagName('')
                      }
                    }}
                    autoFocus
                    className="rule-card-name-input"
                    style={{ width: '130px', fontSize: '12px' }}
                  />
                  <button
                    type="button"
                    onClick={handleCreateMultiTag}
                    className="settings-sound-btn"
                    style={{ padding: '4px 8px', fontSize: '11px' }}
                  >
                    {t('settings.okBtn')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCreatingMultiTag(true)}
                  className="settings-sound-btn"
                  style={{ padding: '4px 8px', fontSize: '11px' }}
                >
                  + {t('settings.newTagBtn')}
                </button>
              )}

              {availableTags.length > 0 && (
                <select
                  className="settings-select"
                  style={{ fontSize: '11px', padding: '4px 6px', maxWidth: '150px' }}
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addItemsToTag(e.target.value, selectedItems)
                      e.target.value = ''
                    }
                  }}
                >
                  <option value="" disabled>
                    + {t('settings.addTagSelect')}...
                  </option>
                  {availableTags.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {tag.name}
                    </option>
                  ))}
                </select>
              )}

              {taggedSelectedCount > 0 && (
                <button
                  type="button"
                  onClick={() => removeItemsFromTags(selectedItems)}
                  className="settings-reset-btn"
                  style={{
                    padding: '4px 8px',
                    fontSize: '11px',
                    color: '#ff7777',
                    borderColor: 'rgba(255, 119, 119, 0.35)'
                  }}
                  title={t('settings.removeSelectedFromTagTooltip', {
                    defaultValue: 'Прибрати виділені предмети з тегів'
                  })}
                >
                  − {t('settings.removeBtn')} ({taggedSelectedCount})
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  clearSelectedItems()
                  setIsCreatingMultiTag(false)
                  setMultiTagName('')
                }}
                className="settings-reset-btn"
                style={{ padding: '3px 7px', fontSize: '11px' }}
                title={t('settings.clearSelectionTooltip', { defaultValue: 'Скинути виділення' })}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Шапка */}
        <div className="settings-top-header">
          <div className="settings-header-title">
            {isTagMode && parentTag ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  position: 'relative'
                }}
              >
                <span>{t('settings.tagPrefix')}:</span>
                {isEditingTagName ? (
                  <input
                    type="text"
                    value={tempTagName}
                    onChange={(e) => setTempTagName(e.target.value)}
                    onBlur={handleRenameTagSubmit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameTagSubmit()
                      if (e.key === 'Escape') setIsEditingTagName(false)
                    }}
                    autoFocus
                    className="rule-card-name-input"
                    style={{ width: '140px', fontSize: '13px' }}
                  />
                ) : (
                  <strong
                    className="settings-header-highlight"
                    onClick={() => {
                      setTempTagName(parentTag.name)
                      setIsEditingTagName(true)
                    }}
                    style={{ cursor: 'pointer' }}
                    title={t('settings.renameTagTooltip')}
                  >
                    🏷️ {parentTag.name} ✏️
                  </strong>
                )}

                {/* Список предметів у тезі */}
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setShowItemsList(!showItemsList)}
                    className="rule-card-badge"
                    style={{
                      cursor: 'pointer',
                      border: '1px solid rgba(229, 169, 60, 0.4)',
                      background: showItemsList ? '#e5a93c' : 'rgba(229, 169, 60, 0.1)',
                      color: showItemsList ? '#000' : '#e5a93c',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                    title={t('settings.showTaggedItemsTooltip')}
                  >
                    {parentTag.items.length} {t('settings.itemsShort')} ▾
                  </button>

                  {showItemsList && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        width: '240px',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        backgroundColor: '#121216',
                        border: '1px solid #332b20',
                        borderRadius: '6px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
                        padding: '8px',
                        zIndex: 1000,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#888',
                          paddingBottom: '4px',
                          borderBottom: '1px solid rgba(255,255,255,0.06)'
                        }}
                      >
                        {t('settings.itemsWithTag')}: <strong>{parentTag.name}</strong>:
                      </div>
                      {parentTag.items.map((itemName) => {
                        const displayName = getDisplayItemName(itemName)
                        return (
                          <div
                            key={itemName}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '4px 6px',
                              borderRadius: '4px',
                              backgroundColor:
                                itemName === selectedItem ? 'rgba(229, 169, 60, 0.15)' : '#18181d',
                              fontSize: '12px',
                              color: itemName === selectedItem ? '#e5a93c' : '#ccc'
                            }}
                          >
                            <span
                              onClick={() => {
                                useStore.getState().setSelectedItem(itemName)
                                setShowItemsList(false)
                              }}
                              style={{
                                cursor: 'pointer',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                              title={t('settings.goToItemTooltip', { item: displayName })}
                            >
                              {itemName === selectedItem ? '👉 ' : ''}
                              {displayName}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeItemFromTag(parentTag.id, itemName)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#ff6666',
                                cursor: 'pointer',
                                fontSize: '13px',
                                padding: '0 2px',
                                lineHeight: 1
                              }}
                              title={t('settings.removeItemFromTagTooltip', { item: displayName })}
                            >
                              ×
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeItemFromTag(parentTag.id, selectedItem)}
                  className="settings-reset-btn"
                  style={{
                    padding: '2px 8px',
                    fontSize: '11px',
                    color: '#ff7777',
                    borderColor: 'rgba(255, 119, 119, 0.3)'
                  }}
                  title={t('settings.removeTagTooltip')}
                >
                  {t('settings.removeBtn')}
                </button>
              </div>
            ) : (
              <div>
                {t('settings.settingsTitle')}:{' '}
                <strong className="settings-header-highlight">{selectedDisplayName}</strong>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!isTagMode && (
              <>
                {isCreatingTag ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <input
                      type="text"
                      placeholder={t('settings.newTagPlaceholder')}
                      value={newTagName}
                      onChange={(e) => setNewTagName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateTag()
                        if (e.key === 'Escape') setIsCreatingTag(false)
                      }}
                      autoFocus
                      className="rule-card-name-input"
                      style={{ width: '130px', fontSize: '12px' }}
                    />
                    <button
                      type="button"
                      onClick={handleCreateTag}
                      className="settings-sound-btn"
                      style={{ padding: '4px 8px', fontSize: '11px' }}
                    >
                      {t('settings.okBtn')}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsCreatingTag(true)}
                    className="settings-sound-btn"
                    style={{ padding: '4px 8px', fontSize: '11px' }}
                    title={t('settings.newTagTooltip')}
                  >
                    + {t('settings.newTagBtn')}
                  </button>
                )}

                {/* Додати до вже створених власних тегів */}
                {availableTags.length > 0 && (
                  <select
                    className="settings-select"
                    style={{ fontSize: '11px', padding: '4px 6px', maxWidth: '140px' }}
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        addItemToTag(e.target.value, selectedItem)
                        e.target.value = ''
                      }
                    }}
                  >
                    <option value="" disabled>
                      + {t('settings.addTagSelect')}...
                    </option>
                    {availableTags.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                )}
              </>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="settings-reset-btn"
              title={t('settings.resetTooltip')}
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
              {t('settings.resetBtn')}
            </button>
          </div>
        </div>

        {/* Плашка пов'язаних уніків зі спільною базою */}
        {uniqueBaseInfo && sharedBaseSiblings.length > 0 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px',
              padding: '6px 10px',
              marginBottom: '8px',
              borderRadius: '6px',
              backgroundColor: 'rgba(175, 96, 37, 0.12)',
              border: '1px solid rgba(175, 96, 37, 0.35)',
              fontSize: '12px',
              color: '#e6c39c'
            }}
          >
            <span>🔗 {t('settings.sharedUniqueBase', { base: uniqueBaseInfo.baseType })}:</span>
            {sharedBaseSiblings.map((siblingId) => (
              <button
                key={siblingId}
                type="button"
                onClick={() => useStore.getState().setSelectedItem(siblingId)}
                style={{
                  background: 'rgba(175, 96, 37, 0.2)',
                  border: '1px solid rgba(175, 96, 37, 0.45)',
                  borderRadius: '4px',
                  color: '#f5d7b5',
                  fontSize: '11px',
                  padding: '1px 6px',
                  cursor: 'pointer'
                }}
              >
                {siblingId}
              </button>
            ))}
          </div>
        )}

        {/* Статус відображення */}
        <div className="settings-row-between">
          <div>
            <span
              className={`settings-status-text ${currentStyle.hidden ? 'settings-status-hidden' : 'settings-status-visible'}`}
            >
              {currentStyle.hidden
                ? `🙈 ${t('settings.hiddenStatus')}`
                : `👁️ ${t('settings.visibleStatus')}`}
            </span>
            <div className="settings-description">
              {isTagMode
                ? t('settings.tagStatusDesc')
                : currentStyle.hidden
                  ? t('settings.itemHiddenDesc')
                  : t('settings.itemVisibleDesc')}
            </div>
          </div>
          <label className="settings-checkbox-label">
            <input
              type="checkbox"
              checked={!currentStyle.hidden}
              onChange={(e) => handleUpdate({ hidden: !e.target.checked })}
              className="settings-checkbox-green"
            />
            {t('settings.showCheckbox')}
          </label>
        </div>

        {/* Прев'ю */}
        <div className="settings-preview-wrapper">
          <div
            ref={previewTextRef}
            className="settings-preview-text"
            style={{
              color: toRgbaString(currentStyle.textColor, { r: 255, g: 255, b: 255, a: 255 }),
              backgroundColor: toRgbaString(currentStyle.backgroundColor, {
                r: 0,
                g: 0,
                b: 0,
                a: 200
              }),
              border: `1.5px solid ${toRgbaString(currentStyle.borderColor, { r: 120, g: 120, b: 120, a: 255 })}`,
              fontSize: `${(currentStyle.fontSize ?? 32) * 0.65}px`
            }}
          >
            {selectedDisplayName}
          </div>
        </div>

        {/* ОПТИМІЗОВАНИЙ ПОВЗУНОК РОЗМІРУ ШРИФТУ */}
        <OptimizedFontSizeSlider
          value={currentStyle.fontSize ?? 32}
          onChange={(val) => handleUpdate({ fontSize: val })}
          onPreviewChange={handlePreviewFontSize}
        />

        {/* Вкладки стилів */}
        <div className="settings-subtabs-header">
          <button
            type="button"
            className={`settings-subtab-btn ${activeSubTab === 'colors' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('colors')}
          >
            🎨 {t('settings.tabColors')}
          </button>
          <button
            type="button"
            className={`settings-subtab-btn ${activeSubTab === 'minimap' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('minimap')}
          >
            📍 {t('settings.tabMinimap')} {currentStyle.minimapIcon && '•'}
          </button>
          <button
            type="button"
            className={`settings-subtab-btn ${activeSubTab === 'beam' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('beam')}
          >
            ✨ {t('settings.tabBeam')} {currentStyle.playEffect && '•'}
          </button>
          <button
            type="button"
            className={`settings-subtab-btn ${activeSubTab === 'sound' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('sound')}
          >
            🔊 {t('settings.tabSound')}{' '}
            {(currentStyle.alertSound || currentStyle.customSound) && '•'}
          </button>
        </div>

        <div className="settings-subtabs-content">
          {activeSubTab === 'colors' && (
            <div className="settings-tab-pane">
              <div className="settings-colors-grid">
                <SharedColorPicker
                  label={t('settings.textColor')}
                  color={currentStyle.textColor}
                  onChange={(c) => handleUpdate({ textColor: c })}
                  onPreviewChange={handlePreviewTextColor}
                />
                <SharedColorPicker
                  label={t('settings.bgColor')}
                  color={currentStyle.backgroundColor}
                  onChange={(c) => handleUpdate({ backgroundColor: c })}
                  onPreviewChange={handlePreviewBgColor}
                />
                <SharedColorPicker
                  label={t('settings.borderColor')}
                  color={currentStyle.borderColor}
                  onChange={(c) => handleUpdate({ borderColor: c })}
                  onPreviewChange={handlePreviewBorderColor}
                />
              </div>
            </div>
          )}

          {activeSubTab === 'minimap' && (
            <div className="settings-tab-pane">
              <SharedMinimapEditor
                label={t('settings.minimapIcon')}
                icon={currentStyle.minimapIcon}
                onChange={(i) => handleUpdate({ minimapIcon: i })}
              />
            </div>
          )}

          {activeSubTab === 'beam' && (
            <div className="settings-tab-pane">
              <SharedBeamEditor
                label={t('settings.beamEffect')}
                beam={currentStyle.playEffect}
                onChange={(b) => handleUpdate({ playEffect: b })}
              />
            </div>
          )}

          {activeSubTab === 'sound' && (
            <div className="settings-tab-pane">
              <SharedSoundEditor
                alertSound={currentStyle.alertSound}
                customSound={currentStyle.customSound}
                enableDropSound={currentStyle.enableDropSound}
                onChange={handleUpdate}
                itemKey={selectedItem}
              />
            </div>
          )}
        </div>

        {/* Додаткові правила */}
        <div className="rules-section-container">
          <div className="rules-section-title">
            <span>
              ⚙️ {t('settings.rulesTitle')} ({currentRules.length})
            </span>
          </div>

          <div className="rules-cards-list">
            {currentRules.map((rule, idx) => (
              <RuleCardItem
                key={rule.id}
                rule={rule}
                index={idx}
                onNameChange={handleNameChange}
                onRemoveRule={handleRemoveRule}
                onConditionChange={handleConditionChange}
                onRuleStyleUpdate={handleRuleStyleUpdate}
              />
            ))}

            <button type="button" onClick={handleAddRule} className="rule-add-card-btn">
              <span className="rule-add-icon">+</span>
              <span className="rule-add-label">{t('settings.addRuleBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
