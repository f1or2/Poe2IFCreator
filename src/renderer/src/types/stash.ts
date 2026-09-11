// src/types/stash.ts
export type TabId = 'currency' | 'Breach';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}