/**
 * 交易时间工具函数
 */

const CHINA_TIMEZONE_OFFSET_MINUTES = 8 * 60;

const getChinaTimeParts = (date: Date) => {
  const utcTime = date.getTime() + date.getTimezoneOffset() * 60000;
  const chinaTime = new Date(utcTime + CHINA_TIMEZONE_OFFSET_MINUTES * 60000);

  return {
    year: chinaTime.getUTCFullYear(),
    month: chinaTime.getUTCMonth() + 1,
    date: chinaTime.getUTCDate(),
    day: chinaTime.getUTCDay(),
    hours: chinaTime.getUTCHours(),
    minutes: chinaTime.getUTCMinutes(),
  };
};

/**
 * 判断是否为交易日（简化版，不考虑节假日）
 */
export function isTradingDay(date: Date = new Date()): boolean {
  const { day } = getChinaTimeParts(date);
  // 周一到周五
  return day >= 1 && day <= 5;
}

/**
 * 判断是否在交易时间内
 */
export function isTradingTime(date: Date = new Date()): boolean {
  if (!isTradingDay(date)) {
    return false;
  }

  const { hours, minutes } = getChinaTimeParts(date);
  const time = hours * 100 + minutes;

  // 上午：9:30-11:30
  const morningStart = 930;
  const morningEnd = 1130;

  // 下午：13:00-15:00
  const afternoonStart = 1300;
  const afternoonEnd = 1500;

  return (time >= morningStart && time <= morningEnd) ||
         (time >= afternoonStart && time <= afternoonEnd);
}

/**
 * 获取交易状态描述
 */
export function getTradingStatus(date: Date = new Date()): {
  isTrading: boolean;
  status: string;
  description: string;
} {
  if (!isTradingDay(date)) {
    return {
      isTrading: false,
      status: 'closed',
      description: '休市',
    };
  }

  const { hours, minutes } = getChinaTimeParts(date);
  const time = hours * 100 + minutes;

  // 上午交易时间
  if (time >= 930 && time <= 1130) {
    return {
      isTrading: true,
      status: 'trading',
      description: '交易中',
    };
  }

  // 下午交易时间
  if (time >= 1300 && time <= 1500) {
    return {
      isTrading: true,
      status: 'trading',
      description: '交易中',
    };
  }

  // 盘前
  if (time < 930) {
    return {
      isTrading: false,
      status: 'pre-market',
      description: '盘前',
    };
  }

  // 午间休市
  if (time > 1130 && time < 1300) {
    return {
      isTrading: false,
      status: 'lunch-break',
      description: '午间休市',
    };
  }

  // 盘后
  return {
    isTrading: false,
    status: 'after-market',
    description: '盘后',
  };
}

/**
 * 格式化交易状态显示
 */
export function formatTradingStatus(): string {
  const status = getTradingStatus();
  const { hours, minutes } = getChinaTimeParts(new Date());
  const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  if (status.isTrading) {
    return `${status.description} ${timeStr}`;
  }

  return status.description;
}

export function getChinaDateString(date: Date = new Date()): string {
  const { year, month, date: dayOfMonth } = getChinaTimeParts(date);
  const monthStr = month.toString().padStart(2, '0');
  const dayStr = dayOfMonth.toString().padStart(2, '0');
  return `${year}-${monthStr}-${dayStr}`;
}
