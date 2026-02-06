interface OfficialEstimatePayload {
  fundcode: string;
  name: string;
  jzrq: string;
  dwjz: string;
  gsz?: string;
  gszzl?: string;
  gztime?: string;
}

export interface OfficialEstimate {
  code: string;
  name: string;
  netValue: number;
  netValueDate: string;
  estimatedValue?: number;
  estimatedGrowth?: number;
  estimateTime?: string;
}

const parseNumber = (value?: string): number | undefined => {
  if (value === undefined || value === '') return undefined;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const parseJsonpPayload = (text: string): OfficialEstimatePayload | null => {
  if (!text) return null;

  const start = text.indexOf('(');
  const end = text.lastIndexOf(')');
  if (start < 0 || end <= start) return null;

  const raw = text.slice(start + 1, end).trim();
  if (!raw || raw === 'null') return null;

  try {
    return JSON.parse(raw) as OfficialEstimatePayload;
  } catch (error) {
    const rawStart = raw.indexOf('{');
    const rawEnd = raw.lastIndexOf('}');
    if (rawStart >= 0 && rawEnd > rawStart) {
      try {
        return JSON.parse(raw.slice(rawStart, rawEnd + 1)) as OfficialEstimatePayload;
      } catch {
        // fall through
      }
    }
    console.error('Parse official estimate payload failed:', error);
    return null;
  }
};

const toOfficialEstimate = (payload: OfficialEstimatePayload): OfficialEstimate | null => {
  const netValue = parseNumber(payload.dwjz);
  if (netValue === undefined) return null;

  return {
    code: payload.fundcode,
    name: payload.name,
    netValue,
    netValueDate: payload.jzrq || '',
    estimatedValue: parseNumber(payload.gsz),
    estimatedGrowth: parseNumber(payload.gszzl),
    estimateTime: payload.gztime || undefined,
  };
};

export const getOfficialEstimate = async (code: string): Promise<OfficialEstimate | null> => {
  const endpoints = [
    `/api/fund/js/${code}.js`,
    `/api/eastmoney/data/funddataforgznew.aspx?fc=${code}&t=basewap&cb=jsonp`,
  ];

  for (const url of endpoints) {
    try {
      const response = await fetch(url);
      const text = await response.text();
      const payload = parseJsonpPayload(text);
      if (!payload) continue;

      const estimate = toOfficialEstimate(payload);
      if (estimate) {
        return estimate;
      }
    } catch (error) {
      console.error('Get official estimate error:', error);
    }
  }

  return null;
};
