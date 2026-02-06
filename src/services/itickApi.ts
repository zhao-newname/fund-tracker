// Constants
const CACHE_TTL_MS = 60_000; // 1 minute cache TTL

interface ItickQuoteItem {
  s: string;
  ld: number | string;
  p: number | string;
  t?: number | string;
}

// Discriminated union for better type safety
interface ItickQuoteSuccessObject {
  code: 0;
  msg?: string | null;
  data: Record<string, ItickQuoteItem>;
}

interface ItickQuoteSuccessArray {
  code: 0;
  msg?: string | null;
  data: ItickQuoteItem[];
}

interface ItickQuoteError {
  code: number; // non-zero error code
  msg: string;
  data?: never;
}

type ItickQuoteResponse = ItickQuoteSuccessObject | ItickQuoteSuccessArray | ItickQuoteError;

export interface ItickQuote {
  code: string;
  currentPrice: number;
  prevClose: number;
  changePercent: number;
  source: 'itick';
  timestamp?: number;
}

const getItickToken = (): string => {
  return import.meta.env.VITE_ITICK_TOKEN || '';
};

const normalizeCode = (code: string): string => code.trim().toUpperCase();

const normalizeSymbolKey = (symbol: string): string[] => {
  const normalized = normalizeCode(symbol);
  const keys = new Set<string>([normalized]);

  if (normalized.includes('.')) {
    normalized.split('.').forEach(part => {
      if (part) keys.add(part);
    });
  }

  if (normalized.includes(':')) {
    normalized.split(':').forEach(part => {
      if (part) keys.add(part);
    });
  }

  if (normalized.includes('-')) {
    normalized.split('-').forEach(part => {
      if (part) keys.add(part);
    });
  }

  if (/^\d+$/.test(normalized)) {
    keys.add(normalized.replace(/^0+/, ''));
  }

  const digitMatches = normalized.match(/\d{4,6}/g) || [];
  digitMatches.forEach(token => {
    keys.add(token);
    keys.add(token.replace(/^0+/, ''));
  });

  return Array.from(keys).filter(Boolean);
};

const parseNumberValue = (value?: number | string): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const itickCache = new Map<string, { timestamp: number; data: Map<string, ItickQuote> }>();

const fetchItickQuotes = async (url: string, token: string): Promise<ItickQuoteResponse | null> => {
  try {
    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        token,
      },
    });

    if (!response.ok) {
      console.warn('iTick HTTP error:', url, response.status);
      return null;
    }

    return (await response.json()) as ItickQuoteResponse;
  } catch (error) {
    console.error('Get iTick quotes error:', error);
    return null;
  }
};

const pickCodeForRegion = (code: string, region: string): string => {
  const normalized = normalizeCode(code);
  if (region === 'JP' || region === 'TW') {
    if (normalized.length > 4) {
      return normalized.slice(-4);
    }
    return normalized;
  }

  return normalized;
};

export const getItickQuotes = async (
  region: string,
  codes: string[]
): Promise<Map<string, ItickQuote>> => {
  const quotes = new Map<string, ItickQuote>();
  const token = getItickToken();
  const cacheKey = `${region}:${codes.slice().sort().join(',')}`;
  const now = Date.now();

  if (!token || codes.length === 0) {
    if (!token) {
      console.warn('iTick token missing, skip iTick quotes');
    }
    return quotes;
  }

  const cached = itickCache.get(cacheKey);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return new Map(cached.data);
  }

  const itickCodes = codes.map(code => pickCodeForRegion(code, region));
  const uniqueCodes = Array.from(new Set(itickCodes)).filter(Boolean);

  if (uniqueCodes.length === 0) {
    return quotes;
  }

  try {
    const regionCode = region.toUpperCase();
    const queryBase = `stock/quotes?region=${encodeURIComponent(regionCode)}&codes=${encodeURIComponent(uniqueCodes.join(','))}`;
    const primaryUrl = `/api/itick/${queryBase}`;
    const fallbackUrl = `/api/itick-alt/${queryBase}`;
    let data = await fetchItickQuotes(primaryUrl, token);

    if (!data || (data.code !== undefined && data.code !== 0)) {
      if (data && data.code !== 0) {
        console.warn('iTick API error:', data.code, data.msg);
      }
      data = await fetchItickQuotes(`${primaryUrl}&token=${encodeURIComponent(token)}`, token);
    }

    if (!data || data.code !== 0) {
      data = await fetchItickQuotes(fallbackUrl, token);
      if (!data || data.code !== 0) {
        data = await fetchItickQuotes(`${fallbackUrl}&token=${encodeURIComponent(token)}`, token);
      }
    }

    if (!data || data.code !== 0) {
      if (data && data.code !== 0) {
        console.warn('iTick API error:', data.code, data.msg);
      }
      itickCache.set(cacheKey, { timestamp: now, data: new Map(quotes) });
      return quotes;
    }

    const resultMap = new Map<string, ItickQuoteItem>();
    const payload = data.data;

    if (Array.isArray(payload)) {
      payload.forEach(item => {
        if (item?.s) {
          normalizeSymbolKey(item.s).forEach(key => {
            resultMap.set(key, item);
          });
        }
      });
    } else if (payload && typeof payload === 'object') {
      Object.values(payload).forEach(item => {
        if (item?.s) {
          normalizeSymbolKey(item.s).forEach(key => {
            resultMap.set(key, item);
          });
        }
      });
    }

    codes.forEach((originalCode) => {
      const lookupCode = pickCodeForRegion(originalCode, region);
      const normalizedLookup = normalizeCode(lookupCode);
      const item =
        resultMap.get(normalizedLookup) ||
        resultMap.get(normalizedLookup.replace(/^0+/, ''));
      const lastPrice = parseNumberValue(item?.ld);
      const prevClose = parseNumberValue(item?.p);
      const timestamp = parseNumberValue(item?.t);

      if (!item || !lastPrice || !prevClose || prevClose <= 0) return;

      const changePercent = ((lastPrice - prevClose) / prevClose) * 100;
      quotes.set(originalCode, {
        code: originalCode,
        currentPrice: lastPrice,
        prevClose,
        changePercent,
        source: 'itick',
        timestamp,
      });
    });

    if (quotes.size === 0) {
      console.warn('iTick quotes empty:', regionCode, uniqueCodes, primaryUrl);
    }

    itickCache.set(cacheKey, { timestamp: now, data: new Map(quotes) });
  } catch (error) {
    console.error('Get iTick quotes error:', error);
  }

  return quotes;
};
