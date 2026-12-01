import React from 'react'
import { useTranslation } from 'react-i18next'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useSearchQuery } from '../../context/SearchContext'
import { GLOBAL_RULES, GlobalRuleSection } from '../../utils/globalRulesConfig'
import './GeneralTab.css'

const SECTIONS: { id: GlobalRuleSection; titleKey: string }[] = [
  { id: 'basic', titleKey: 'generalTab.sectionBasic' },
  { id: 'rarity', titleKey: 'generalTab.sectionRarity' },
  { id: 'class', titleKey: 'generalTab.sectionClass' }
]

export const GeneralTab: React.FC = () => {
  const { t } = useTranslation()
  const selection = useStashSlotSelection()
  const searchQuery = useSearchQuery().trim().toLowerCase()

  return (
    <div className="general-tab-container">
      {SECTIONS.map((section) => {
        const rules = GLOBAL_RULES.filter((rule) => rule.section === section.id)

        return (
          <div key={section.id} className="section">
            <h3 className="section-title">{t(section.titleKey)}</h3>
            <div className="general-rules-grid">
              {rules.map((rule) => {
                const label = t(rule.labelKey)
                const desc = t(rule.descKey)
                const matchesSearch =
                  !searchQuery ||
                  label.toLowerCase().includes(searchQuery) ||
                  desc.toLowerCase().includes(searchQuery) ||
                  rule.rulePreview.toLowerCase().includes(searchQuery)

                const isSelected = selection.selectedItem === rule.id
                const isSameTag = selection.checkIsSameTag(rule.id)
                const isHidden = selection.checkIsHidden(rule.id)

                const classes = [
                  'general-rule-btn',
                  isSelected ? 'selected' : '',
                  isSameTag ? 'same-tier' : '',
                  isHidden ? 'is-hidden' : '',
                  !matchesSearch ? 'is-dimmed' : ''
                ]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <div
                    key={rule.id}
                    role="button"
                    tabIndex={0}
                    className={classes}
                    style={{ borderLeftColor: rule.accentColor }}
                    onClick={(e) => selection.handleSlotClick(rule.id, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        selection.handleSlotClick(
                          rule.id,
                          e as unknown as React.MouseEvent<HTMLDivElement>
                        )
                      }
                    }}
                  >
                    <div className="general-rule-header">
                      <span className="general-rule-title" style={{ color: rule.accentColor }}>
                        {label}
                      </span>
                      {isHidden && <span className="general-rule-hidden-icon">🙈</span>}
                    </div>
                    <div className="general-rule-desc">{desc}</div>
                    <code className="general-rule-code">{rule.rulePreview}</code>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
