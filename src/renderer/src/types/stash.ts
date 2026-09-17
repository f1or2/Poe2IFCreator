// src/types/stash.ts
export type TabId = 'Currency' | 'Breach' | 'Abyss' | 'Ritual' | 'Delirium' | 'Expedition';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}