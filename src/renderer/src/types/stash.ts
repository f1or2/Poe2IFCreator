export type TabId = 'Currency' | 'Breach' | 'Abyss' | 'Ritual' | 'Delirium' | 'Expedition' | 'Runes';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}