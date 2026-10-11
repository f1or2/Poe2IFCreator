export type TabId = 'Currency' | 'Breach' | 'Abyss' | 'Ritual' | 'Delirium' | 'Expedition' | 'Runes' | 'Ultimatum'| 'Essence' | 'Sekhema';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}