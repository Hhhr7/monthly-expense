// src/amountData.ts
export interface DetailItem {
  time: string; // HH:mm
  amount: number;
  name: '早餐' | '午餐' | '晚餐';
}

/** 明细：按天聚合 */
export const detailMap: Record<string, DetailItem[]> = {
  /* 2025-06 */
  '2025-06-01': [
    { time: '08:30:15', amount: 12, name: '早餐' }
  ],
  '2025-06-05': [
    { time: '09:00:07', amount: 30, name: '早餐' },
    { time: '18:00:08', amount: 36, name: '晚餐' }
  ],
  /* 2025-07 */
  '2025-07-01': [
    { time: '07:45:56', amount: 9, name: '早餐',}
  ],
  '2025-07-05': [
    { time: '10:20:23', amount: 50, name: '午餐' },
    { time: '12:30:41', amount: 38, name: '晚餐'}
  ],
  '2025-07-30': [
    { time: '09:00:44', amount: 20, name: '早餐' },
    { time: '19:00:12', amount: 10, name: '晚餐'}
  ]
};

// 生成每天的总消费金额
export const amountMap: Record<string, number> = {};
for (const [date, list] of Object.entries(detailMap)) {
  // 确保日期格式正确，不进行时区转换
  const normalizedDate = new Date(date + 'T00:00:00').toISOString().split('T')[0];
  amountMap[normalizedDate] = list.reduce((sum, it) => sum + it.amount, 0);
}

// 获取某个月的总消费金额
export const getMonthTotal = (year: number, month: number): string => {
  const ym = `${year}-${String(month).padStart(2, '0')}`;
  let total = 0;
  
  // 确保 detailMap 有值且是对象
  if (detailMap && typeof detailMap === 'object') {
    for (const [date, list] of Object.entries(detailMap)) {
      // 确保 date 是字符串且 list 是数组
      if (typeof date === 'string' && date.startsWith(ym) && Array.isArray(list)) {
        total += list.reduce((sum, item) => {
          // 确保 item 有 amount 属性且是数字
          const amount = typeof item?.amount === 'number' ? item.amount : 0;
          return sum + amount;
        }, 0);
      }
    }
  }

  
  return total.toFixed(2);
};


