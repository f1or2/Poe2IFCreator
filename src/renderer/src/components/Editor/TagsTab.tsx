import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore, FilterTag } from '../../Store/useStore'
import { toRgbaString } from '../../utils/filterGenerator'
import { GLOBAL_RULES, getGlobalRuleById, getGlobalRuleLabel } from '../../utils/globalRulesConfig'
import itemsDataRaw from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import './TagsTab.css'

const allItems = itemsDataRaw as ItemRecord[]

interface AddableItemOption {
  id: string
  displayName: string
  metaLabel: string
}

export const TagsTab: React.FC = () => {
  const { t } = useTranslation()
  const {
    tags = {},
    setSelectedItem,
    selectedItem,
    selectedItems,
    clearSelectedItems,
    createTag,
    addItemToTag,
    addItemsToTag,
    updateTagStyle,
    renameTag,
    deleteTag,
    removeItemFromTag,
    removeItemsFromTag
  } = useStore()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null)
  const [editingTagId, setEditingTagId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  const [isCreatingTag, setIsCreatingTag] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const [itemSearch, setItemSearch] = useState('')

  const categoriesBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = categoriesBarRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent): void => {
      if (e.deltaY !== 0) {
        e.preventDefault()
        el.scrollLeft += e.deltaY
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const getDisplayItemName = useCallback(
    (id: string): string => {
      const globalRule = getGlobalRuleById(id)
      return globalRule ? getGlobalRuleLabel(globalRule, t) : id
    },
    [t]
  )

  const categories = useMemo(() => {
    const set = new Set<string>()
    Object.values(tags || {}).forEach((tag) => {
      if (tag.category) set.add(tag.category)
    })
    return ['All', ...Array.from(set).sort()]
  }, [tags])

  const filteredTags = useMemo(() => {
    const q = search.toLowerCase()
    return Object.values(tags || {}).filter((tag) => {
      const matchesCategory = selectedCategory === 'All' || tag.category === selectedCategory
      const matchesSearch =
        tag.name.toLowerCase().includes(q) ||
        tag.items.some(
          (it) => it.toLowerCase().includes(q) || getDisplayItemName(it).toLowerCase().includes(q)
        )

      return matchesCategory && matchesSearch
    })
  }, [tags, selectedCategory, search, getDisplayItemName])

  const activeTag: FilterTag | undefined = useMemo(() => {
    if (selectedTagId && tags[selectedTagId]) {
      return tags[selectedTagId]
    }
    return filteredTags[0]
  }, [selectedTagId, tags, filteredTags])

  const itemToTagName = useMemo(() => {
    const map = new Map<string, string>()
    Object.values(tags || {}).forEach((tag) => {
      tag.items.forEach((itemId) => {
        map.set(itemId, tag.name)
      })
    })
    return map
  }, [tags])

  const addableItems = useMemo((): AddableItemOption[] => {
    const q = itemSearch.trim().toLowerCase()
    if (!q || !activeTag) return []

    const existingSet = new Set(activeTag.items)
    const results: AddableItemOption[] = []

    for (const rule of GLOBAL_RULES) {
      if (existingSet.has(rule.id)) continue
      const label = getGlobalRuleLabel(rule, t)
      if (label.toLowerCase().includes(q) || rule.rulePreview.toLowerCase().includes(q)) {
        const otherTag = itemToTagName.get(rule.id)
        results.push({
          id: rule.id,
          displayName: label,
          metaLabel: otherTag ? `🏷️ ${otherTag}` : t('stashContainer.groupGeneral')
        })
        if (results.length >= 15) return results
      }
    }

    for (const item of allItems) {
      if (existingSet.has(item.id)) continue
      const name = item.name || item.id
      if (name.toLowerCase().includes(q)) {
        const otherTag = itemToTagName.get(item.id)
        const metaLabel = otherTag
          ? `🏷️ ${otherTag}`
          : item.group
            ? `${item.group} • ${item.categoryId}`
            : item.categoryId

        results.push({
          id: item.id,
          displayName: name,
          metaLabel
        })
        if (results.length >= 15) break
      }
    }

    return results
  }, [itemSearch, activeTag, itemToTagName, t])

  const handleCreateTag = (): void => {
    const trimmed = newTagName.trim()
    if (!trimmed) return

    const newId = createTag(trimmed)
    setSelectedCategory('All')
    setSearch('')
    setSelectedTagId(newId)
    setNewTagName('')
    setIsCreatingTag(false)
  }

  const handleStartRename = (tag: FilterTag): void => {
    setEditingTagId(tag.id)
    setEditingName(tag.name)
  }

  const handleFinishRename = (tagId: string): void => {
    if (editingName.trim()) {
      renameTag(tagId, editingName.trim())
    }
    setEditingTagId(null)
  }

  const handleDeleteTag = (tag: FilterTag): void => {
    deleteTag(tag.id)
    if (selectedTagId === tag.id) {
      setSelectedTagId(null)
    }
  }

  const handleAddItem = (itemId: string): void => {
    if (!activeTag) return
    addItemToTag(activeTag.id, itemId)
    setItemSearch('')
  }

  return (
    <div className="tiers-tab-container">
      {/* Ліва колонка: Фільтр категорій, створення, пошук і список тегів */}
      <div className="tiers-list-column">
        <div className="tiers-categories-bar" ref={categoriesBarRef}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tier-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'All' ? t('tiersTab.categoryAll') : cat}
            </button>
          ))}
        </div>

        <div className="tiers-create-row">
          {isCreatingTag ? (
            <div className="tiers-create-form">
              <input
                type="text"
                placeholder={t('tiersTab.newTagPlaceholder')}
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateTag()
                  if (e.key === 'Escape') {
                    setIsCreatingTag(false)
                    setNewTagName('')
                  }
                }}
                autoFocus
                className="tiers-search-input"
              />
              <button type="button" onClick={handleCreateTag} className="tiers-create-confirm-btn">
                ✓
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingTag(false)
                  setNewTagName('')
                }}
                className="tiers-create-cancel-btn"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsCreatingTag(true)}
              className="tiers-create-btn"
            >
              + {t('tiersTab.createTagBtn')}
            </button>
          )}
        </div>

        <div className="tiers-search-box">
          <input
            type="text"
            placeholder={t('tiersTab.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="tiers-search-input"
          />
          <span className="tiers-counter">{filteredTags.length}</span>
        </div>

        <div className="tiers-scrollable-list">
          {filteredTags.length === 0 ? (
            <div className="tiers-empty-hint">{t('tiersTab.emptyCategory')}</div>
          ) : (
            filteredTags.map((tag) => {
              const isSelected = activeTag?.id === tag.id
              return (
                <div
                  key={tag.id}
                  className={`tier-list-item ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedTagId(tag.id)
                    setItemSearch('')
                  }}
                >
                  <div className="tier-item-info">
                    <span className="tier-item-name">{tag.name}</span>
                    <span className="tier-badge">
                      {tag.items.length} {t('tiersTab.pcsShort')}
                    </span>
                  </div>
                  {tag.style.hidden && (
                    <span className="tier-hidden-mark" title={t('tiersTab.hiddenTooltip')}>
                      🙈
                    </span>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Права колонка: Деталі вибраного тегу */}
      <div className="tiers-detail-column">
        {activeTag ? (
          <>
            <div className="tier-detail-header">
              <div className="tier-detail-title-row">
                {editingTagId === activeTag.id ? (
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => handleFinishRename(activeTag.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleFinishRename(activeTag.id)
                      if (e.key === 'Escape') setEditingTagId(null)
                    }}
                    autoFocus
                    className="rule-card-name-input"
                  />
                ) : (
                  <h3
                    onClick={() => handleStartRename(activeTag)}
                    title={t('tiersTab.renameTagTooltip')}
                  >
                    🏷️ {activeTag.name} ✏️
                  </h3>
                )}

                <div className="tier-detail-actions">
                  {activeTag.category && <span className="tier-cat-tag">{activeTag.category}</span>}

                  <button
                    type="button"
                    className={`tier-visibility-btn ${activeTag.style.hidden ? 'is-hidden' : 'is-visible'}`}
                    onClick={() =>
                      updateTagStyle(activeTag.id, { hidden: !activeTag.style.hidden })
                    }
                  >
                    {activeTag.style.hidden
                      ? `🙈 ${t('tiersTab.statusHidden')}`
                      : `👁️ ${t('tiersTab.statusVisible')}`}
                  </button>

                  <button
                    type="button"
                    className="tier-delete-btn"
                    onClick={() => handleDeleteTag(activeTag)}
                    title={t('tiersTab.deleteTagTooltip')}
                  >
                    🗑️ {t('tiersTab.deleteTagTooltip')}
                  </button>
                </div>
              </div>

              {/* Прев'ю */}
              <div className="settings-preview-wrapper" style={{ margin: '8px 0' }}>
                <div
                  className="settings-preview-text"
                  style={{
                    color: toRgbaString(activeTag.style.textColor, {
                      r: 255,
                      g: 255,
                      b: 255,
                      a: 255
                    }),
                    backgroundColor: toRgbaString(activeTag.style.backgroundColor, {
                      r: 0,
                      g: 0,
                      b: 0,
                      a: 200
                    }),
                    border: `1.5px solid ${toRgbaString(activeTag.style.borderColor, { r: 120, g: 120, b: 120, a: 255 })}`,
                    fontSize: `${(activeTag.style.fontSize ?? 32) * 0.6}px`
                  }}
                >
                  {activeTag.items[0] ? getDisplayItemName(activeTag.items[0]) : activeTag.name}
                </div>
              </div>
            </div>

            {/* Швидке додавання / видалення виділених предметів */}
            {selectedItems.length > 0 &&
              (() => {
                const activeSet = new Set(activeTag.items)
                const inActiveTag = selectedItems.filter((id) => activeSet.has(id))
                const notInActiveTag = selectedItems.filter((id) => !activeSet.has(id))

                return (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '6px 10px',
                      marginBottom: '8px',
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
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {notInActiveTag.length > 0 && (
                        <button
                          type="button"
                          className="tiers-create-confirm-btn"
                          style={{ width: 'auto', padding: '4px 10px', fontSize: '11px' }}
                          onClick={() => addItemsToTag(activeTag.id, notInActiveTag)}
                        >
                          +{' '}
                          {t('tiersTab.addSelectedBtn', {
                            count: notInActiveTag.length,
                            defaultValue: `Додати (${notInActiveTag.length})`
                          })}
                        </button>
                      )}

                      {inActiveTag.length > 0 && (
                        <button
                          type="button"
                          className="tiers-create-cancel-btn"
                          style={{
                            width: 'auto',
                            padding: '4px 10px',
                            fontSize: '11px',
                            color: '#ff7777',
                            borderColor: 'rgba(255, 119, 119, 0.4)'
                          }}
                          onClick={() => removeItemsFromTag(activeTag.id, inActiveTag)}
                        >
                          −{' '}
                          {t('tiersTab.removeSelectedBtn', {
                            count: inActiveTag.length,
                            defaultValue: `Видалити (${inActiveTag.length})`
                          })}
                        </button>
                      )}

                      <button
                        type="button"
                        className="tiers-create-cancel-btn"
                        onClick={clearSelectedItems}
                        title={t('settings.clearSelectionTooltip', {
                          defaultValue: 'Скинути виділення'
                        })}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )
              })()}

            {/* Пошук і додавання предметів у тег */}
            <div className="tier-add-item-box">
              <input
                type="text"
                placeholder={t('tiersTab.addItemPlaceholder')}
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && addableItems.length > 0) {
                    handleAddItem(addableItems[0].id)
                  }
                  if (e.key === 'Escape') setItemSearch('')
                }}
                className="tiers-search-input"
              />

              {itemSearch.trim() && (
                <div className="tier-add-item-dropdown">
                  {addableItems.length === 0 ? (
                    <div className="tier-add-item-empty">{t('tiersTab.noItemsFound')}</div>
                  ) : (
                    addableItems.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className="tier-add-item-option"
                        onClick={() => handleAddItem(option.id)}
                      >
                        <span className="tier-add-item-name">{option.displayName}</span>
                        <span className="tier-add-item-meta">{option.metaLabel}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Список предметів під цим тегом */}
            <div className="tier-items-section">
              <div className="tier-items-header">
                <span>{t('tiersTab.itemsSectionHeader', { count: activeTag.items.length })}:</span>
              </div>

              <div className="tier-items-grid">
                {activeTag.items.length === 0 ? (
                  <div className="tiers-empty-hint">{t('tiersTab.emptyItemsHint')}</div>
                ) : (
                  activeTag.items.map((itemName) => {
                    const displayName = getDisplayItemName(itemName)
                    return (
                      <div
                        key={itemName}
                        className={`tier-item-chip ${selectedItem === itemName ? 'selected' : ''}`}
                      >
                        <span
                          className="tier-chip-label"
                          onClick={() => setSelectedItem(itemName)}
                          title={t('tiersTab.selectItemTooltip')}
                        >
                          {displayName}
                        </span>
                        <button
                          type="button"
                          className="tier-chip-remove"
                          onClick={() => removeItemFromTag(activeTag.id, itemName)}
                          title={t('tiersTab.removeItemFromTagTooltip', { item: displayName })}
                        >
                          ×
                        </button>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="tiers-empty-hint">{t('tiersTab.emptySelectionHint')}</div>
        )}
      </div>
    </div>
  )
}
