export interface Fund {
  code: string;
  name: string;
  type: string;
  netValue: number;
  estimatedValue: number;
  dayGrowth: number;
  estimatedGrowth: number;
  updateTime: string;
  // 指数型基金特有字段
  indexCode?: string;      // 跟踪指数代码
  indexName?: string;      // 跟踪指数名称
  isIndexFund?: boolean;   // 是否为指数型基金
  estimateMethod?: 'holding' | 'index' | 'realtime' | 'official';  // 估值方法
  // 历史涨跌幅统计
  weekGrowth?: number;     // 最近7日涨跌幅
  monthGrowth?: number;    // 最近30日涨跌幅（可选）
  threeMonthGrowth?: number; // 最近3个月涨跌幅（可选）
}

export interface Holding {
  fundCode: string;
  shares: number;
  cost: number;
}

export interface FundSearchResult {
  code: string;
  name: string;
  type: string;
}

export interface FundHistoryItem {
  FSRQ: string;
  DWJZ: string;
}

export interface AppSettings {
  refreshInterval: number;
}

export interface StockHoldingDetail {
  code: string;
  name: string;
  ratio: number;
  currentPrice?: number;
  prevClose?: number;
  changePercent?: number;
  marketValue?: number;
  quoteSource?: 'tencent' | 'itick';
  quoteTime?: number;
}
