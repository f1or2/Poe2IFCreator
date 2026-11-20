import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const ExpeditionTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const expeditionCurrency = useMemo(
    () =>
      items.filter((i) => {
        return (
          i.categoryId === 'Currency' &&
          i.group === 'Expedition' &&
          !i.name.toLowerCase().includes('triskelion')
        )
      }),
    []
  )

  const expeditionAugment = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Expedition'),
    []
  )
  const expeditionOmens = useMemo(
    () => items.filter((i) => i.categoryId === 'Omen' && i.group === 'Expedition'),
    []
  )

  const expeditionFragment = useMemo(() => {
    const fragments = items.filter((i) => {
      const isTriskelion = i.name.toLowerCase().includes('triskelion')
      const isFragment =
        i.categoryId.includes('Map Fragment') || i.categoryId === 'Expedition Logbook'
      return i.group === 'Expedition' && (isFragment || isTriskelion)
    })

    return fragments.sort((a, b) => {
      const customOrder: Record<string, number> = {
        'expedition logbook': 3,
        'shattered triskelion': 1,
        'the triskelion reforged': 2
      }
      const weightA = customOrder[a.name.toLowerCase()] || 99
      const weightB = customOrder[b.name.toLowerCase()] || 99
      return weightA - weightB
    })
  }, [])

  return (
    <div className="tab-container">
      <StashSection title="Expedition Currency" items={expeditionCurrency} selection={selection} />
      <StashSection title="Expedition Augments" items={expeditionAugment} selection={selection} />
      <StashSection title="Expedition Omens" items={expeditionOmens} selection={selection} />
      <StashSection title="Expedition Fragments" items={expeditionFragment} selection={selection} />
    </div>
  )
}
