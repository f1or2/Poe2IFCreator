import React, { useState } from 'react';
import { useStore, RuleOverride, FilterCondition, ItemStyle } from '../../Store/useStore';
import { RuleConditionEditor } from './RuleConditionEditor';
import { RuleStyleOverrides } from './RuleStyleOverrides';
import './RuleEditorPanel.css';

export const RuleEditorPanel: React.FC = () => {
  const { selectedItem, styles, updateItemStyle, setIsAdvancedOpen } = useStore();
  const currentRules: RuleOverride[] = (selectedItem && styles[selectedItem]?.rules) || [];
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(currentRules[0]?.id || null);

  if (!selectedItem) return null;

  const activeRule = currentRules.find(r => r.id === selectedRuleId);

  const handleAddRule = () => {
    const newRule: RuleOverride = {
      id: `rule_${Date.now()}`,
      name: `Нове правило ${currentRules.length + 1}`,
      conditions: [{ id: `cond_${Date.now()}`, type: 'AreaLevel', operator: '<=', value: 64 }],
      style: { hidden: false }
    };
    const updated = [...currentRules, newRule];
    updateItemStyle(selectedItem, { rules: updated });
    setSelectedRuleId(newRule.id);
  };

  const handleRemoveRule = (ruleId: string) => {
    const updated = currentRules.filter(r => r.id !== ruleId);
    updateItemStyle(selectedItem, { rules: updated });
    if (selectedRuleId === ruleId) {
      setSelectedRuleId(updated[0]?.id || null);
    }
  };

  const handleNameChange = (ruleId: string, newName: string) => {
    const updated = currentRules.map(r => r.id === ruleId ? { ...r, name: newName } : r);
    updateItemStyle(selectedItem, { rules: updated });
  };

  const handleConditionChange = (
    ruleId: string, 
    condId: string, 
    field: keyof FilterCondition, 
    val: any
  ) => {
    const updated = currentRules.map(r => {
      if (r.id !== ruleId) return r;
      return {
        ...r,
        conditions: r.conditions.map(c => c.id === condId ? { ...c, [field]: val } : c)
      };
    });
    updateItemStyle(selectedItem, { rules: updated });
  };

  const handleRuleStyleUpdate = (ruleId: string, styleUpdates: Partial<ItemStyle>) => {
    const updated = currentRules.map(r => {
      if (r.id !== ruleId) return r;
      return { ...r, style: { ...r.style, ...styleUpdates } };
    });
    updateItemStyle(selectedItem, { rules: updated });
  };

  return (
    <div className="rule-editor-container">
      
      {/* HEADER */}
      <div className="rule-editor-header">
        <h3 className="settings-header">
          Правила для <span className="settings-header-highlight">{selectedItem}</span>
        </h3>
        <div className="rule-header-actions">
          <button 
            type="button" 
            onClick={() => setIsAdvancedOpen(false)} 
            className="rule-back-btn"
          >
            ⬅ Назад
          </button>
          <button type="button" onClick={handleAddRule} className="rule-add-btn">
            <span>+</span> Створити правило
          </button>
        </div>
      </div>

      {currentRules.length > 0 ? (
        <>
          {/* TABS (Список правил) */}
          <div className="rule-tabs-list">
            {currentRules.map((r) => (
              <div 
                key={r.id} 
                className={`rule-tab ${selectedRuleId === r.id ? 'rule-tab-active' : ''}`}
                onClick={() => setSelectedRuleId(r.id)}
              >
                <span>{r.name || 'Без назви'}</span>
                <button 
                  type="button" 
                  className="rule-tab-del" 
                  title="Видалити правило"
                  onClick={(e) => { e.stopPropagation(); handleRemoveRule(r.id); }}
                >
                  ✖
                </button>
              </div>
            ))}
          </div>

          {/* ACTIVE RULE EDITOR */}
          {activeRule && (
            <div className="rule-detail-card">
              
              <div>
                <div className="settings-block-title">Назва правила</div>
                <input 
                  type="text" 
                  value={activeRule.name || ''} 
                  onChange={(e) => handleNameChange(activeRule.id, e.target.value)}
                  className="rule-input-name"
                  placeholder="Наприклад: Для сюжетки"
                />
              </div>

              <RuleConditionEditor 
                activeRule={activeRule} 
                onConditionChange={handleConditionChange} 
              />

              {/* ДІЯ (ПОКАЗАТИ/СХОВАТИ) */}
              <div className="rule-action-section">
                <div className="settings-block-title">Що робити з предметом?</div>
                <label className="settings-checkbox-label rule-action-checkbox">
                  <input 
                    type="checkbox" 
                    checked={!activeRule.style.hidden}
                    onChange={(e) => handleRuleStyleUpdate(activeRule.id, { hidden: !e.target.checked })}
                    className="settings-checkbox-green"
                  />
                  Показувати
                </label>
              </div>

              {/* ПЕРЕВИЗНАЧЕННЯ СТИЛЮ */}
              {!activeRule.style.hidden && (
                <RuleStyleOverrides 
                  activeRule={activeRule} 
                  onUpdateStyle={handleRuleStyleUpdate} 
                />
              )}
              
            </div>
          )}
        </>
      ) : (
        /* EMPTY STATE */
        <div className="rule-empty-state">
          <div className="rule-empty-icon">📋</div>
          <div>Немає жодного правила для <b>{selectedItem}</b>.</div>
          <div className="rule-empty-subtext">Створіть правило, щоб налаштувати дроп за рівнем локації чи розміром стаку.</div>
        </div>
      )}

    </div>
  );
};