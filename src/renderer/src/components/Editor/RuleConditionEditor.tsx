import React from 'react'
import { useTranslation } from 'react-i18next'
import { RuleOverride, FilterCondition, ConditionType, ComparisonOp } from '../../Store/useStore'

interface RuleConditionEditorProps {
  activeRule: RuleOverride
  onConditionChange: (
    ruleId: string,
    condId: string,
    field: keyof FilterCondition,
    val: FilterCondition[keyof FilterCondition]
  ) => void
}

export const RuleConditionEditor: React.FC<RuleConditionEditorProps> = ({
  activeRule,
  onConditionChange
}) => {
  const { t } = useTranslation()

  return (
    <div>
      <div className="settings-block-title">{t('ruleConditionEditor.triggerCondition')}</div>
      {activeRule.conditions.map((cond) => (
        <div key={cond.id} className="rule-condition-wrapper" style={{ marginBottom: '8px' }}>
          <div className="rule-condition-row">
            <select
              value={cond.type}
              onChange={(e) =>
                onConditionChange(activeRule.id, cond.id, 'type', e.target.value as ConditionType)
              }
              className="settings-select"
              style={{ flex: 1 }}
            >
              <option value="AreaLevel">{t('ruleConditionEditor.areaLevel')}</option>
              <option value="StackSize">{t('ruleConditionEditor.stackSize')}</option>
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

            <input
              type="number"
              value={cond.value}
              onChange={(e) =>
                onConditionChange(activeRule.id, cond.id, 'value', Number(e.target.value))
              }
              className="settings-select rule-value-input"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
