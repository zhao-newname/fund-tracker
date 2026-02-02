import type { Fund, StockHoldingDetail, FundHistoryItem } from '../types/fund';
import { valuationCorrection } from './valuationCorrection';
import { getFundIndexConfig } from './fundIndexConfig';
import { getChinaDateString } from '../utils/tradingTime';

interface StockHolding {
  code: string;
  name: string;
  ratio: number; // 持仓比例（%）
}

interface StockPrice {
  code: string;
  currentPrice: number;
  prevClose: number;
  changePercent: number;
}

interface IndexPrice {
  code: string;
  name: string;
  currentValue: number;
  prevClose: number;
  changePercent: number;
}

interface FundBasicInfo {
  name: string;
  type: string;
  netValue: number;
  indexCode?: string;
  indexName?: string;
  isIndexFund?: boolean;
  // 官方估值数据（作为回退方案）
  officialEstimatedValue?: number;
  officialEstimatedGrowth?: number;
  officialUpdateTime?: string;
}

export class ValuationCalculator {
  /**
   * 获取基金持仓详情（包含实时价格）
   */
  async getFundHoldingsWithPrice(fundCode: string): Promise<StockHoldingDetail[]> {
    try {
      // 1. 获取持仓数据
      const holdings = await this.getFundHoldings(fundCode);
      if (holdings.length === 0) return [];

      // 2. 获取股票价格
      const stockCodes = holdings.map(h => h.code);
      const priceMap = await this.getStockPrices(stockCodes);

      // 3. 合并数据
      return holdings.map(holding => {
        const price = priceMap.get(holding.code);
        return {
          code: holding.code,
          name: holding.name,
          ratio: holding.ratio,
          currentPrice: price?.currentPrice,
          prevClose: price?.prevClose,
          changePercent: price?.changePercent,
        };
      });
    } catch (error) {
      console.error('获取持仓详情失败:', error);
      return [];
    }
  }
  /**
   * 获取基金持仓数据
   */
  async getFundHoldings(fundCode: string): Promise<StockHolding[]> {
    try {
      const url = `/api/holdings/FundArchivesDatas.aspx?type=jjcc&code=${fundCode}&topline=10`;
      const response = await fetch(url);
      const html = await response.text();

      // 解析HTML获取持仓数据
      const holdings = this.parseHoldingsFromHtml(html);
      return holdings;
    } catch (error) {
      console.error('获取持仓数据失败:', error);
      return [];
    }
  }

  /**
   * 解析持仓HTML数据
   */
  private parseHoldingsFromHtml(html: string): StockHolding[] {
    try {
      // 直接用正则提取 content 的值
      const contentMatch = html.match(/content:"(.*?)",arryear/s);
      if (!contentMatch) {
        console.error('未找到 content');
        return [];
      }

      const content = contentMatch[1];

      if (!content) {
        console.error('content 为空');
        return [];
      }

      // 解析表格数据
      const parser = new DOMParser();
      const doc = parser.parseFromString(content, 'text/html');

      // 只获取第一个表格（最新季报）
      const firstTable = doc.querySelector('tbody');
      if (!firstTable) {
        console.error('未找到表格');
        return [];
      }

      const rows = firstTable.querySelectorAll('tr');
      console.log('找到行数:', rows.length);

      const holdings: StockHolding[] = [];
      rows.forEach((row, index) => {
        const cells = row.querySelectorAll('td');
        if (cells.length >= 7) {
          // 股票代码在第2列的 <a> 标签内
          const codeLink = cells[1].querySelector('a');
          const code = codeLink?.textContent?.trim() || '';

          // 股票名称在第3列的 <a> 标签内
          const nameLink = cells[2].querySelector('a');
          const name = nameLink?.textContent?.trim() || '';

          // 持仓比例在第7列
          const ratioText = cells[6]?.textContent?.trim() || '0';
          const ratio = parseFloat(ratioText.replace('%', ''));

          console.log(`行 ${index + 1}:`, { code, name, ratio });

          if (code && name && !isNaN(ratio)) {
            holdings.push({ code, name, ratio });
          }
        }
      });

      console.log('解析到持仓数:', holdings.length);
      return holdings;
    } catch (error) {
      console.error('解析持仓数据失败:', error);
      return [];
    }
  }

  /**
   * 获取基金历史净值数据
   */
  private async getFundHistoryData(fundCode: string, days: number = 10): Promise<FundHistoryItem[]> {
    try {
      const url = `/api/history/f10/lsjz?fundCode=${fundCode}&pageIndex=1&pageSize=${days}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.Data || !data.Data.LSJZList) return [];

      return data.Data.LSJZList;
    } catch (error) {
      console.error('获取历史净值失败:', error);
      return [];
    }
  }

  /**
   * 计算历史涨跌幅
   */
  private async calculateHistoricalGrowth(fundCode: string): Promise<{
    weekGrowth?: number;
    monthGrowth?: number;
  }> {
    try {
      // 获取最近10天的历史数据（确保有7个交易日）
      const history = await this.getFundHistoryData(fundCode, 10);

      if (history.length === 0) {
        return {};
      }

      const sortedHistory = [...history].sort((a, b) => b.FSRQ.localeCompare(a.FSRQ));

      // 计算7日涨跌幅
      let weekGrowth: number | undefined;

      // 使用历史数据中的最新净值（第一条）作为基准
      // 因为currentNetValue可能不是最新的
      if (sortedHistory.length >= 7) {
        const latestValue = parseFloat(sortedHistory[0].DWJZ);  // 最新净值
        const weekAgoValue = parseFloat(sortedHistory[6].DWJZ); // 7个交易日前的净值

        if (latestValue > 0 && weekAgoValue > 0) {
          weekGrowth = ((latestValue - weekAgoValue) / weekAgoValue) * 100;

          console.log(`7日涨跌幅计算 [${fundCode}]:`, {
            最新日期: sortedHistory[0].FSRQ,
            最新净值: latestValue,
            七日前日期: sortedHistory[6].FSRQ,
            七日前净值: weekAgoValue,
            涨跌幅: weekGrowth.toFixed(2) + '%',
          });
        }
      }

      return {
        weekGrowth,
      };
    } catch (error) {
      console.error('计算历史涨跌幅失败:', error);
      return {};
    }
  }

  /**
   * 获取指数实时行情
   */
  async getIndexPrice(indexCode: string): Promise<IndexPrice | null> {
    try {
      // 格式化指数代码
      let formattedCode = indexCode;
      if (!indexCode.startsWith('sh') && !indexCode.startsWith('sz')) {
        // 根据指数代码判断市场
        if (indexCode.startsWith('399')) {
          formattedCode = `sz${indexCode}`;
        } else {
          formattedCode = `sh${indexCode}`;
        }
      }

      const url = `/api/stock/q=${formattedCode}`;
      const response = await fetch(url);
      const text = await response.text();

      const match = text.match(/v_(.*?)="(.*?)";/);
      if (match) {
        const data = match[2].split('~');

        if (data.length >= 5) {
          const currentValue = parseFloat(data[3]);
          const prevClose = parseFloat(data[4]);
          const changePercent = prevClose > 0
            ? ((currentValue - prevClose) / prevClose) * 100
            : 0;

          return {
            code: indexCode,
            name: data[1] || '',
            currentValue,
            prevClose,
            changePercent,
          };
        }
      }

      return null;
    } catch (error) {
      console.error('获取指数行情失败:', error);
      return null;
    }
  }

  /**
   * 获取股票实时价格
   */
  async getStockPrices(stockCodes: string[]): Promise<Map<string, StockPrice>> {
    const priceMap = new Map<string, StockPrice>();

    try {
      // 转换股票代码格式（添加市场前缀）
      const formattedCodes = stockCodes.map(code => {
        if (code.startsWith('6')) return `sh${code}`;
        if (code.startsWith('0') || code.startsWith('3')) return `sz${code}`;
        if (code.startsWith('688')) return `sh${code}`;
        return code;
      });

      // 批量获取股票价格（使用腾讯财经API）
      const url = `/api/stock/q=${formattedCodes.join(',')}`;
      const response = await fetch(url);
      const text = await response.text();

      // 解析腾讯财经返回的数据
      const lines = text.split('\n');
      lines.forEach((line) => {
        const match = line.match(/v_(.*?)="(.*?)";/);
        if (match) {
          const code = match[1].replace(/^(sh|sz)/, '');
          const data = match[2].split('~');

          if (data.length >= 5) {
            const currentPrice = parseFloat(data[3]);  // 当前价
            const prevClose = parseFloat(data[4]);     // 昨收价
            const changePercent = prevClose > 0
              ? ((currentPrice - prevClose) / prevClose) * 100
              : 0;

            priceMap.set(code, {
              code,
              currentPrice,
              prevClose,
              changePercent,
            });
          }
        }
      });
    } catch (error) {
      console.error('获取股票价格失败:', error);
    }

    return priceMap;
  }

  /**
   * 计算基金估值
   */
  async calculateValuation(
    fundCode: string,
    lastNetValue: number,
    fundInfo?: FundBasicInfo
  ): Promise<{
    estimatedValue: number;
    estimatedGrowth: number;
    updateTime: string;
    estimateMethod: 'official' | 'holding' | 'index' | 'realtime';
  }> {
    try {
      // 优先级1: 使用官方估值（最准确）
      if (fundInfo?.officialEstimatedGrowth !== undefined && fundInfo.officialEstimatedValue) {
        console.log(`使用官方估值 [${fundCode}]:`, {
          官方估值: fundInfo.officialEstimatedValue,
          官方涨跌: fundInfo.officialEstimatedGrowth.toFixed(2) + '%',
          更新时间: fundInfo.officialUpdateTime,
        });

        return {
          estimatedValue: fundInfo.officialEstimatedValue,
          estimatedGrowth: fundInfo.officialEstimatedGrowth,
          updateTime: fundInfo.officialUpdateTime || new Date().toISOString(),
          estimateMethod: 'official',
        };
      }

      // 优先级2: 如果是指数型基金且有指数代码，使用指数跟踪法
      if (fundInfo?.isIndexFund && fundInfo.indexCode) {
        return await this.calculateIndexFundValuation(
          fundCode,
          lastNetValue,
          fundInfo.indexCode,
          fundInfo.indexName || ''
        );
      }

      // 优先级3: 使用持仓加权法（最后的选择）
      return await this.calculateHoldingBasedValuation(fundCode, lastNetValue);
    } catch (error) {
      console.error('计算估值失败:', error);
      return {
        estimatedValue: lastNetValue,
        estimatedGrowth: 0,
        updateTime: new Date().toISOString(),
        estimateMethod: 'holding',
      };
    }
  }

  /**
   * 指数跟踪法估值（用于指数型基金）
   */
  private async calculateIndexFundValuation(
    fundCode: string,
    lastNetValue: number,
    indexCode: string,
    indexName: string
  ): Promise<{
    estimatedValue: number;
    estimatedGrowth: number;
    updateTime: string;
    estimateMethod: 'holding' | 'index';
  }> {
    try {
      // 获取指数实时行情
      const indexPrice = await this.getIndexPrice(indexCode);

      if (!indexPrice) {
        console.log(`无法获取指数 ${indexCode} 行情，回退到持仓法`);
        return await this.calculateHoldingBasedValuation(fundCode, lastNetValue);
      }

      // 指数型基金的估值 = 指数涨跌幅 * 95%（考虑5%现金仓位）
      const estimatedGrowth = indexPrice.changePercent * 0.95;
      const estimatedValue = lastNetValue * (1 + estimatedGrowth / 100);

      console.log(`指数跟踪法估值 [${fundCode}]:`, {
        跟踪指数: indexName,
        指数代码: indexCode,
        指数涨跌: indexPrice.changePercent.toFixed(2) + '%',
        估算涨跌: estimatedGrowth.toFixed(2) + '%',
      });

      // 记录估值数据
      valuationCorrection.recordEstimation(
        fundCode,
        estimatedValue,
        estimatedGrowth,
        95 // 指数基金覆盖率视为95%
      );

      return {
        estimatedValue,
        estimatedGrowth,
        updateTime: new Date().toISOString(),
        estimateMethod: 'index',
      };
    } catch (error) {
      console.error('指数跟踪法估值失败:', error);
      return await this.calculateHoldingBasedValuation(fundCode, lastNetValue);
    }
  }

  /**
   * 持仓加权法估值（用于主动型基金）
   */
  private async calculateHoldingBasedValuation(
    fundCode: string,
    lastNetValue: number
  ): Promise<{
    estimatedValue: number;
    estimatedGrowth: number;
    updateTime: string;
    estimateMethod: 'holding';
  }> {
    try {
      // 1. 获取基金持仓
      const holdings = await this.getFundHoldings(fundCode);
      if (holdings.length === 0) {
        return {
          estimatedValue: lastNetValue,
          estimatedGrowth: 0,
          updateTime: new Date().toISOString(),
          estimateMethod: 'holding',
        };
      }

      // 2. 获取股票价格
      const stockCodes = holdings.map(h => h.code);
      const priceMap = await this.getStockPrices(stockCodes);

      // 3. 计算估值涨跌幅
      let totalWeightedChange = 0;
      let totalWeight = 0;

      holdings.forEach((holding) => {
        const price = priceMap.get(holding.code);
        if (price) {
          totalWeightedChange += price.changePercent * holding.ratio;
          totalWeight += holding.ratio;
        }
      });

      // 4. 计算原始估算涨跌幅（加权平均）
      const rawEstimatedGrowth = totalWeight > 0
        ? totalWeightedChange / totalWeight  // 用总权重归一化
        : 0;

      // 5. 应用修正系数
      const correctedGrowth = valuationCorrection.applyCorrection(
        fundCode,
        rawEstimatedGrowth,
        totalWeight
      );

      // 6. 记录估值数据（用于后续修正）
      valuationCorrection.recordEstimation(
        fundCode,
        lastNetValue * (1 + correctedGrowth / 100),
        correctedGrowth,
        totalWeight
      );

      // 7. 计算估算净值
      const estimatedValue = lastNetValue * (1 + correctedGrowth / 100);

      console.log(`持仓加权法估值 [${fundCode}]:`, {
        原始涨跌: rawEstimatedGrowth.toFixed(2) + '%',
        修正后: correctedGrowth.toFixed(2) + '%',
        覆盖率: totalWeight.toFixed(1) + '%',
      });

      return {
        estimatedValue,
        estimatedGrowth: correctedGrowth,
        updateTime: new Date().toISOString(),
        estimateMethod: 'holding',
      };
    } catch (error) {
      console.error('持仓加权法估值失败:', error);
      return {
        estimatedValue: lastNetValue,
        estimatedGrowth: 0,
        updateTime: new Date().toISOString(),
        estimateMethod: 'holding',
      };
    }
  }

  /**
   * 获取基金完整信息（包含自计算估值）
   */
  async getFundWithValuation(fundCode: string): Promise<Fund | null> {
    try {
      // 1. 获取基金基本信息和最新净值
      const basicInfo = await this.getFundBasicInfo(fundCode);
      if (!basicInfo) return null;

      // 2. 计算实时估值（内部已按优先级处理：官方估值 > 指数跟踪 > 持仓加权）
      const valuation = await this.calculateValuation(
        fundCode,
        basicInfo.netValue,
        basicInfo
      );

      // 3. 计算历史涨跌幅（7日、30日等）
      const historicalGrowth = await this.calculateHistoricalGrowth(fundCode);

      // 4. 计算当日实际涨跌幅（基于历史净值）
      let dayGrowth = 0;
      try {
        const history = await this.getFundHistoryData(fundCode, 10);
        const sortedHistory = [...history].sort((a, b) => b.FSRQ.localeCompare(a.FSRQ));

        if (sortedHistory.length >= 2) {
          const latestValue = parseFloat(sortedHistory[0].DWJZ);
          const prevValue = parseFloat(sortedHistory[1].DWJZ);

          if (prevValue > 0) {
            dayGrowth = ((latestValue - prevValue) / prevValue) * 100;

            console.log(`当日实际涨跌幅 [${fundCode}]:`, {
              最新净值: latestValue,
              最新日期: sortedHistory[0].FSRQ,
              前一日净值: prevValue,
              前一日日期: sortedHistory[1].FSRQ,
              涨跌幅: dayGrowth.toFixed(2) + '%',
            });
          }
        }
      } catch (error) {
        console.error('计算当日涨跌幅失败:', error);
      }

      return {
        code: fundCode,
        name: basicInfo.name,
        type: basicInfo.type,
        netValue: basicInfo.netValue,
        estimatedValue: valuation.estimatedValue,
        dayGrowth: dayGrowth,
        estimatedGrowth: valuation.estimatedGrowth,
        updateTime: valuation.updateTime,
        indexCode: basicInfo.indexCode,
        indexName: basicInfo.indexName,
        isIndexFund: basicInfo.isIndexFund,
        estimateMethod: valuation.estimateMethod,
        weekGrowth: historicalGrowth.weekGrowth,
        monthGrowth: historicalGrowth.monthGrowth,
      };
    } catch (error) {
      console.error('获取基金信息失败:', error);
      return null;
    }
  }

  /**
   * 获取基金基本信息
   */
  private async getFundBasicInfo(fundCode: string): Promise<FundBasicInfo | null> {
    try {
      // 1. 从天天基金网获取基本信息
      const url = `/api/fund/js/${fundCode}.js`;
      const response = await fetch(url);
      const text = await response.text();

      const startIndex = text.indexOf('(');
      const endIndex = text.lastIndexOf(')');
      if (startIndex < 0 || endIndex <= startIndex) return null;

      const raw = text.slice(startIndex + 1, endIndex).trim();
      if (!raw || raw === 'null') return null;

      let data: {
        name: string;
        dwjz: string;
        gsz?: string;
        gszzl?: string;
        gztime?: string;
      };

      try {
        data = JSON.parse(raw) as {
          name: string;
          dwjz: string;
          gsz?: string;
          gszzl?: string;
          gztime?: string;
        };
      } catch (error) {
        const start = raw.indexOf('{');
        const end = raw.lastIndexOf('}');
        if (start < 0 || end <= start) {
          console.error('Parse fund basic info failed:', error);
          return null;
        }
        data = JSON.parse(raw.slice(start, end + 1)) as {
          name: string;
          dwjz: string;
          gsz?: string;
          gszzl?: string;
          gztime?: string;
        };
      }

      const parseNumber = (value?: string): number | undefined => {
        if (value === undefined || value === '') return undefined;
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? parsed : undefined;
      };

      // 2. 获取基金详细信息（包含跟踪指数）
      const detailUrl = `/api/funddetail/jbgk_${fundCode}.html`;
      let indexCode: string | undefined;
      let indexName: string | undefined;
      let isIndexFund = false;

      try {
        const detailResponse = await fetch(detailUrl);
        const detailHtml = await detailResponse.text();

        // 检查是否为指数型基金
        const typeMatch = detailHtml.match(/基金类型<\/th><td>(.*?)<\/td>/);
        if (typeMatch && typeMatch[1].includes('指数')) {
          isIndexFund = true;

          // 提取跟踪指数信息
          const indexMatch = detailHtml.match(/跟踪标的<\/th><td>(.*?)<\/td>/);
          if (indexMatch) {
            indexName = indexMatch[1].trim();

            // 根据指数名称推断指数代码
            indexCode = this.inferIndexCode(indexName);

            console.log(`识别指数型基金 [${fundCode}]:`, {
              基金名称: data.name,
              跟踪指数: indexName,
              指数代码: indexCode,
            });
          }
        }
      } catch (error) {
        console.log('获取基金详细信息失败，尝试使用手动配置', error);
      }

      // 3. 如果自动识别失败，尝试使用手动配置
      if (!isIndexFund || !indexCode) {
        const manualConfig = getFundIndexConfig(fundCode);
        if (manualConfig) {
          isIndexFund = manualConfig.isIndexFund;
          indexCode = manualConfig.indexCode;
          indexName = manualConfig.indexName;

          console.log(`使用手动配置 [${fundCode}]:`, {
            基金名称: data.name,
            跟踪指数: indexName,
            指数代码: indexCode,
          });
        }
      }

      return {
        name: data.name,
        type: '',
        netValue: parseFloat(data.dwjz) || 0,
        indexCode,
        indexName,
        isIndexFund,
        // 保存官方估值数据作为回退方案
        officialEstimatedValue: (() => {
          const officialDate = data.gztime ? data.gztime.split(' ')[0] : '';
          if (officialDate !== getChinaDateString()) return undefined;
          return parseNumber(data.gsz);
        })(),
        officialEstimatedGrowth: (() => {
          const officialDate = data.gztime ? data.gztime.split(' ')[0] : '';
          if (officialDate !== getChinaDateString()) return undefined;
          return parseNumber(data.gszzl);
        })(),
        officialUpdateTime: data.gztime || undefined,
      };
    } catch (error) {
      console.error('获取基金基本信息失败:', error);
      return null;
    }
  }

  /**
   * 根据指数名称推断指数代码
   */
  private inferIndexCode(indexName: string): string | undefined {
    const indexMap: Record<string, string> = {
      '上证50': '000016',
      '上证指数': '000001',
      '沪深300': '000300',
      '中证500': '000905',
      '中证1000': '000852',
      '创业板指': '399006',
      '科创50': '000688',
      '中证红利': '000922',
      '中证消费': '000932',
      '中证医药': '000933',
      '中证白酒': '399997',
      '中证银行': '399986',
      '中证证券': '399975',
      '中证军工': '399967',
      '中证环保': '000827',
      '中证新能源': '399808',
      '中证芯片': '931865',
      '中证有色金属矿业主题指数': '399395',  // 018133跟踪的指数
      '中证有色金属': '399395',
      '中证有色': '399395',
    };

    // 精确匹配
    if (indexMap[indexName]) {
      return indexMap[indexName];
    }

    // 模糊匹配
    for (const [name, code] of Object.entries(indexMap)) {
      if (indexName.includes(name)) {
        return code;
      }
    }

    // 如果无法匹配，返回undefined，将回退到持仓法
    console.log(`无法识别指数: ${indexName}`);
    return undefined;
  }
}

export const valuationCalculator = new ValuationCalculator();
