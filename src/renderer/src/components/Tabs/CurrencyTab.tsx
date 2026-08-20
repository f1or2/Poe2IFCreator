import React, { useState } from 'react';
import { Slot } from '../Stash/Slot';

// Наша магічна функція для генерації шляху до іконки
const getIcon = (id: string) => {
  // 1. Переводимо в нижній регістр (Chaos Orb -> chaos orb)
  // 2. Видаляємо апострофи (hinekora's -> hinekoras)
  // 3. Замінюємо пробіли на підкреслення (chaos orb -> chaos_orb)
  const fileName = id.toLowerCase().replace(/'/g, '').replace(/ /g, '_');
  
  // Повертаємо шлях до папки public/currency/
  return `/currency/${fileName}.png`;
};

const LEFT_BLOCK_CURRENCIES = [
  'Orb of Transmutation', 'Greater Orb of Transmutation', 'Perfect Orb of Transmutation',
  'Orb of Augmentation', 'Greater Orb of Augmentation', 'Perfect Orb of Augmentation',
  'Regal Orb', 'Greater Regal Orb', 'Perfect Regal Orb',
  'Exalted Orb', 'Greater Exalted Orb', 'Perfect Exalted Orb',
  'Chaos Orb', 'Greater Chaos Orb', 'Perfect Chaos Orb'
];

export const CurrencyTab: React.FC = () => {
  const [selectedSlot, setSelectedSlot] = useState<string | null>('Chaos Orb');

  const handleSlotClick = (id: string) => {
    console.log(`Обрано предмет: ${id}`);
    setSelectedSlot(id);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        // Твій крутий темний фон
        background: 'radial-gradient(circle at 50% 50%, #222226 0%, #202024 45%, #121215 85%, #08080a 100%)',
        boxShadow: 'inset 0 0 45px rgba(0, 0, 0, 0.85)',
        border: '2px solid #362d24',
        padding: '2vw',
        borderRadius: '6px',
        boxSizing: 'border-box',
        overflowY: 'auto'
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(11, minmax(0, 1fr))',
          gap: '1vw',
          width: '100%',
          margin: '0 auto'
        }}
      >
        {/* === ЛІВИЙ БЛОК === */}
        <div style={{ gridColumn: '1 / 4', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1vw', alignContent: 'start' }}>
          {LEFT_BLOCK_CURRENCIES.map((id, i) => {
            const tier = ['I', 'II', 'III'][i % 3];
            return (
              <Slot
                key={id} 
                id={id} 
                tier={tier}
                iconUrl={getIcon(id)} // <--- ДОДАЛИ ТУТ
                isSelected={selectedSlot === id}
                onClick={() => handleSlotClick(id)}
              />
            );
          })}
        </div>

        {/* === ЦЕНТРАЛЬНИЙ БЛОК === */}
        <div style={{ gridColumn: '5 / 8', display: 'flex', flexDirection: 'column', gap: '1.5vw' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1vw' }}>
            {['Orb of Alchemy', 'Vaal Orb', 'Orb of Annulment', 'Orb of Chance', 'Fracturing Orb', 'Divine Orb'].map((id) => (
              <Slot 
                key={id} id={id} 
                iconUrl={getIcon(id)} // <--- ДОДАЛИ ТУТ
                isSelected={selectedSlot === id} 
                onClick={() => handleSlotClick(id)} 
              />
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1vw' }}>
            <div style={{ gridColumn: '1 / 2' }}>
              <Slot id="Mirror of Kalandra" iconUrl={getIcon("Mirror of Kalandra")} isOrnate isSelected={selectedSlot === 'Mirror of Kalandra'} onClick={() => handleSlotClick('Mirror of Kalandra')} />
            </div>
            <div style={{ gridColumn: '3 / 4' }}>
              <Slot id="Hinekora's Lock" iconUrl={getIcon("Hinekora's Lock")} isOrnate isSelected={selectedSlot === "Hinekora's Lock"} onClick={() => handleSlotClick("Hinekora's Lock")} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '64.5%' }}> 
              <Slot style={{ aspectRatio: '1 / 1.4', cursor: 'default' }} />
            </div>
          </div>
        </div>

        {/* === ПРАВИЙ БЛОК === */}
        <div style={{ gridColumn: '9 / 12', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1vw', alignContent: 'start' }}>
          {/* Рядок 1 */}
          <Slot id="Lesser Jeweller's Orb" iconUrl={getIcon("Lesser Jeweller's Orb")} isSelected={selectedSlot === "Lesser Jeweller's Orb"} onClick={() => handleSlotClick("Lesser Jeweller's Orb")} />
          <Slot id="Greater Jeweller's Orb" iconUrl={getIcon("Greater Jeweller's Orb")} isSelected={selectedSlot === "Greater Jeweller's Orb"} onClick={() => handleSlotClick("Greater Jeweller's Orb")} />
          <Slot id="Perfect Jeweller's Orb" iconUrl={getIcon("Perfect Jeweller's Orb")} isSelected={selectedSlot === "Perfect Jeweller's Orb"} onClick={() => handleSlotClick("Perfect Jeweller's Orb")} />

          {/* Рядок 2 */}
          <div /><div />
          <Slot id="Artificer's Orb" iconUrl={getIcon("Artificer's Orb")} isSelected={selectedSlot === "Artificer's Orb"} onClick={() => handleSlotClick("Artificer's Orb")} />

          {/* Рядок 3 */}
          <Slot id="Arcanist's Etcher" iconUrl={getIcon("Arcanist's Etcher")} isSelected={selectedSlot === "Arcanist's Etcher"} onClick={() => handleSlotClick("Arcanist's Etcher")} />
          <Slot id="Armourer's Scrap" iconUrl={getIcon("Armourer's Scrap")} isSelected={selectedSlot === "Armourer's Scrap"} onClick={() => handleSlotClick("Armourer's Scrap")} />
          <Slot id="Blacksmith's Whetstone" iconUrl={getIcon("Blacksmith's Whetstone")} isSelected={selectedSlot === "Blacksmith's Whetstone"} onClick={() => handleSlotClick("Blacksmith's Whetstone")} />

          {/* Рядок 4 */}
          <div />
          <Slot id="Glassblower's Bauble" iconUrl={getIcon("Glassblower's Bauble")} isSelected={selectedSlot === "Glassblower's Bauble"} onClick={() => handleSlotClick("Glassblower's Bauble")} />
          <Slot id="Gemcutter's Prism" iconUrl={getIcon("Gemcutter's Prism")} isSelected={selectedSlot === "Gemcutter's Prism"} onClick={() => handleSlotClick("Gemcutter's Prism")} />

          {/* Рядок 5 */}
          <div /><div />
          <Slot id="Scroll of Wisdom" iconUrl={getIcon("Scroll of Wisdom")} isSelected={selectedSlot === "Scroll of Wisdom"} onClick={() => handleSlotClick("Scroll of Wisdom")} />
        </div>

        {/* === НИЖНІ 4 СЛОТИ === */}
        {['Transmutation Shard', 'Regal Shard', 'Chance Shard', "Artificer's Shard"].map((id, index) => {
          const columns = [4, 5, 7, 8];
          return (
            <div key={id} style={{ gridColumn: `${columns[index]} / span 1`, marginTop: '1.5vw' }}>
              <Slot
                id={id}
                iconUrl={getIcon(id)} // <--- ДОДАЛИ ТУТ
                isSelected={selectedSlot === id}
                onClick={() => handleSlotClick(id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};