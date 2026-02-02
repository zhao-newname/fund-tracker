/**
 * 基金指数配置
 * 用于手动指定基金的跟踪指数，当自动识别失败时使用
 */

export interface FundIndexConfig {
  fundCode: string;
  indexCode: string;
  indexName: string;
  isIndexFund: boolean;
}

/**
 * 手动配置的基金指数映射
 * 当网络问题导致无法自动获取基金详情时，可以在这里手动配置
 */
export const FUND_INDEX_CONFIG: Record<string, FundIndexConfig> = {
  // 中证有色金属矿业主题指数基金
  '018132': {
    fundCode: '018132',
    indexCode: '399395',
    indexName: '中证有色金属矿业主题指数',
    isIndexFund: true,
  },
  '018133': {
    fundCode: '018133',
    indexCode: '399395',
    indexName: '中证有色金属矿业主题指数',
    isIndexFund: true,
  },

  // 可以在这里添加更多基金配置
  // 示例：
  // '510300': {
  //   fundCode: '510300',
  //   indexCode: '000300',
  //   indexName: '沪深300',
  //   isIndexFund: true,
  // },
};

/**
 * 获取基金的指数配置
 */
export function getFundIndexConfig(fundCode: string): FundIndexConfig | undefined {
  return FUND_INDEX_CONFIG[fundCode];
}
