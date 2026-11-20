import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const UltimatumTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const ultimatumAugments = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Soul Core'),
    []
  )
  const ultimatumFragment = useMemo(
    () => items.filter((i) => i.categoryId === 'Map Fragments' && i.group === 'Ultimatum'),
    []
  )
  const ultimatumMap = useMemo(
    () => items.filter((i) => i.categoryId === 'Map' && i.group === 'Ultimatum'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Soul Core" items={ultimatumAugments} selection={selection} />
      <StashSection title="Ultimatum Fragment" items={ultimatumFragment} selection={selection} />
      <StashSection title="Ultimatum Map" items={ultimatumMap} selection={selection} />
    </div>
  )
}
