import { useEffect, useState, useRef, useCallback, type JSX } from 'react'
import { useTranslation } from 'react-i18next'
import { StashContainer } from './components/Stash/StashContainer'
import { EditorPanel } from './components/Editor/EditorPanel'
import { WelcomeScreen } from './components/Welcome/WelcomeScreen'
import { DialogOverlay } from './components/common/DialogOverlay'
import { useStore, ItemStyle, FilterTag } from './Store/useStore'
import { generateFilterText } from './utils/filterGenerator'
import { parseFilterText } from './utils/filterParser'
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
    markAsSaved,
    dialog,
    closeDialog,
    showAlert,
    showConfirm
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
    const handleBeforeUnload = (): void => {
      // Підтвердження закриття керується через project:request-close та DialogOverlay
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [])

  const serializeProject = useCallback((): string => {
    const data: FilterProjectData = {
      version: '1.1.0',
      projectName: projectName.trim() || 'my_filter_project',
      updatedAt: new Date().toISOString(),
      styles,
      tags
    }
    return JSON.stringify(data, null, 2)
  }, [projectName, styles, tags])

  const handleToggleLanguage = (): void => {
    const currentLang = i18n.resolvedLanguage || i18n.language || 'uk'
    const nextLang = currentLang.startsWith('uk') ? 'en' : 'uk'
    i18n.changeLanguage(nextLang)
    localStorage.setItem('app_language', nextLang)
  }

  const currentLang = i18n.resolvedLanguage || i18n.language || 'uk'
  const isUkrainian = currentLang.startsWith('uk')

  // Повертає true, якщо проєкт успішно збережено
  const saveProjectInternal = useCallback(async (): Promise<boolean> => {
    const content = serializeProject()

    if (!currentFilePath) {
      if (!window.api?.saveProjectFileAs) return false
      const savedPath = await window.api.saveProjectFileAs(projectName, content)
      if (savedPath) {
        setCurrentFilePath(savedPath)
        markAsSaved()
        return true
      }
      return false
    }

    if (!window.api?.saveProjectFile) return false
    await window.api.saveProjectFile(currentFilePath, content)
    markAsSaved()
    return true
  }, [serializeProject, currentFilePath, projectName, setCurrentFilePath, markAsSaved])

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
    await saveProjectInternal()
  }

  const performOpenFile = async (): Promise<void> => {
    if (!window.api?.openProjectFile) return
    const result = await window.api.openProjectFile()
    if (!result) return

    const isFilterFile = /\.filter$/i.test(result.filePath)
    if (isFilterFile && typeof result.content === 'string') {
      try {
        useStore.persist.clearStorage()
        const fileName =
          result.filePath
            .split(/[\\/]/)
            .pop()
            ?.replace(/\.filter$/i, '') || t('app.defaultFileName')

        const { styles: parsedStyles, tags: parsedTags } = parseFilterText(result.content)
        setAllStylesAndTags(parsedStyles, parsedTags)
        setProjectName(fileName)
        setCurrentFilePath(null)
        setIsProjectOpen(true)
      } catch {
        showAlert(t('app.readProjectFileError'))
      }
      return
    }

    try {
      const cleanContent =
        typeof result.content === 'string' ? result.content.replace(/^\uFEFF/, '') : result.content
      const parsed: FilterProjectData =
        typeof cleanContent === 'string' ? JSON.parse(cleanContent) : cleanContent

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
        setIsProjectOpen(true)
      } else {
        showAlert(t('app.invalidProjectFileFormat'))
      }
    } catch {
      showAlert(t('app.readProjectFileError'))
    }
  }

  // 3. ВІДКРИТИ ПРОЄКТ АБО .FILTER
  const handleOpen = async (): Promise<void> => {
    setIsMenuOpen(false)
    if (isDirty) {
      showConfirm({
        message: t('app.confirmUnsavedOpen'),
        confirmLabel: t('app.openWithoutSaving', { defaultValue: 'Відкрити без збереження' }),
        saveAndExitLabel: t('app.saveAndOpen', { defaultValue: 'Зберегти та відкрити' }),
        onConfirm: () => {
          void performOpenFile()
        },
        onSaveAndExit: async () => {
          const saved = await saveProjectInternal()
          if (saved) {
            await performOpenFile()
          }
        }
      })
      return
    }
    await performOpenFile()
  }

  // 4. ЕКСПОРТ .FILTER
  const handleExportFilter = async (): Promise<void> => {
    if (!window.api?.exportGameFilter) return
    const content = generateFilterText(styles, tags)
    await window.api.exportGameFilter(projectName, content)
  }

  const handleCloseProject = (): void => {
    if (isDirty) {
      showConfirm({
        message: t('app.confirmUnsavedHome'),
        confirmLabel: t('app.exitWithoutSaving', { defaultValue: 'Вийти без збереження' }),
        saveAndExitLabel: t('app.saveAndExit', { defaultValue: 'Зберегти та вийти' }),
        onConfirm: () => setIsProjectOpen(false),
        onSaveAndExit: async () => {
          const saved = await saveProjectInternal()
          if (saved) {
            setIsProjectOpen(false)
          }
        }
      })
      return
    }
    setIsProjectOpen(false)
  }

  // Закриття вікна Electron через кастомний оверлей
  useEffect(() => {
    if (!window.api?.onRequestCloseConfirmation) return

    const unsubscribe = window.api.onRequestCloseConfirmation(() => {
      if (!isDirty) {
        window.api?.forceCloseWindow?.()
        return
      }

      showConfirm({
        message: t('app.confirmUnsavedClose', {
          defaultValue: t('app.confirmUnsavedHome')
        }),
        confirmLabel: t('app.exitWithoutSaving', { defaultValue: 'Вийти без збереження' }),
        saveAndExitLabel: t('app.saveAndExit', { defaultValue: 'Зберегти та вийти' }),
        isDanger: true,
        onConfirm: () => {
          window.api?.forceCloseWindow?.()
        },
        onSaveAndExit: async () => {
          const saved = await saveProjectInternal()
          if (saved) {
            window.api?.forceCloseWindow?.()
          }
        }
      })
    })

    return unsubscribe
  }, [isDirty, showConfirm, t, saveProjectInternal])

  const handleNameSubmit = (): void => {
    if (tempName.trim()) {
      setProjectName(tempName.trim())
    } else {
      setTempName(projectName)
    }
    setIsEditingName(false)
  }

  return (
    <>
      {!isProjectOpen ? (
        <WelcomeScreen />
      ) : (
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
                  <span style={{ fontSize: '10px', marginLeft: '2px' }}>
                    {isMenuOpen ? '▲' : '▼'}
                  </span>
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
      )}

      <DialogOverlay dialog={dialog} onClose={closeDialog} />
    </>
  )
}

export default App
