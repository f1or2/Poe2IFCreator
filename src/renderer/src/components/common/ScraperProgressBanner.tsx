import React from 'react'
import { useTranslation } from 'react-i18next'
import { useItemsDbStore } from '../../Store/useItemsDbStore'

export const ScraperProgressBanner: React.FC = () => {
  const { t } = useTranslation()
  const isScraping = useItemsDbStore((s) => s.isScraping)
  const scraperProgress = useItemsDbStore((s) => s.scraperProgress)
  const cancelScraper = useItemsDbStore((s) => s.cancelScraper)

  if (!isScraping) return null

  const progressPercent =
    typeof scraperProgress?.percent === 'number'
      ? Math.min(100, Math.max(0, Math.round(scraperProgress.percent)))
      : 0

  return (
    <div className="scraper-progress-banner">
      <div className="scraper-progress-top">
        <span className="scraper-progress-text">
          {scraperProgress?.category
            ? `[${scraperProgress.categoryIndex ?? 0}/${scraperProgress.totalCategories ?? 0}] ${scraperProgress.category}${
                scraperProgress.itemName
                  ? ` (${scraperProgress.itemIndex ?? 0}/${scraperProgress.totalItems ?? 0}): ${scraperProgress.itemName}`
                  : ''
              }`
            : scraperProgress?.message || 'Парсинг бази предметів...'}
        </span>
        <span className="scraper-progress-percent">{progressPercent}%</span>
        <button
          type="button"
          onClick={() => void cancelScraper()}
          className="app-btn scraper-cancel-btn"
        >
          {t('app.cancel', { defaultValue: 'Скасувати' })}
        </button>
      </div>
      <div className="scraper-progress-track">
        <div className="scraper-progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>
    </div>
  )
}
