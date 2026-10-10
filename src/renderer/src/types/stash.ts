export type TabId = 'Currency' | 'Breach' | 'Abyss' | 'Ritual' | 'Delirium' | 'Expedition' | 'Runes' | 'Ultimatum'| 'Essence';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}