
export type IceLevel = '正常' | '少冰' | '微冰' | '去冰' | '常溫' | '溫';
export type SweetnessLevel = '全糖' | '少糖' | '半糖' | '微糖' | '一分糖' | '無糖';

export interface DrinkEntry {
  id: string;
  storeName: string;
  itemName: string;
  price: number;
  ice: IceLevel;
  sweetness: SweetnessLevel;
  timestamp: number;
}

export interface DailyLog {
  [dateKey: string]: DrinkEntry[];
}
