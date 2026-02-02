const STORAGE_KEYS = {
  FAVORITES: 'fund_favorites',
  HOLDINGS: 'fund_holdings',
  SETTINGS: 'fund_settings',
  FUND_META: 'fund_meta',
};

const safeParse = <T>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export const storage = {
  getFavorites: (): string[] => {
    const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return safeParse(data, []);
  },

  setFavorites: (codes: string[]): void => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(codes));
  },

  addFavorite: (code: string): void => {
    const favorites = storage.getFavorites();
    if (!favorites.includes(code)) {
      favorites.push(code);
      storage.setFavorites(favorites);
    }
  },

  removeFavorite: (code: string): void => {
    const favorites = storage.getFavorites();
    const filtered = favorites.filter(c => c !== code);
    storage.setFavorites(filtered);
  },

  getHoldings: (): Record<string, { shares: number; cost: number }> => {
    const data = localStorage.getItem(STORAGE_KEYS.HOLDINGS);
    return safeParse(data, {});
  },

  setHoldings: (holdings: Record<string, { shares: number; cost: number }>): void => {
    localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(holdings));
  },

  updateHolding: (code: string, shares: number, cost: number): void => {
    const holdings = storage.getHoldings();
    holdings[code] = { shares, cost };
    storage.setHoldings(holdings);
  },

  removeHolding: (code: string): void => {
    const holdings = storage.getHoldings();
    delete holdings[code];
    storage.setHoldings(holdings);
  },

  getFundMeta: (): Record<string, { name: string; type: string }> => {
    const data = localStorage.getItem(STORAGE_KEYS.FUND_META);
    return safeParse(data, {});
  },

  updateFundMeta: (code: string, name: string, type: string): void => {
    const meta = storage.getFundMeta();
    meta[code] = { name, type };
    localStorage.setItem(STORAGE_KEYS.FUND_META, JSON.stringify(meta));
  },

  removeFundMeta: (code: string): void => {
    const meta = storage.getFundMeta();
    delete meta[code];
    localStorage.setItem(STORAGE_KEYS.FUND_META, JSON.stringify(meta));
  },

  getSettings: (): { refreshInterval: number } => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return safeParse(data, { refreshInterval: 30 });
  },

  setSettings: (settings: { refreshInterval: number }): void => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },
};
