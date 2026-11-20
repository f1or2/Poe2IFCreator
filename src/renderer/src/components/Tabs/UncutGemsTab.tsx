import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

const items = itemsData as ItemRecord[]

export const UncutGemsTab: React.FC = () => {
  const selection = useStashSlotSelection()

  const UncutSkillGems = useMemo(
    () => items.filter((i) => i.categoryId === 'Uncut Gem' && i.group === 'Skill Gems'),
    []
  )
  const UncutSpiritGems = useMemo(
    () => items.filter((i) => i.categoryId === 'Uncut Gem' && i.group === 'Spirit Gems'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Uncut Skill Gems" items={UncutSkillGems} selection={selection} />
      <StashSection title="Uncut Spirit Gems" items={UncutSpiritGems} selection={selection} />
    </div>
  )
}
