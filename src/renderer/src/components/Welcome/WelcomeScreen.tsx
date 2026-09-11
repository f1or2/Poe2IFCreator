import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, ItemStyle, FilterTier } from '../../Store/useStore';
import './WelcomeScreen.css';

export interface FilterProjectData {
  version: string;
  projectName?: string;
  updatedAt: string;
  styles: Record<string, ItemStyle>;
  tiers?: Record<string, FilterTier>;
}

declare global {
  interface Window {
    api: any;
  }
}

export const WelcomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const { createNewProject, setAllStylesAndTiers, setProjectName, setCurrentFilePath, setIsProjectOpen } = useStore();
  const [newProjectNameInput, setNewProjectNameInput] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const handleStartNew = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newProjectNameInput.trim() || t('welcome.defaultProjectName');
    createNewProject(name);
  };

  const handleOpenNative = async () => {
    try {
      if (window.api?.openProjectFile) {
        const result = await window.api.openProjectFile();
        if (!result) return; 

        const cleanContent = typeof result.content === 'string' 
          ? result.content.replace(/^\uFEFF/, '') 
          : result.content;
          
        const parsed: FilterProjectData = typeof cleanContent === 'string' 
          ? JSON.parse(cleanContent) 
          : cleanContent;

        if (parsed && typeof parsed.styles === 'object') {
          useStore.persist.clearStorage();

          const fileName = result.filePath.split(/[\\/]/).pop()?.replace(/\.(poe2proj|json)$/i, '') || t('welcome.defaultFallbackName');
          
          setAllStylesAndTiers(parsed.styles || {}, parsed.tiers || {});
          setProjectName(parsed.projectName || fileName);
          setCurrentFilePath(result.filePath);
          setIsProjectOpen(true);
        } else {
          throw new Error('Invalid file structure');
        }
      }
    } catch (error) {
      console.error("Помилка читання файлу:", error);
      alert(t('welcome.readErrorAlert'));
    }
  };

  return (
    <div className="welcome-container">
      <div className="welcome-card">
        <div className="welcome-icon">⚔️</div>
        <h1 className="welcome-title">PoE2 Item Filter Creator</h1>
        <p className="welcome-subtitle">
          {t('welcome.subtitle')}
        </p>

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

            <button
              type="button"
              onClick={handleOpenNative}
              className="welcome-action-btn"
            >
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
  );
};