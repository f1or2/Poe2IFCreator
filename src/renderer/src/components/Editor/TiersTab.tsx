import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, FilterTier } from '../../Store/useStore';
import { toRgbaString } from '../../utils/filterGenerator';
import './TiersTab.css';

export const TiersTab: React.FC = () => {
  const { t } = useTranslation();
  const { tiers, setSelectedItem, selectedItem, renameTier, removeItemFromTier } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTierId, setSelectedTierId] = useState<string | null>(null);
  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    Object.values(tiers).forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return ['All', ...Array.from(set).sort()];
  }, [tiers]);

  const filteredTiers = useMemo(() => {
    return Object.values(tiers).filter((tier) => {
      const matchesCategory = selectedCategory === 'All' || tier.category === selectedCategory;
      const matchesSearch = 
        tier.name.toLowerCase().includes(search.toLowerCase()) ||
        tier.items.some((it) => it.toLowerCase().includes(search.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [tiers, selectedCategory, search]);

  const activeTier: FilterTier | undefined = useMemo(() => {
    if (selectedTierId && tiers[selectedTierId]) {
      return tiers[selectedTierId];
    }
    return filteredTiers[0];
  }, [selectedTierId, tiers, filteredTiers]);

  const handleStartRename = (tier: FilterTier) => {
    setEditingTierId(tier.id);
    setEditingName(tier.name);
  };

  const handleFinishRename = (tierId: string) => {
    if (editingName.trim()) {
      renameTier(tierId, editingName.trim());
    }
    setEditingTierId(null);
  };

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
          <span className="tiers-counter">{filteredTiers.length}</span>
        </div>

        <div className="tiers-scrollable-list">
          {filteredTiers.length === 0 ? (
            <div className="tiers-empty-hint">{t('tiersTab.emptyCategory')}</div>
          ) : (
            filteredTiers.map((tier) => {
              const isSelected = activeTier?.id === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`tier-list-item ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedTierId(tier.id)}
                >
                  <div className="tier-item-info">
                    <span className="tier-item-name">{tier.name}</span>
                    <span className="tier-badge">
                      {tier.items.length} {t('tiersTab.pcsShort')}
                    </span>
                  </div>
                  {tier.style.hidden && (
                    <span className="tier-hidden-mark" title={t('tiersTab.hiddenTooltip')}>
                      🙈
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Права колонка: Деталі вибраного тегу */}
      <div className="tiers-detail-column">
        {activeTier ? (
          <>
            <div className="tier-detail-header">
              <div className="tier-detail-title-row">
                {editingTierId === activeTier.id ? (
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => handleFinishRename(activeTier.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleFinishRename(activeTier.id);
                      if (e.key === 'Escape') setEditingTierId(null);
                    }}
                    autoFocus
                    className="rule-card-name-input"
                  />
                ) : (
                  <h3 onClick={() => handleStartRename(activeTier)} title={t('tiersTab.renameTagTooltip')}>
                    🏷️ {activeTier.name} ✏️
                  </h3>
                )}

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {activeTier.category && (
                    <span className="tier-cat-tag">{activeTier.category}</span>
                  )}
                  <span className={`settings-status-text ${activeTier.style.hidden ? 'settings-status-hidden' : 'settings-status-visible'}`}>
                    {activeTier.style.hidden ? `🙈 ${t('tiersTab.statusHidden')}` : `👁️ ${t('tiersTab.statusVisible')}`}
                  </span>
                </div>
              </div>

              {/* Прев'ю */}
              <div className="settings-preview-wrapper" style={{ margin: '8px 0' }}>
                <div
                  className="settings-preview-text"
                  style={{
                    color: toRgbaString(activeTier.style.textColor, { r: 255, g: 255, b: 255, a: 255 }),
                    backgroundColor: toRgbaString(activeTier.style.backgroundColor, { r: 0, g: 0, b: 0, a: 200 }),
                    border: `1.5px solid ${toRgbaString(activeTier.style.borderColor, { r: 120, g: 120, b: 120, a: 255 })}`,
                    fontSize: `${(activeTier.style.fontSize ?? 32) * 0.6}px`
                  }}
                >
                  {activeTier.items[0] || activeTier.name}
                </div>
              </div>
            </div>

            {/* Список предметів під цим тегом */}
            <div className="tier-items-section">
              <div className="tier-items-header">
                <span>{t('tiersTab.itemsSectionHeader', { count: activeTier.items.length })}:</span>
              </div>

              <div className="tier-items-grid">
                {activeTier.items.map((itemName) => (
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
                      onClick={() => removeItemFromTier(activeTier.id, itemName)}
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
  );
};