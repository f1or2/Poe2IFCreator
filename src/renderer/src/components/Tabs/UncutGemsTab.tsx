import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const UncutGemsTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const UncutSkillGems = useMemo(
    () => items.filter((i) => i.categoryId === 'Uncut Gem' && i.group === 'Skill Gems'),
    [items]
  )
  const UncutSpiritGems = useMemo(
    () => items.filter((i) => i.categoryId === 'Uncut Gem' && i.group === 'Spirit Gems'),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Uncut Skill Gems" items={UncutSkillGems} selection={selection} />
      <StashSection title="Uncut Spirit Gems" items={UncutSpiritGems} selection={selection} />
    </div>
  )
}
