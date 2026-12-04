import React from 'react'
import { useTranslation } from 'react-i18next'
import {
  RuleOverride,
  FilterCondition,
  ConditionType,
  ComparisonOp,
  RarityValue
} from '../../Store/useStore'

interface RuleConditionEditorProps {
  activeRule: RuleOverride
  onConditionChange: (
    ruleId: string,
    condId: string,
    field: keyof FilterCondition,
    val: FilterCondition[keyof FilterCondition]
  ) => void
}

const RARITY_OPTIONS: RarityValue[] = ['Normal', 'Magic', 'Rare', 'Unique']
const ITEM_TIER_OPTIONS = [1, 2, 3, 4, 5] as const

export const RuleConditionEditor: React.FC<RuleConditionEditorProps> = ({
  activeRule,
  onConditionChange
}) => {
  const { t } = useTranslation()

  const handleTypeChange = (cond: FilterCondition, nextType: ConditionType): void => {
    onConditionChange(activeRule.id, cond.id, 'type', nextType)

    if (nextType === 'Rarity') {
      if (!RARITY_OPTIONS.includes(cond.value as RarityValue)) {
        onConditionChange(activeRule.id, cond.id, 'value', 'Rare')
      }
    } else if (nextType === 'UnidentifiedItemTier') {
      const numVal = Number(cond.value)
      if (!ITEM_TIER_OPTIONS.includes(numVal as (typeof ITEM_TIER_OPTIONS)[number])) {
        onConditionChange(activeRule.id, cond.id, 'value', 4)
      }
    } else if (typeof cond.value !== 'number' || Number.isNaN(cond.value)) {
      onConditionChange(activeRule.id, cond.id, 'value', nextType === 'ItemLevel' ? 80 : 64)
    }
  }

  return (
    <div>
      <div className="settings-block-title">{t('ruleConditionEditor.triggerCondition')}</div>
      {activeRule.conditions.map((cond) => {
        const isRarity = cond.type === 'Rarity'
        const isItemTier = cond.type === 'UnidentifiedItemTier'

        return (
          <div key={cond.id} className="rule-condition-wrapper" style={{ marginBottom: '8px' }}>
            <div className="rule-condition-row">
              <select
                value={cond.type}
                onChange={(e) => handleTypeChange(cond, e.target.value as ConditionType)}
                className="settings-select"
                style={{ flex: 1 }}
              >
                <option value="AreaLevel">{t('ruleConditionEditor.areaLevel')}</option>
                <option value="StackSize">{t('ruleConditionEditor.stackSize')}</option>
                <option value="ItemLevel">
                  {t('ruleConditionEditor.itemLevel', { defaultValue: 'Item Level' })}
                </option>
                <option value="Rarity">
                  {t('ruleConditionEditor.rarity', { defaultValue: 'Rarity' })}
                </option>
                <option value="UnidentifiedItemTier">
                  {t('ruleConditionEditor.unidentifiedItemTier', { defaultValue: 'Item Tier' })}
                </option>
              </select>

              <select
                value={cond.operator}
                onChange={(e) =>
                  onConditionChange(
                    activeRule.id,
                    cond.id,
                    'operator',
                    e.target.value as ComparisonOp
                  )
                }
                className="settings-select rule-operator-select"
              >
                <option value="<=">&le;</option>
                <option value=">=">&ge;</option>
                <option value="==">==</option>
                <option value="<">&lt;</option>
                <option value=">">&gt;</option>
              </select>

              {isRarity ? (
                <select
                  value={RARITY_OPTIONS.includes(cond.value as RarityValue) ? cond.value : 'Rare'}
                  onChange={(e) =>
                    onConditionChange(
                      activeRule.id,
                      cond.id,
                      'value',
                      e.target.value as RarityValue
                    )
                  }
                  className="settings-select rule-value-input"
                >
                  {RARITY_OPTIONS.map((rarity) => (
                    <option key={rarity} value={rarity}>
                      {rarity}
                    </option>
                  ))}
                </select>
              ) : isItemTier ? (
                <select
                  value={
                    ITEM_TIER_OPTIONS.includes(
                      Number(cond.value) as (typeof ITEM_TIER_OPTIONS)[number]
                    )
                      ? Number(cond.value)
                      : 4
                  }
                  onChange={(e) =>
                    onConditionChange(activeRule.id, cond.id, 'value', Number(e.target.value))
                  }
                  className="settings-select rule-value-input"
                >
                  {ITEM_TIER_OPTIONS.map((tier) => (
                    <option key={tier} value={tier}>
                      Tier {tier}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  value={
                    typeof cond.value === 'number' && !Number.isNaN(cond.value) ? cond.value : 64
                  }
                  onChange={(e) => {
                    const parsed = e.target.value === '' ? 0 : Number(e.target.value)
                    onConditionChange(
                      activeRule.id,
                      cond.id,
                      'value',
                      Number.isNaN(parsed) ? 0 : parsed
                    )
                  }}
                  className="settings-select rule-value-input"
                />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
