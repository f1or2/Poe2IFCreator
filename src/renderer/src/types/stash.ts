// src/types/stash.ts
export type TabId = 'currency' | 'Breach' | 'Abyss';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}