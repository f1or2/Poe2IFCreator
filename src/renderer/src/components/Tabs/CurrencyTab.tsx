import React from 'react';
import { Slot } from '../Stash/Slot';
import { CURRENCY_LAYOUT } from '../../constants/layoutConstants';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import './CurrencyTab.css'; 

const getIcon = (id: string) => {
  const fileName = id.toLowerCase().replace(/'/g, '').replace(/ /g, '_');
  return new URL(`../../assets/img/currency/${fileName}.png`, import.meta.url).href;
};

export const CurrencyTab: React.FC = () => {
  const { selectedItem, checkIsHidden, checkIsSameTier, handleSlotClick } = useStashSlotSelection();

  return (
    <div className="currency-tab-container">
      <div className="currency-tab-grid">
        
        {/* === ЛІВИЙ БЛОК === */}
        <div className="currency-block-left">
          {CURRENCY_LAYOUT.leftBlock.map((id, i) => (
            <Slot 
              key={id} 
              id={id} 
              tier={['I', 'II', 'III'][i % 3]} 
              iconUrl={getIcon(id)} 
              isSelected={selectedItem === id} 
              isSameTier={checkIsSameTier(id)} 
              isHidden={checkIsHidden(id)} 
              onClick={(e) => handleSlotClick(id, e)} 
            />
          ))}
        </div>

        {/* === ЦЕНТРАЛЬНИЙ БЛОК === */}
        <div className="currency-block-center">
          <div className="currency-center-inner-grid">
            {CURRENCY_LAYOUT.centerGrid.map((id) => (
              <Slot 
                key={id} 
                id={id} 
                iconUrl={getIcon(id)} 
                isSelected={selectedItem === id} 
                isSameTier={checkIsSameTier(id)} 
                isHidden={checkIsHidden(id)} 
                onClick={(e) => handleSlotClick(id, e)} 
              />
            ))}
          </div>
          
          <div className="currency-center-row">
            <Slot 
              id="Mirror of Kalandra" 
              iconUrl={getIcon("Mirror of Kalandra")} 
              isSelected={selectedItem === 'Mirror of Kalandra'} 
              isSameTier={checkIsSameTier('Mirror of Kalandra')} 
              isHidden={checkIsHidden('Mirror of Kalandra')} 
              onClick={(e) => handleSlotClick('Mirror of Kalandra', e)} 
            />
            <Slot 
              id="Hinekora's Lock" 
              iconUrl={getIcon("Hinekora's Lock")} 
              isSelected={selectedItem === "Hinekora's Lock"} 
              isSameTier={checkIsSameTier("Hinekora's Lock")} 
              isHidden={checkIsHidden("Hinekora's Lock")} 
              onClick={(e) => handleSlotClick("Hinekora's Lock", e)} 
            />
          </div>
        </div>

        {/* === ПРАВИЙ БЛОК === */}
        <div className="currency-block-right">
          {CURRENCY_LAYOUT.rightBlock.map((id, index) => 
            id ? (
              <Slot 
                key={id} 
                id={id} 
                iconUrl={getIcon(id)} 
                isSelected={selectedItem === id} 
                isSameTier={checkIsSameTier(id)} 
                isHidden={checkIsHidden(id)} 
                onClick={(e) => handleSlotClick(id, e)} 
              />
            ) : (
              <div key={`empty-${index}`} className="item-slot-empty" />
            )
          )}
        </div>

        {/* === НИЖНІ СЛОТИ === */}
        <div className="currency-bottom-row">
          {CURRENCY_LAYOUT.bottomSlots.map((item) => (
            <div key={item.id} className="currency-bottom-slot">
              <Slot 
                id={item.id} 
                iconUrl={getIcon(item.id)} 
                isSelected={selectedItem === item.id} 
                isSameTier={checkIsSameTier(item.id)} 
                isHidden={checkIsHidden(item.id)} 
                onClick={(e) => handleSlotClick(item.id, e)} 
              />
            </div>
          ))}
        </div>
        
      </div>
    </div>
  );
};