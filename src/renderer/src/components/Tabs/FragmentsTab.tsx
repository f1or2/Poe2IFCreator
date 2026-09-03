import React, { useState } from 'react';
import { Slot } from '../Stash/Slot';
import { FRAGMENTS_LAYOUT } from '../../constants/layoutConstants';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import './FragmentsTab.css';
import '../Stash/Slot.css'; 

const getFragmentIcon = (id: string) => {
  return new URL(`../../assets/img/fragments/fragments/${id}.png`, import.meta.url).href;
};

type FragmentsSubTab = 'fragments' | 'tablets' | 'trials';

export const FragmentsTab: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<FragmentsSubTab>('fragments');
  const { selectedItem, checkIsHidden, checkIsSameTier, handleSlotClick } = useStashSlotSelection();

  return (
    <div className="fragments-tabs-container">
      <div className="fragments-sub-tabs">
        <button onClick={() => setActiveSubTab('fragments')} className={activeSubTab === 'fragments' ? 'active' : ''}>
          Fragments
        </button>
        <button onClick={() => setActiveSubTab('tablets')} className={activeSubTab === 'tablets' ? 'active' : ''}>
          Tablets
        </button>
        <button onClick={() => setActiveSubTab('trials')} className={activeSubTab === 'trials' ? 'active' : ''}>
          Trials
        </button>
      </div>
      
      <div className="fragments-content-area">
        {activeSubTab === 'fragments' ? (
          <div className="fragments-layout-wrapper">
            
            {/* ================= ВЕРХНЯ СЕКЦІЯ (3 колонки) ================= */}
            <div className="fragments-top-section">
              
              {/* Ліва колонка (Breach) */}
              <div className="fragments-col-left">
                <div className="fragments-block-breach">
                  {FRAGMENTS_LAYOUT.BreachFragments.map((id, index) => (
                    <Slot
                      key={id} id={id}
                      size={index === 2 ? "large" : "normal"}
                      iconUrl={getFragmentIcon(id)}
                      isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                      onClick={(e) => handleSlotClick(id, e)}
                    />
                  ))}
                </div>
              </div>

              {/* Центральна колонка (Crisis + Precursor) */}
              <div className="fragments-col-center">
                <div className="fragments-row-crisis">
                  {FRAGMENTS_LAYOUT.CrisisFragment.map((id) => (
                    <Slot
                      key={id} id={id} size="normal"
                      iconUrl={getFragmentIcon(id)}
                      isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                      onClick={(e) => handleSlotClick(id, e)}
                    />
                  ))}
                </div>
                <div className="fragments-block-precursor">
                  {FRAGMENTS_LAYOUT.PrecursorFragments.map((id, index) => (
                    <Slot
                      key={id} id={id}
                      size={index === 1 ? "large" : "normal"}
                      iconUrl={getFragmentIcon(id)}
                      isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                      onClick={(e) => handleSlotClick(id, e)}
                    />
                  ))}
                </div>
              </div>

              {/* Права колонка (Expedition) */}
              <div className="fragments-col-right">
                <div className="fragments-block-expedition">
                  {FRAGMENTS_LAYOUT.ExpeditionFragments.map((id) => (
                    <Slot
                      key={id} id={id} size="large"
                      iconUrl={getFragmentIcon(id)}
                      isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                      onClick={(e) => handleSlotClick(id, e)}
                    />
                  ))}
                </div>
              </div>

            </div>

            {/* ================= СЕРЕДНЯ СЕКЦІЯ (Ritual, Delirium, Abyssal) ================= */}
            <div className="fragments-mid-section">
              <div className="fragments-block-ritual">
                {FRAGMENTS_LAYOUT.RitualFragments.map((id, index) => (
                  <Slot
                    key={id} id={id}
                    size={index === 1 ? "wide" : "normal"}
                    iconUrl={getFragmentIcon(id)}
                    isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                    onClick={(e) => handleSlotClick(id, e)}
                  />
                ))}
              </div>
              <div className="fragments-block-delirium">
                {FRAGMENTS_LAYOUT.DeliriumFragments.map((id) => (
                  <Slot
                    key={id} id={id} size="normal"
                    iconUrl={getFragmentIcon(id)}
                    isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                    onClick={(e) => handleSlotClick(id, e)}
                  />
                ))}
              </div>
              <div className="fragments-block-abyssal">
                {FRAGMENTS_LAYOUT.AbbyssalFragments.map((id) => (
                  <Slot
                    key={id} id={id} size="normal"
                    iconUrl={getFragmentIcon(id)}
                    isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                    onClick={(e) => handleSlotClick(id, e)}
                  />
                ))}
              </div>
            </div>

            {/* ================= НИЖНЯ СЕКЦІЯ (Ultimatum) ================= */}
            <div className="fragments-bottom-section">
              <div className="fragments-block-ultimatum">
                {FRAGMENTS_LAYOUT.UltimatumFragments.map((id) => (
                  <Slot
                    key={id} id={id} size="normal"
                    iconUrl={getFragmentIcon(id)}
                    isSelected={selectedItem === id} isHidden={checkIsHidden(id)} isSameTier={checkIsSameTier(id)}
                    onClick={(e) => handleSlotClick(id, e)}
                  />
                ))}
              </div>
            </div>

          </div>
        ) : null}
      </div>
    </div>
  );
};