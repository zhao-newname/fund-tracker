import type { Fund, FundSearchResult } from '../types/fund';
import { valuationCalculator } from './valuationCalculator';
import { valuationCorrection } from './valuationCorrection';
import { isTradingTime } from '../utils/tradingTime';

// 配置选项
const USE_CUSTOM_VALUATION = true; // 设置为 true 使用自己的估值计算

export const fundApi = {
  searchFund: async (keyword: string): Promise<FundSearchResult[]> => {
    if (!keyword.trim()) return [];

    try {
      const url = `/api/search/FundSearch/api/FundSearchAPI.ashx?m=1&key=${encodeURIComponent(keyword)}`;
      const response = await fetch(url);
      const text = await response.text();

      if (!text || text === 'null') return [];

      const data = JSON.parse(text);
      if (!data.Datas || data.Datas.length === 0) return [];

      return data.Datas
        .filter((item: any) => item.CATEGORY === 700)
        .map((item: any) => ({
          code: item.CODE,
          name: item.NAME,
          type: item.CATEGORYDESC || '未知',
        }));
    } catch (error) {
      console.error('Search fund error:', error);
      return [];
    }
  },

  getFundDetail: async (code: string): Promise<Fund | null> => {
    try {
      const isTrading = isTradingTime();

      // 交易时间内：使用实时估值
      if (USE_CUSTOM_VALUATION && isTrading) {
        console.log('交易时间，使用实时估值计算');
        return await valuationCalculator.getFundWithValuation(code);
      }

      // 非交易时间：使用官方净值
      console.log('非交易时间，使用官方净值');
      const url = `/api/fund/js/${code}.js`;
      const response = await fetch(url);
      const text = await response.text();

      const jsonMatch = text.match(/jsonpgz\((.*)\)/);
      if (!jsonMatch) return null;

      const data = JSON.parse(jsonMatch[1]);

      const apiNetValue = parseFloat(data.dwjz) || 0;
      const apiDate = data.jzrq || '';

      // 获取历史数据用于计算昨日净值
      const historyData = await fundApi.getFundHistory(code, 10);
      // 防御性排序：确保按日期降序排列，不依赖 API 返回顺序
      const sortedHistory = [...historyData].sort((a, b) => b.FSRQ.localeCompare(a.FSRQ));

      // 优先使用历史最新数据（当历史日期 > 主接口日期时）
      const latestHistory = sortedHistory[0];
      let effectiveNetValue: number;
      let effectiveDate: string;
      let prevRecord: any;

      if (latestHistory && (latestHistory.FSRQ > apiDate || !apiDate)) {
        // 历史数据更新，使用历史最新净值
        effectiveNetValue = parseFloat(latestHistory.DWJZ) || apiNetValue;
        effectiveDate = latestHistory.FSRQ;
        // 查找前一日净值（更健壮，处理节假日情况）
        prevRecord = sortedHistory.find(item => item.FSRQ < effectiveDate);
      } else {
        // 使用主接口数据
        effectiveNetValue = apiNetValue;
        effectiveDate = apiDate;
        // 查找当前净值日期之前的最近一条记录作为昨日净值
        prevRecord = sortedHistory.find(item => item.FSRQ < effectiveDate);
      }

      const prevNetValue = prevRecord ? parseFloat(prevRecord.DWJZ) || 0 : 0;
      const actualGrowth = prevNetValue > 0
        ? ((effectiveNetValue - prevNetValue) / prevNetValue) * 100
        : 0;

      // 更新实际净值（用于修正估值）
      // 仅在有有效日期和前一日净值时更新，避免记录无效的 0 增长数据
      if (effectiveDate && prevRecord) {
        valuationCorrection.updateActualValue(code, effectiveNetValue, actualGrowth, effectiveDate);
      }

      return {
        code: data.fundcode,
        name: data.name,
        type: '',
        netValue: effectiveNetValue,
        estimatedValue: effectiveNetValue, // 非交易时间使用净值
        dayGrowth: actualGrowth, // 使用计算出的实际涨跌幅
        estimatedGrowth: 0, // 非交易时间涨跌幅为0
        updateTime: effectiveDate, // 使用有效日期
      };
    } catch (error) {
      console.error('Get fund detail error:', error);
      return null;
    }
  },

  getFundHistory: async (code: string, pageSize: number = 20): Promise<any[]> => {
    try {
      const url = `/api/history/f10/lsjz?fundCode=${code}&pageIndex=1&pageSize=${pageSize}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.Data || !data.Data.LSJZList) return [];

      return data.Data.LSJZList;
    } catch (error) {
      console.error('Get fund history error:', error);
      return [];
    }
  },
};
