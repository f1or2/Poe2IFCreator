export type TabId = 'Currency'| 'Breach' | 'Abyss' | 'Ritual' | 'Delirium' | 'Expedition' | 'Runes' | 'Ultimatum'| 'Essence' | 'Sekhema' | 'Base Pinnacle Keys' | 'Temple' | 'Lineage' | 'Unique' | 'Base';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}