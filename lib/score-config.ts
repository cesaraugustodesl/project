export const SCORE_CONFIG = {
  TIERS: {
    platinum: { min: 85, label: 'Platina' },
    gold: { min: 70, label: 'Ouro' },
    silver: { min: 50, label: 'Prata' },
    bronze: { min: 30, label: 'Bronze' },
    new: { min: 0, label: 'Novo' },
  },
  MAX_PRICE_BY_TIER: {
    new: 300,
    bronze: 600,
    silver: 1200,
    gold: 2500,
    platinum: 9999,
  },
  DISPUTE_WINDOW_BY_SELLER_TIER: {
    new: 2,
    bronze: 2,
    silver: 2,
    gold: 1,
    platinum: 1,
  },
} as const;

export type Tier = keyof typeof SCORE_CONFIG.TIERS;
