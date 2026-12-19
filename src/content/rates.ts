export type Slab = { upTo: number | null; rate: number }
export type Rates = { updated: string; vatPercent: number; taxSingle: Slab[]; taxCouple: Slab[] }
