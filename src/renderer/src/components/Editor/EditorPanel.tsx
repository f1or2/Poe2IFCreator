import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../Store/useStore';
import { generateFilterText } from '../../utils/filterGenerator';
import { SettingsTab } from './SettingsTab';
import { TiersTab } from './TiersTab';
import { CodeTab } from './CodeTab';
import './EditorPanel.css';

type EditorTabId = 'settings' | 'tiers' | 'code';

export const EditorPanel: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');
  const { styles, tiers } = useStore();

  const handleTabChange = (tab: EditorTabId) => {
    setActiveTab(tab);
  };

  const getNavBtnClass = (tab: EditorTabId) => {
    return `editor-panel-nav-btn ${activeTab === tab ? 'editor-panel-nav-btn-active' : 'editor-panel-nav-btn-inactive'}`;
  };

  const currentFilterText = activeTab === 'code' ? generateFilterText(styles, tiers) : '';

  return (
    <div className="editor-panel-container">
      <div className="editor-panel-nav">
        <button 
          type="button" 
          onClick={() => handleTabChange('settings')} 
          className={getNavBtnClass('settings')}
        >
          ⚙️ {t('editorPanel.settingsTab')}
        </button>

        <button 
          type="button" 
          onClick={() => handleTabChange('tiers')} 
          className={getNavBtnClass('tiers')}
        >
          🏷️ {t('editorPanel.tiersTab')}
        </button>

        <button 
          type="button" 
          onClick={() => handleTabChange('code')} 
          className={getNavBtnClass('code')}
        >
          📝 {t('editorPanel.codeTab')}
        </button>
      </div>

      <div className="editor-panel-content">
        {activeTab === 'settings' && <SettingsTab />}
        {activeTab === 'tiers' && <TiersTab />}
        {activeTab === 'code' && (
          <CodeTab filterText={currentFilterText} />
        )}
      </div>
    </div>
  );   
};