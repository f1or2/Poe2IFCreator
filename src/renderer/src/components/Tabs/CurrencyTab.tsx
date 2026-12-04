import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const CurrencyTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const basicCurrencyItems = useMemo(() => {
    const currency = items.filter((i) => i.categoryId === 'Currency')
    const basic = currency.filter((i) => i.group === 'Basic')
    const shards = currency.filter((i) => i.group === 'Shards')
    return [...basic, ...shards]
  }, [items])

  return (
    <div className="tab-container">
      <StashSection items={basicCurrencyItems} selection={selection} showTierBadges={true} />
    </div>
  )
}
