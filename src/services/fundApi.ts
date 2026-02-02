import type { Fund, FundSearchResult, FundHistoryItem } from '../types/fund';
import { valuationCalculator } from './valuationCalculator';
import { valuationCorrection } from './valuationCorrection';
import { isTradingTime, getChinaDateString } from '../utils/tradingTime';
import { storage } from './storage';

// 配置选项
const USE_CUSTOM_VALUATION = true; // 设置为 true 使用自己的估值计算

interface FundSearchApiItem {
  CATEGORY: number;
  CODE: string;
  NAME: string;
  CATEGORYDESC?: string;
}

interface FundSearchApiResponse {
  Datas?: FundSearchApiItem[];
}

interface FundApiFundData {
  fundcode: string;
  name: string;
  dwjz: string;
  jzrq: string;
  gsz?: string;
  gszzl?: string;
  gztime?: string;
}

interface FundHistoryResponse {
  Data?: {
    LSJZList?: FundHistoryItem[];
  };
}

const parseFundApiPayload = (text: string): FundApiFundData | null => {
  if (!text) return null;

  const start = text.indexOf('(');
  const end = text.lastIndexOf(')');
  if (start < 0 || end <= start) return null;

  const raw = text.slice(start + 1, end).trim();
  if (!raw || raw === 'null') return null;

  try {
    return JSON.parse(raw) as FundApiFundData;
  } catch (error) {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1)) as FundApiFundData;
      } catch {
        // fall through
      }
    }
    console.error('Parse fund payload failed:', error);
    return null;
  }
};

export const fundApi = {
  searchFund: async (keyword: string): Promise<FundSearchResult[]> => {
    if (!keyword.trim()) return [];

    try {
      const url = `/api/search/FundSearch/api/FundSearchAPI.ashx?m=1&key=${encodeURIComponent(keyword)}`;
      const response = await fetch(url);
      const text = await response.text();

      if (!text || text === 'null') return [];

      const data = JSON.parse(text) as FundSearchApiResponse;
      if (!data.Datas || data.Datas.length === 0) return [];

      return data.Datas
        .filter(item => item.CATEGORY === 700)
        .map(item => ({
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

      const buildFallbackFromHistory = async (): Promise<Fund | null> => {
        const historyData = await fundApi.getFundHistory(code, 10);
        if (historyData.length === 0) return null;

        const sortedHistory = [...historyData].sort((a, b) => b.FSRQ.localeCompare(a.FSRQ));
        const latest = sortedHistory[0];
        const prevRecord = sortedHistory.find(item => item.FSRQ < latest.FSRQ);

        const netValue = parseFloat(latest.DWJZ) || 0;
        const prevNetValue = prevRecord ? parseFloat(prevRecord.DWJZ) || 0 : 0;
        const dayGrowth = prevNetValue > 0
          ? ((netValue - prevNetValue) / prevNetValue) * 100
          : 0;

        const meta = storage.getFundMeta()[code];

        return {
          code,
          name: meta?.name || code,
          type: meta?.type || '',
          netValue,
          estimatedValue: netValue,
          dayGrowth,
          estimatedGrowth: 0,
          updateTime: latest.FSRQ || '',
          estimateMethod: 'holding',
        };
      };

      // 交易时间内：使用实时估值
      if (USE_CUSTOM_VALUATION && isTrading) {
        console.log('交易时间，使用实时估值计算');
        try {
          const result = await valuationCalculator.getFundWithValuation(code);
          if (result) {
            return result;
          }
          // 如果实时估值失败，回退到官方净值
          console.log('实时估值失败，回退到官方净值');
        } catch (error) {
          console.error('实时估值计算失败:', error);
          console.log('回退到官方净值');
        }
      }

      // 非交易时间或实时估值失败：使用官方净值
      if (!isTrading) {
        console.log('非交易时间，使用官方净值');
      }
      const url = `/api/fund/js/${code}.js`;
      const response = await fetch(url);
      const text = await response.text();

      const data = parseFundApiPayload(text);
      if (!data) {
        return await buildFallbackFromHistory();
      }

      const existingMeta = storage.getFundMeta()[code];
      if (data.name && (!existingMeta || existingMeta.name !== data.name)) {
        storage.updateFundMeta(code, data.name, existingMeta?.type || '');
      }

      const parseNumber = (value?: string): number | undefined => {
        if (value === undefined || value === '') return undefined;
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? parsed : undefined;
      };

      const officialUpdateTime = data.gztime || '';
      const officialDate = officialUpdateTime ? officialUpdateTime.split(' ')[0] : '';
      const isOfficialToday = officialDate === getChinaDateString();
      const officialEstimatedValue = isOfficialToday ? parseNumber(data.gsz) : undefined;
      const officialEstimatedGrowth = isOfficialToday ? parseNumber(data.gszzl) : undefined;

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
      let prevRecord: FundHistoryItem | undefined;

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

      console.log(`计算实际涨跌幅 [${code}]:`, {
        最新净值: effectiveNetValue,
        最新日期: effectiveDate,
        前一日净值: prevNetValue,
        前一日日期: prevRecord?.FSRQ,
        涨跌幅: actualGrowth.toFixed(2) + '%',
      });

      // 更新实际净值（用于修正估值）
      // 仅在有有效日期和前一日净值时更新，避免记录无效的 0 增长数据
      if (effectiveDate && prevRecord) {
        valuationCorrection.updateActualValue(code, effectiveNetValue, actualGrowth, effectiveDate);
      }

      const estimatedValue = officialEstimatedValue ?? effectiveNetValue;
      const estimatedGrowth = officialEstimatedGrowth ?? 0;
      const updateTime = isOfficialToday && officialUpdateTime ? officialUpdateTime : effectiveDate;

      return {
        code: data.fundcode,
        name: data.name,
        type: '',
        netValue: effectiveNetValue,
        estimatedValue, // 非交易时间优先使用官方估值（当日）
        dayGrowth: actualGrowth, // 使用计算出的实际涨跌幅
        estimatedGrowth, // 非交易时间使用官方估值涨跌幅（当日）
        updateTime, // 优先显示估值更新时间
        estimateMethod: officialEstimatedValue !== undefined ? 'official' : 'holding',
      };
    } catch (error) {
      console.error('Get fund detail error:', error);
      try {
        return await (async () => {
          const historyData = await fundApi.getFundHistory(code, 10);
          if (historyData.length === 0) return null;

          const sortedHistory = [...historyData].sort((a, b) => b.FSRQ.localeCompare(a.FSRQ));
          const latest = sortedHistory[0];
          const prevRecord = sortedHistory.find(item => item.FSRQ < latest.FSRQ);

          const netValue = parseFloat(latest.DWJZ) || 0;
          const prevNetValue = prevRecord ? parseFloat(prevRecord.DWJZ) || 0 : 0;
          const dayGrowth = prevNetValue > 0
            ? ((netValue - prevNetValue) / prevNetValue) * 100
            : 0;

          const meta = storage.getFundMeta()[code];

          return {
            code,
            name: meta?.name || code,
            type: meta?.type || '',
            netValue,
            estimatedValue: netValue,
            dayGrowth,
            estimatedGrowth: 0,
            updateTime: latest.FSRQ || '',
            estimateMethod: 'holding',
          };
        })();
      } catch (fallbackError) {
        console.error('Fallback fund detail error:', fallbackError);
        return null;
      }
    }
  },

  getFundHistory: async (code: string, pageSize: number = 20): Promise<FundHistoryItem[]> => {
    try {
      const url = `/api/history/f10/lsjz?fundCode=${code}&pageIndex=1&pageSize=${pageSize}`;
      const response = await fetch(url);
      const data = (await response.json()) as FundHistoryResponse;

      if (!data.Data || !data.Data.LSJZList) return [];

      return data.Data.LSJZList;
    } catch (error) {
      console.error('Get fund history error:', error);
      return [];
    }
  },
};
