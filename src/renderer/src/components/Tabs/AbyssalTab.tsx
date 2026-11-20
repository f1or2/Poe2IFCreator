import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const AbyssalTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const abyssCurrency = useMemo(
    () => items.filter((i) => i.categoryId === 'Currency' && i.group === 'Abyssal'),
    []
  )
  const abyssOmens = useMemo(
    () => items.filter((i) => i.categoryId === 'Omen' && i.group === 'Abyssal'),
    []
  )
  const abyssAugment = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Abyssal'),
    []
  )
  const abyssFragment = useMemo(
    () => items.filter((i) => i.categoryId === 'Map Fragments' && i.group === 'Abyssal'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Abyss Currency" items={abyssCurrency} selection={selection} />
      <StashSection title="Abyss Omens" items={abyssOmens} selection={selection} />
      <StashSection title="Abyss Augments" items={abyssAugment} selection={selection} />
      <StashSection title="Abyss Fragments" items={abyssFragment} selection={selection} />
    </div>
  )
}
