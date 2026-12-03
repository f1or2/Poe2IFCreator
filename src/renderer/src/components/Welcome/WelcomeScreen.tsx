import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore, ItemStyle, FilterTag } from '../../Store/useStore'
import { parseFilterText } from '../../utils/filterParser'
import './WelcomeScreen.css'

export interface FilterProjectData {
  version: string
  projectName?: string
  updatedAt: string
  styles: Record<string, ItemStyle>
  tags?: Record<string, FilterTag>
  tiers?: Record<string, FilterTag>
}

interface OpenProjectFileResult {
  filePath: string
  content: string | FilterProjectData
}

interface WelcomeWindowApi {
  openProjectFile?: () => Promise<OpenProjectFileResult | null>
}

export const WelcomeScreen: React.FC = () => {
  const { t } = useTranslation()
  const {
    createNewProject,
    setAllStylesAndTags,
    setProjectName,
    setCurrentFilePath,
    setIsProjectOpen,
    hasActiveSession,
    projectName,
    dialog,
    showAlert
  } = useStore()
  const [newProjectNameInput, setNewProjectNameInput] = useState('')
  const [isCreatingNew, setIsCreatingNew] = useState(false)

  useEffect(() => {
    if (!hasActiveSession || isCreatingNew || dialog) return

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setIsProjectOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hasActiveSession, isCreatingNew, dialog, setIsProjectOpen])

  const handleStartNew = (e: React.FormEvent): void => {
    e.preventDefault()
    const name = newProjectNameInput.trim() || t('welcome.defaultProjectName')
    createNewProject(name)
  }

  const handleOpenNative = async (): Promise<void> => {
    try {
      const api = (window as unknown as { api?: WelcomeWindowApi }).api
      if (api?.openProjectFile) {
        const result = await api.openProjectFile()
        if (!result) return

        const isFilterFile = /\.filter$/i.test(result.filePath)
        if (isFilterFile && typeof result.content === 'string') {
          useStore.persist.clearStorage()
          const fileName =
            result.filePath
              .split(/[\\/]/)
              .pop()
              ?.replace(/\.filter$/i, '') || t('welcome.defaultFallbackName')

          const { styles: parsedStyles, tags: parsedTags } = parseFilterText(result.content)
          setAllStylesAndTags(parsedStyles, parsedTags)
          setProjectName(fileName)
          setCurrentFilePath(null)
          setIsProjectOpen(true)
          return
        }

        const cleanContent =
          typeof result.content === 'string'
            ? result.content.replace(/^\uFEFF/, '')
            : result.content

        const parsed: FilterProjectData =
          typeof cleanContent === 'string' ? JSON.parse(cleanContent) : cleanContent

        if (parsed && typeof parsed.styles === 'object') {
          useStore.persist.clearStorage()

          const fileName =
            result.filePath
              .split(/[\\/]/)
              .pop()
              ?.replace(/\.(poe2proj|json)$/i, '') || t('welcome.defaultFallbackName')

          setAllStylesAndTags(parsed.styles || {}, parsed.tags || parsed.tiers || {})
          setProjectName(parsed.projectName || fileName)
          setCurrentFilePath(result.filePath)
          setIsProjectOpen(true)
        } else {
          throw new Error('Invalid file structure')
        }
      }
    } catch (error) {
      console.error('Помилка читання файлу:', error)
      showAlert(t('welcome.readErrorAlert'))
    }
  }

  return (
    <div
      className="welcome-container"
      onClick={() => {
        if (hasActiveSession && !isCreatingNew) {
          setIsProjectOpen(true)
        }
      }}
    >
      <div className="welcome-card" onClick={(e) => e.stopPropagation()}>
        {hasActiveSession && (
          <div className="welcome-top-bar">
            <button
              type="button"
              onClick={() => setIsProjectOpen(true)}
              className="welcome-back-btn"
            >
              ← {t('welcome.backToProjectBtn', { project: projectName })} (Esc)
            </button>
          </div>
        )}

        <div className="welcome-icon">⚔️</div>
        <h1 className="welcome-title">PoE2 Item Filter Creator</h1>
        <p className="welcome-subtitle">{t('welcome.subtitle')}</p>

        {!isCreatingNew ? (
          <div className="welcome-actions">
            <button
              type="button"
              onClick={() => setIsCreatingNew(true)}
              className="welcome-action-btn"
            >
              <span className="welcome-btn-icon">✨</span>
              <div className="welcome-btn-text">
                <div className="welcome-btn-title">{t('welcome.createNewTitle')}</div>
                <div className="welcome-btn-desc">{t('welcome.createNewDesc')}</div>
              </div>
            </button>

            <button type="button" onClick={handleOpenNative} className="welcome-action-btn">
              <span className="welcome-btn-icon">📂</span>
              <div className="welcome-btn-text">
                <div className="welcome-btn-title">{t('welcome.openFileTitle')}</div>
                <div className="welcome-btn-desc">{t('welcome.openFileDesc')}</div>
              </div>
            </button>
          </div>
        ) : (
          <form onSubmit={handleStartNew} className="welcome-form">
            <div className="welcome-input-group">
              <label className="welcome-label">{t('welcome.projectNameLabel')}</label>
              <input
                type="text"
                autoFocus
                value={newProjectNameInput}
                onChange={(e) => setNewProjectNameInput(e.target.value)}
                placeholder={t('welcome.projectNamePlaceholder')}
                className="welcome-input"
              />
            </div>

            <div className="welcome-form-buttons">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="welcome-cancel-btn"
              >
                {t('welcome.cancelBtn')}
              </button>
              <button type="submit" className="welcome-submit-btn">
                {t('welcome.startBtn')} 🚀
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
