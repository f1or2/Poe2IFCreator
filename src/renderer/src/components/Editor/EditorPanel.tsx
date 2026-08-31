import React, { useState } from 'react';
import { useStore } from '../../Store/useStore';
import { generateFilterText } from '../../utils/filterGenerator';
import { SettingsTab } from './SettingsTab';
import { TiersTab } from './TiersTab';
import { CodeTab } from './CodeTab';
import './EditorPanel.css';

type EditorTabId = 'settings' | 'tiers' | 'code';

export const EditorPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('settings');
  const [filterText, setFilterText] = useState('');
  const [isManualEdit, setIsManualEdit] = useState(false);
  const { styles, tiers } = useStore();

  const handleTabChange = (tab: EditorTabId) => {
    if (tab === 'code') {
      setFilterText(generateFilterText(styles, tiers));
    }
    setActiveTab(tab);
  };

  const handleSave = () => {
    // Оновлюємо згенерований код з актуального стану
    const generatedText = generateFilterText(styles, tiers);
    setFilterText(generatedText);
    useStore.getState().markAsSaved();
  };

  const getNavBtnClass = (tab: EditorTabId) => {
    return `editor-panel-nav-btn ${activeTab === tab ? 'editor-panel-nav-btn-active' : 'editor-panel-nav-btn-inactive'}`;
  };

  return (
    <div className="editor-panel-container">
      <div className="editor-panel-nav">
        <button 
          type="button" 
          onClick={() => handleTabChange('settings')} 
          className={getNavBtnClass('settings')}
        >
          ⚙️ Налаштування
        </button>

        <button 
          type="button" 
          onClick={() => handleTabChange('tiers')} 
          className={getNavBtnClass('tiers')}
        >
          🏷️ Теги
        </button>

        <button 
          type="button" 
          onClick={() => handleTabChange('code')} 
          className={getNavBtnClass('code')}
        >
          📝 Код
        </button>
        
        <button 
          type="button" 
          onClick={handleSave} 
          className="editor-panel-nav-btn editor-panel-nav-btn-inactive editor-panel-nav-btn-save"
          title="Оновити код фільтра згідно з налаштуваннями"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            width="15" 
            height="15" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="editor-panel-save-icon"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg> Зберегти стиль
        </button>
      </div>

      <div className="editor-panel-content">
        {activeTab === 'settings' && <SettingsTab />}
        {activeTab === 'tiers' && <TiersTab />}
        {activeTab === 'code' && (
          <CodeTab 
            filterText={filterText} 
            setFilterText={setFilterText} 
            isManualEdit={isManualEdit} 
            setIsManualEdit={setIsManualEdit} 
          />
        )}
      </div>
    </div>
  );
};