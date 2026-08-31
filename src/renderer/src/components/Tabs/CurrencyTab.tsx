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
  const { 
    selectedItem, 
    setSelectedItem, 
    tiers, 
    styles, 
    updateItemStyle, 
    updateTierStyle 
  } = useStore();

  // Хелпер: чи прихований предмет
  const checkIsHidden = (id: string) => {
    const parent = Object.values(tiers).find((t) => t.items.includes(id));
    if (parent) {
      return Boolean(parent.style?.hidden);
    }
    return Boolean(styles[id]?.hidden);
  };

  const handleSlotClick = (id: string, e: React.MouseEvent<HTMLDivElement>) => {
    // Якщо затиснуто Ctrl або Cmd (Mac) — перемикаємо видимість
    if (e.ctrlKey || e.metaKey) {
      const currentHidden = checkIsHidden(id);
      const parentTier = Object.values(tiers).find((t) => t.items.includes(id));

      if (parentTier) {
        // Оновлюємо весь тег
        updateTierStyle(parentTier.id, { hidden: !currentHidden });
      } else {
        // Оновлюємо індивідуальний предмет
        updateItemStyle(id, { hidden: !currentHidden });
      }
      return;
    }

    // Звичайний клік — вибір предмета для налаштувань
    setSelectedItem(id);
  };

  const activeTier = Object.values(tiers).find((t) => t.items.includes(selectedItem || ''));

  const checkIsSameTier = (id: string) => {
    if (!activeTier) return false;
    return activeTier.items.includes(id) && id !== selectedItem;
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
          
          <div className="currency-center-ornate-row">
            <Slot 
              id="Mirror of Kalandra" 
              iconUrl={getIcon("Mirror of Kalandra")} 
              isOrnate 
              isSelected={selectedItem === 'Mirror of Kalandra'} 
              isSameTier={checkIsSameTier('Mirror of Kalandra')}
              isHidden={checkIsHidden('Mirror of Kalandra')}
              onClick={(e) => handleSlotClick('Mirror of Kalandra', e)} 
            />
            <Slot 
              id="Hinekora's Lock" 
              iconUrl={getIcon("Hinekora's Lock")} 
              isOrnate 
              isSelected={selectedItem === "Hinekora's Lock"} 
              isSameTier={checkIsSameTier("Hinekora's Lock")}
              isHidden={checkIsHidden("Hinekora's Lock")}
              onClick={(e) => handleSlotClick("Hinekora's Lock", e)} 
            />
          </div>
        </div>

        {/* === ПРАВИЙ БЛОК === */}
        <div className="currency-block-right">
          <Slot id="Lesser Jeweller's Orb" iconUrl={getIcon("Lesser Jeweller's Orb")} isSelected={selectedItem === "Lesser Jeweller's Orb"} isSameTier={checkIsSameTier("Lesser Jeweller's Orb")} isHidden={checkIsHidden("Lesser Jeweller's Orb")} onClick={(e) => handleSlotClick("Lesser Jeweller's Orb", e)} />
          <Slot id="Greater Jeweller's Orb" iconUrl={getIcon("Greater Jeweller's Orb")} isSelected={selectedItem === "Greater Jeweller's Orb"} isSameTier={checkIsSameTier("Greater Jeweller's Orb")} isHidden={checkIsHidden("Greater Jeweller's Orb")} onClick={(e) => handleSlotClick("Greater Jeweller's Orb", e)} />
          <Slot id="Perfect Jeweller's Orb" iconUrl={getIcon("Perfect Jeweller's Orb")} isSelected={selectedItem === "Perfect Jeweller's Orb"} isSameTier={checkIsSameTier("Perfect Jeweller's Orb")} isHidden={checkIsHidden("Perfect Jeweller's Orb")} onClick={(e) => handleSlotClick("Perfect Jeweller's Orb", e)} />
          
          <div /><div />
          <Slot id="Artificer's Orb" iconUrl={getIcon("Artificer's Orb")} isSelected={selectedItem === "Artificer's Orb"} isSameTier={checkIsSameTier("Artificer's Orb")} isHidden={checkIsHidden("Artificer's Orb")} onClick={(e) => handleSlotClick("Artificer's Orb", e)} />
          
          <Slot id="Arcanist's Etcher" iconUrl={getIcon("Arcanist's Etcher")} isSelected={selectedItem === "Arcanist's Etcher"} isSameTier={checkIsSameTier("Arcanist's Etcher")} isHidden={checkIsHidden("Arcanist's Etcher")} onClick={(e) => handleSlotClick("Arcanist's Etcher", e)} />
          <Slot id="Armourer's Scrap" iconUrl={getIcon("Armourer's Scrap")} isSelected={selectedItem === "Armourer's Scrap"} isSameTier={checkIsSameTier("Armourer's Scrap")} isHidden={checkIsHidden("Armourer's Scrap")} onClick={(e) => handleSlotClick("Armourer's Scrap", e)} />
          <Slot id="Blacksmith's Whetstone" iconUrl={getIcon("Blacksmith's Whetstone")} isSelected={selectedItem === "Blacksmith's Whetstone"} isSameTier={checkIsSameTier("Blacksmith's Whetstone")} isHidden={checkIsHidden("Blacksmith's Whetstone")} onClick={(e) => handleSlotClick("Blacksmith's Whetstone", e)} />
          
          <div />
          <Slot id="Glassblower's Bauble" iconUrl={getIcon("Glassblower's Bauble")} isSelected={selectedItem === "Glassblower's Bauble"} isSameTier={checkIsSameTier("Glassblower's Bauble")} isHidden={checkIsHidden("Glassblower's Bauble")} onClick={(e) => handleSlotClick("Glassblower's Bauble", e)} />
          <Slot id="Gemcutter's Prism" iconUrl={getIcon("Gemcutter's Prism")} isSelected={selectedItem === "Gemcutter's Prism"} isSameTier={checkIsSameTier("Gemcutter's Prism")} isHidden={checkIsHidden("Gemcutter's Prism")} onClick={(e) => handleSlotClick("Gemcutter's Prism", e)} />
          
          <div /><div />
          <Slot id="Scroll of Wisdom" iconUrl={getIcon("Scroll of Wisdom")} isSelected={selectedItem === "Scroll of Wisdom"} isSameTier={checkIsSameTier("Scroll of Wisdom")} isHidden={checkIsHidden("Scroll of Wisdom")} onClick={(e) => handleSlotClick("Scroll of Wisdom", e)} />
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