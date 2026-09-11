import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RuleOverride, FilterCondition, ItemStyle } from '../../Store/useStore';
import { RuleConditionEditor } from './RuleConditionEditor';
import { RuleStyleOverrides } from './RuleStyleOverrides';
import { HoldDeleteButton } from './HoldDeleteButton';

interface RuleCardItemProps {
  rule: RuleOverride;
  index: number;
  onNameChange: (ruleId: string, newName: string) => void;
  onRemoveRule: (ruleId: string) => void;
  onConditionChange: (ruleId: string, condId: string, field: keyof FilterCondition, val: any) => void;
  onRuleStyleUpdate: (ruleId: string, styleUpdates: Partial<ItemStyle>) => void;
}

export const RuleCardItem: React.FC<RuleCardItemProps> = ({
  rule,
  index,
  onNameChange,
  onRemoveRule,
  onConditionChange,
  onRuleStyleUpdate,
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`rule-card ${isOpen ? 'is-open' : 'is-collapsed'}`}>
      
      <div 
        className="rule-card-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="rule-card-header-left">
          <span className="rule-card-badge">#{index + 1}</span>
          <input 
            type="text" 
            value={rule.name || ''} 
            onChange={(e) => onNameChange(rule.id, e.target.value)} 
            onClick={(e) => e.stopPropagation()} 
            className="rule-card-name-input"
            placeholder={t('ruleCard.ruleNamePlaceholder')}
          />
        </div>

        <div className="rule-card-header-right">
          <div className={`rule-card-arrow ${isOpen ? 'is-open' : ''}`}>▼</div>
          
          {/* Кнопка видалення із затисканням */}
          <HoldDeleteButton 
            onDelete={() => onRemoveRule(rule.id)} 
            holdDuration={5000} 
          />
        </div>
      </div>

      {isOpen && (
        <div className="rule-card-body">
          <RuleConditionEditor 
            activeRule={rule} 
            onConditionChange={onConditionChange} 
          />

          <div className="rule-action-section">
            <label className="settings-checkbox-label">
              <input 
                type="checkbox" 
                checked={!rule.style.hidden}
                onChange={(e) => onRuleStyleUpdate(rule.id, { hidden: !e.target.checked })}
                className="settings-checkbox-green"
              />
              {t('ruleCard.showOnCondition')}
            </label>
          </div>

          {!rule.style.hidden && (
            <RuleStyleOverrides 
              activeRule={rule} 
              onUpdateStyle={onRuleStyleUpdate} 
            />
          )}
        </div>
      )}
    </div>
  );
};