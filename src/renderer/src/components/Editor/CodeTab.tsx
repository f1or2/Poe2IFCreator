import React from 'react';
import { useTranslation } from 'react-i18next';
import './CodeTab.css'; 

interface CodeTabProps {
  filterText: string;
}

export const CodeTab: React.FC<CodeTabProps> = ({ filterText }) => {
  const { t } = useTranslation();

  return (
    <div className="code-tab-container">
      <div className="code-tab-header">
        <h3 className="code-tab-title">{t('codeTab.title')}</h3>
      </div>

      <textarea
        value={filterText}
        readOnly
        spellCheck={false}
        placeholder={t('codeTab.placeholder')}
        className="code-tab-textarea"
      />
    </div>
  );
};