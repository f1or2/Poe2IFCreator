import React from 'react';
import './CodeTab.css'; 

interface CodeTabProps {
  filterText: string;
}

export const CodeTab: React.FC<CodeTabProps> = ({ filterText }) => {
  return (
    <div className="code-tab-container">
      <div className="code-tab-header">
        <h3 className="code-tab-title">Згенерований код фільтра</h3>
      </div>

      <textarea
        value={filterText}
        readOnly
        spellCheck={false}
        placeholder="Фільтр ще не створено..."
        className="code-tab-textarea"
      />
    </div>
  );
};