export const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toFixed(decimals);
};

export const formatPercent = (num: number): string => {
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

export const formatCurrency = (num: number): string => {
  return `¥${num.toFixed(2)}`;
};

export const formatTime = (timeStr: string): string => {
  if (!timeStr) return '--';
  return timeStr.substring(0, 16).replace('T', ' ');
};
