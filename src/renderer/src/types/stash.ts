// src/types/stash.ts
export type TabId = 'currency' | 'fragment' | 'maps' | 'gem' | 'unique';

export interface TabConfig {
  id: TabId;
  label: string;
  color: string;
}