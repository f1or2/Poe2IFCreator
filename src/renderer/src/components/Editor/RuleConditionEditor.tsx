import React from 'react';
import { RuleOverride, FilterCondition, ConditionType, ComparisonOp } from '../../Store/useStore';

interface RuleConditionEditorProps {
  activeRule: RuleOverride;
  onConditionChange: (ruleId: string, condId: string, field: keyof FilterCondition, val: any) => void;
}

export const RuleConditionEditor: React.FC<RuleConditionEditorProps> = ({ 
  activeRule, 
  onConditionChange 
}) => {
  return (
    <div>
      <div className="settings-block-title">Умова спрацьовування</div>
      {activeRule.conditions.map(cond => (
        <div key={cond.id} className="rule-condition-wrapper" style={{ marginBottom: '8px' }}>
          <div className="rule-condition-row">
            <select 
              value={cond.type} 
              onChange={(e) => onConditionChange(activeRule.id, cond.id, 'type', e.target.value as ConditionType)}
              className="settings-select"
              style={{ flex: 1 }}
            >
              <option value="AreaLevel">Рівень зони</option>
              <option value="StackSize">Розмір стаку</option>
            </select>

            <select 
              value={cond.operator} 
              onChange={(e) => onConditionChange(activeRule.id, cond.id, 'operator', e.target.value as ComparisonOp)}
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
              onChange={(e) => onConditionChange(activeRule.id, cond.id, 'value', Number(e.target.value))}
              className="settings-select rule-value-input"
            />
          </div>
        </div>
      ))}
    </div>
  );
};