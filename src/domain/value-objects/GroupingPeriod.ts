/**
 * Tipos de agrupamento de dados por período
 */
export enum GroupingPeriod {
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year'
}

/**
 * Converte string para GroupingPeriod
 */
export function toGroupingPeriod(value: string): GroupingPeriod {
  const normalized = value.toLowerCase();
  if (Object.values(GroupingPeriod).includes(normalized as GroupingPeriod)) {
    return normalized as GroupingPeriod;
  }
  return GroupingPeriod.DAY; // padrão
}

