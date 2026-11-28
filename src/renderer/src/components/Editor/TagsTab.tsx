import React, { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore, FilterTag } from '../../Store/useStore'
import { toRgbaString } from '../../utils/filterGenerator'
import './TagsTab.css'

export const TagsTab: React.FC = () => {
  const { t } = useTranslation()
  const { tags = {}, setSelectedItem, selectedItem, renameTag, removeItemFromTag } = useStore()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null)
  const [editingTagId, setEditingTagId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  const categories = useMemo(() => {
    const set = new Set<string>()
    Object.values(tags || {}).forEach((t) => {
      if (t.category) set.add(t.category)
    })
    return ['All', ...Array.from(set).sort()]
  }, [tags])

  const filteredTags = useMemo(() => {
    return Object.values(tags || {}).filter((tag) => {
      const matchesCategory = selectedCategory === 'All' || tag.category === selectedCategory
      const matchesSearch =
        tag.name.toLowerCase().includes(search.toLowerCase()) ||
        tag.items.some((it) => it.toLowerCase().includes(search.toLowerCase()))

      return matchesCategory && matchesSearch
    })
  }, [tags, selectedCategory, search])

  const activeTag: FilterTag | undefined = useMemo(() => {
    if (selectedTagId && tags[selectedTagId]) {
      return tags[selectedTagId]
    }
    return filteredTags[0]
  }, [selectedTagId, tags, filteredTags])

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

  return (
    <div className="tiers-tab-container">
      {/* Ліва колонка: Фільтр категорій, пошук і список тегів */}
      <div className="tiers-list-column">
        <div className="tiers-categories-bar">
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
                  onClick={() => setSelectedTagId(tag.id)}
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

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {activeTag.category && <span className="tier-cat-tag">{activeTag.category}</span>}
                  <span
                    className={`settings-status-text ${activeTag.style.hidden ? 'settings-status-hidden' : 'settings-status-visible'}`}
                  >
                    {activeTag.style.hidden
                      ? `🙈 ${t('tiersTab.statusHidden')}`
                      : `👁️ ${t('tiersTab.statusVisible')}`}
                  </span>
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
                  {activeTag.items[0] || activeTag.name}
                </div>
              </div>
            </div>

            {/* Список предметів під цим тегом */}
            <div className="tier-items-section">
              <div className="tier-items-header">
                <span>{t('tiersTab.itemsSectionHeader', { count: activeTag.items.length })}:</span>
              </div>

              <div className="tier-items-grid">
                {activeTag.items.map((itemName) => (
                  <div
                    key={itemName}
                    className={`tier-item-chip ${selectedItem === itemName ? 'selected' : ''}`}
                  >
                    <span
                      className="tier-chip-label"
                      onClick={() => setSelectedItem(itemName)}
                      title={t('tiersTab.selectItemTooltip')}
                    >
                      {itemName}
                    </span>
                    <button
                      type="button"
                      className="tier-chip-remove"
                      onClick={() => removeItemFromTag(activeTag.id, itemName)}
                      title={t('tiersTab.removeItemFromTagTooltip', { item: itemName })}
                    >
                      ×
                    </button>
                  </div>
                ))}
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
