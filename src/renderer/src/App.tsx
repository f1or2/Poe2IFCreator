import { useEffect, useState, useRef, type JSX } from 'react'
import { useTranslation } from 'react-i18next'
import { StashContainer } from './components/Stash/StashContainer'
import { EditorPanel } from './components/Editor/EditorPanel'
import { WelcomeScreen } from './components/Welcome/WelcomeScreen'
import { useStore, ItemStyle, FilterTag } from './Store/useStore'
import { generateFilterText } from './utils/filterGenerator'
import './App.css'

export interface FilterProjectData {
  version: string
  projectName: string
  updatedAt: string
  styles: Record<string, ItemStyle>
  tags?: Record<string, FilterTag>
  tiers?: Record<string, FilterTag> // Для зворотної сумісності зі старими збереженнями
}

function App(): JSX.Element {
  const { t, i18n } = useTranslation()
  const {
    isProjectOpen,
    setIsProjectOpen,
    projectName,
    setProjectName,
    currentFilePath,
    setCurrentFilePath,
    isAdvancedOpen,
    isDirty,
    styles,
    tags,
    setAllStylesAndTags,
    markAsSaved
  } = useStore()

  const [isEditingName, setIsEditingName] = useState(false)
  const [tempName, setTempName] = useState(projectName)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent): void => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent): void => {
      if (isDirty) {
        if (window.api?.askCloseConfirmation) {
          const shouldClose = window.api.askCloseConfirmation()
          if (!shouldClose) {
            e.preventDefault()
            e.returnValue = false
          }
        } else {
          e.preventDefault()
          e.returnValue = ''
        }
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  if (!isProjectOpen) {
    return <WelcomeScreen />
  }

  const serializeProject = (): string => {
    const data: FilterProjectData = {
      version: '1.1.0',
      projectName: projectName.trim() || 'my_filter_project',
      updatedAt: new Date().toISOString(),
      styles,
      tags
    }
    return JSON.stringify(data, null, 2)
  }

  const handleToggleLanguage = (): void => {
    const currentLang = i18n.resolvedLanguage || i18n.language || 'uk'
    const nextLang = currentLang.startsWith('uk') ? 'en' : 'uk'
    i18n.changeLanguage(nextLang)
    localStorage.setItem('app_language', nextLang)
  }

  const currentLang = i18n.resolvedLanguage || i18n.language || 'uk'
  const isUkrainian = currentLang.startsWith('uk')

  // 1. ЗБЕРЕГТИ ЯК...
  const handleSaveAs = async (): Promise<void> => {
    setIsMenuOpen(false)
    if (!window.api?.saveProjectFileAs) return
    const content = serializeProject()
    const savedPath = await window.api.saveProjectFileAs(projectName, content)
    if (savedPath) {
      setCurrentFilePath(savedPath)
      markAsSaved()
    }
  }

  // 2. ЗБЕРЕГТИ
  const handleSave = async (): Promise<void> => {
    setIsMenuOpen(false)
    if (!currentFilePath) {
      await handleSaveAs()
      return
    }
    if (window.api?.saveProjectFile) {
      await window.api.saveProjectFile(currentFilePath, serializeProject())
      markAsSaved()
    }
  }

  // 3. ВІДКРИТИ ПРОЄКТ (з підтримкою як нових tags, так і старих tiers)
  const handleOpen = async (): Promise<void> => {
    setIsMenuOpen(false)
    if (isDirty) {
      const confirmOpen = window.confirm(t('app.confirmUnsavedOpen'))
      if (!confirmOpen) return
    }

    if (window.api?.openProjectFile) {
      const result = await window.api.openProjectFile()
      if (!result) return
      try {
        const parsed: FilterProjectData = JSON.parse(result.content)
        if (parsed && typeof parsed.styles === 'object') {
          useStore.persist.clearStorage()

          const fileName =
            result.filePath
              .split(/[\\/]/)
              .pop()
              ?.replace(/\.(poe2proj|json)$/i, '') || t('app.defaultFileName')
          const loadedTags = parsed.tags || parsed.tiers || {}

          setAllStylesAndTags(parsed.styles || {}, loadedTags)
          setProjectName(parsed.projectName || fileName)
          setCurrentFilePath(result.filePath)
        } else {
          alert(t('app.invalidProjectFileFormat'))
        }
      } catch {
        alert(t('app.readProjectFileError'))
      }
    }
  }

  // 4. ЕКСПОРТ .FILTER
  const handleExportFilter = async (): Promise<void> => {
    if (!window.api?.exportGameFilter) return
    const content = generateFilterText(styles, tags)
    await window.api.exportGameFilter(projectName, content)
  }

  const handleCloseProject = (): void => {
    if (isDirty) {
      const confirmClose = window.confirm(t('app.confirmUnsavedHome'))
      if (!confirmClose) return
    }
    setIsProjectOpen(false)
  }

  const handleNameSubmit = (): void => {
    if (tempName.trim()) {
      setProjectName(tempName.trim())
    } else {
      setTempName(projectName)
    }
    setIsEditingName(false)
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-left">
          <button
            type="button"
            onClick={handleCloseProject}
            className="app-home-btn"
            title={t('app.homeBtnTitle')}
          >
            🏠 {t('app.homeBtn')}
          </button>
          <span className="app-header-divider">|</span>
          {isEditingName ? (
            <input
              type="text"
              autoFocus
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleNameSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleNameSubmit()
                if (e.key === 'Escape') {
                  setTempName(projectName)
                  setIsEditingName(false)
                }
              }}
              className="app-name-input"
            />
          ) : (
            <div
              onClick={() => {
                setTempName(projectName)
                setIsEditingName(true)
              }}
              className="app-project-name-badge"
              title={t('app.editProjectNameTooltip')}
            >
              <span className="app-project-title">📁 {projectName}</span>
              <span className="app-edit-icon">✏️</span>
            </div>
          )}
          {isDirty && <span className="app-unsaved-badge">● {t('app.unsavedBadge')}</span>}
        </div>

        <div className="app-header-right">
          <button
            type="button"
            onClick={handleToggleLanguage}
            className="app-btn app-lang-btn"
            title={t('app.toggleLanguageTooltip')}
          >
            {isUkrainian ? '🇺🇦 UA' : '🇬🇧 EN'}
          </button>

          <div className="app-dropdown-container" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`app-btn ${isMenuOpen ? 'app-btn-active' : ''}`}
            >
              📁 {t('app.fileMenu')}{' '}
              <span style={{ fontSize: '10px', marginLeft: '2px' }}>{isMenuOpen ? '▲' : '▼'}</span>
            </button>

            {isMenuOpen && (
              <div className="app-dropdown-menu">
                <button type="button" onClick={handleOpen} className="app-dropdown-item">
                  <span>📂</span> {t('app.openProject')}
                </button>
                <button type="button" onClick={handleSave} className="app-dropdown-item">
                  <span>💾</span> {t('app.save')}
                </button>
                <button type="button" onClick={handleSaveAs} className="app-dropdown-item">
                  <span>📋</span> {t('app.saveAs')}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportFilter}
            className="app-btn app-btn-primary"
            title={t('app.exportFilterTooltip')}
          >
            📥 {t('app.exportFilter')}
          </button>
        </div>
      </header>

      <div className="app-workspace">
        <div
          className={`app-stash-column ${isAdvancedOpen ? 'hidden' : ''}`}
          style={{ width: isAdvancedOpen ? '0%' : '60%', opacity: isAdvancedOpen ? 0 : 1 }}
        >
          {!isAdvancedOpen && (
            <div className="app-stash-inner">
              <StashContainer />
            </div>
          )}
        </div>

        <div className="app-editor-column" style={{ width: isAdvancedOpen ? '100%' : '40%' }}>
          <EditorPanel />
        </div>
      </div>
    </div>
  )
}

export default App
