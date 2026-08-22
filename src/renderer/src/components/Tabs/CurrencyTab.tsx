import React from 'react';
import { Slot } from '../Stash/Slot';
import { useStore } from '../../Store/useStore';
import { CURRENCY_LAYOUT } from '../../constants/layoutConstants';
import './CurrencyTab.css'; 

const getIcon = (id: string) => {
  const fileName = id.toLowerCase().replace(/'/g, '').replace(/ /g, '_');
  return new URL(`../../assets/img/currency/${fileName}.png`, import.meta.url).href;
};

export const CurrencyTab: React.FC = () => {
  const { selectedItem, setSelectedItem } = useStore();

  const handleSlotClick = (id: string) => {
    setSelectedItem(id);
  };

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
              onClick={() => handleSlotClick(id)} 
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
                onClick={() => handleSlotClick(id)} 
              />
            ))}
          </div>
          
          <div className="currency-center-inner-grid">
            <div className="currency-center-item-left">
              <Slot 
                id="Mirror of Kalandra" 
                iconUrl={getIcon("Mirror of Kalandra")} 
                isOrnate 
                isSelected={selectedItem === 'Mirror of Kalandra'} 
                onClick={() => handleSlotClick('Mirror of Kalandra')} 
              />
            </div>
            <div className="currency-center-item-right">
              <Slot 
                id="Hinekora's Lock" 
                iconUrl={getIcon("Hinekora's Lock")} 
                isOrnate 
                isSelected={selectedItem === "Hinekora's Lock"} 
                onClick={() => handleSlotClick("Hinekora's Lock")} 
              />
            </div>
          </div>
          
          <div className="currency-center-bottom-wrapper">
            <div className="currency-center-bottom-inner"> 
              <Slot style={{ aspectRatio: '1 / 1.4', cursor: 'default' }} />
            </div>
          </div>
        </div>

        {/* === ПРАВИЙ БЛОК === */}
        <div className="currency-block-right">
          <Slot id="Lesser Jeweller's Orb" iconUrl={getIcon("Lesser Jeweller's Orb")} isSelected={selectedItem === "Lesser Jeweller's Orb"} onClick={() => handleSlotClick("Lesser Jeweller's Orb")} />
          <Slot id="Greater Jeweller's Orb" iconUrl={getIcon("Greater Jeweller's Orb")} isSelected={selectedItem === "Greater Jeweller's Orb"} onClick={() => handleSlotClick("Greater Jeweller's Orb")} />
          <Slot id="Perfect Jeweller's Orb" iconUrl={getIcon("Perfect Jeweller's Orb")} isSelected={selectedItem === "Perfect Jeweller's Orb"} onClick={() => handleSlotClick("Perfect Jeweller's Orb")} />
          
          <div /><div />
          <Slot id="Artificer's Orb" iconUrl={getIcon("Artificer's Orb")} isSelected={selectedItem === "Artificer's Orb"} onClick={() => handleSlotClick("Artificer's Orb")} />
          
          <Slot id="Arcanist's Etcher" iconUrl={getIcon("Arcanist's Etcher")} isSelected={selectedItem === "Arcanist's Etcher"} onClick={() => handleSlotClick("Arcanist's Etcher")} />
          <Slot id="Armourer's Scrap" iconUrl={getIcon("Armourer's Scrap")} isSelected={selectedItem === "Armourer's Scrap"} onClick={() => handleSlotClick("Armourer's Scrap")} />
          <Slot id="Blacksmith's Whetstone" iconUrl={getIcon("Blacksmith's Whetstone")} isSelected={selectedItem === "Blacksmith's Whetstone"} onClick={() => handleSlotClick("Blacksmith's Whetstone")} />
          
          <div />
          <Slot id="Glassblower's Bauble" iconUrl={getIcon("Glassblower's Bauble")} isSelected={selectedItem === "Glassblower's Bauble"} onClick={() => handleSlotClick("Glassblower's Bauble")} />
          <Slot id="Gemcutter's Prism" iconUrl={getIcon("Gemcutter's Prism")} isSelected={selectedItem === "Gemcutter's Prism"} onClick={() => handleSlotClick("Gemcutter's Prism")} />
          
          <div /><div />
          <Slot id="Scroll of Wisdom" iconUrl={getIcon("Scroll of Wisdom")} isSelected={selectedItem === "Scroll of Wisdom"} onClick={() => handleSlotClick("Scroll of Wisdom")} />
        </div>

        {/* === НИЖНІ СЛОТИ === */}
        {CURRENCY_LAYOUT.bottomSlots.map((item) => (
          <div 
            key={item.id} 
            className="currency-bottom-slot" 
            style={{ gridColumn: `${item.col} / span 1` }}
          >
            <Slot 
              id={item.id} 
              iconUrl={getIcon(item.id)} 
              isSelected={selectedItem === item.id} 
              onClick={() => handleSlotClick(item.id)} 
            />
          </div>
        ))}
        
      </div>
    </div>
  );
};