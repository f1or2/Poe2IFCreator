import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const BreachTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const breachCurrency = useMemo(() => {
    const rawCurrency = items.filter((i) => i.categoryId === 'Currency' && i.group === 'Breach')
    const breachstone = items.find((i) => i.id === 'Breachstone')
    const splinterIndex = rawCurrency.findIndex((i) => i.id.toLowerCase().includes('splinter'))

    if (breachstone && splinterIndex !== -1) {
      const result = [...rawCurrency]
      result.splice(splinterIndex + 1, 0, breachstone)
      return result
    }
    return breachstone ? [breachstone, ...rawCurrency] : rawCurrency
  }, [])

  const breachRings = useMemo(
    () => items.filter((i) => i.categoryId.includes('Ring') && i.group === 'Breach'),
    []
  )
  const breachAmulets = useMemo(
    () => items.filter((i) => i.categoryId.includes('Amulet') && i.group === 'Breach'),
    []
  )
  const breachBelts = useMemo(
    () => items.filter((i) => i.categoryId.includes('Belt') && i.group === 'Breach'),
    []
  )
  const breachFragment = useMemo(
    () => items.filter((i) => i.categoryId.includes('Map Fragment') && i.group === 'Breach'),
    []
  )
  const wombgifts = useMemo(
    () => items.filter((i) => i.categoryId === 'Wombgifts' && i.group === 'Breach'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Breach Currency" items={breachCurrency} selection={selection} />
      <StashSection title="Breach Rings" items={breachRings} selection={selection} />
      <StashSection title="Breach Amulets" items={breachAmulets} selection={selection} />
      <StashSection title="Breach Belts" items={breachBelts} selection={selection} />
      <StashSection title="Wombgifts" items={wombgifts} selection={selection} />
      <StashSection title="Breach Fragments" items={breachFragment} selection={selection} />
    </div>
  )
}
