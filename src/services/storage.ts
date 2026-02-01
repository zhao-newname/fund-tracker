const STORAGE_KEYS = {
  FAVORITES: 'fund_favorites',
  HOLDINGS: 'fund_holdings',
  SETTINGS: 'fund_settings',
};

export const storage = {
  getFavorites: (): string[] => {
    const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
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
    return data ? JSON.parse(data) : {};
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

  getSettings: (): { refreshInterval: number } => {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : { refreshInterval: 30 };
  },

  setSettings: (settings: { refreshInterval: number }): void => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },
};
