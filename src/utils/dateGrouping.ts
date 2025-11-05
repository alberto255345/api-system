import { GroupingPeriod } from '../domain/value-objects/GroupingPeriod';

/**
 * Formata uma data para o período de agrupamento especificado
 */
function formatDateByPeriod(date: Date, period: GroupingPeriod): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  switch (period) {
    case GroupingPeriod.DAY:
      return `${year}-${month}-${day}`;
    
    case GroupingPeriod.WEEK:
      // Calcula o número da semana no ano (ISO 8601)
      // A semana 1 é a primeira semana que tem pelo menos 4 dias no ano
      const startOfYear = new Date(year, 0, 1);
      const startOfYearDay = startOfYear.getDay(); // 0 = domingo, 6 = sábado
      const daysToAdd = startOfYearDay <= 3 ? -startOfYearDay : 7 - startOfYearDay;
      const firstMonday = new Date(year, 0, 1 + daysToAdd);
      const daysSinceFirstMonday = Math.floor((date.getTime() - firstMonday.getTime()) / (1000 * 60 * 60 * 24));
      const weekNumber = Math.floor(daysSinceFirstMonday / 7) + 1;
      // Se a data está antes da primeira segunda-feira, pertence à última semana do ano anterior
      if (weekNumber < 1) {
        const prevYear = year - 1;
        const prevYearStart = new Date(prevYear, 11, 31);
        return formatDateByPeriod(prevYearStart, GroupingPeriod.WEEK);
      }
      return `${year}-W${String(weekNumber).padStart(2, '0')}`;
    
    case GroupingPeriod.MONTH:
      return `${year}-${month}`;
    
    case GroupingPeriod.YEAR:
      return String(year);
    
    default:
      return `${year}-${month}-${day}`;
  }
}

/**
 * Garante que o valor é um objeto Date válido
 * Trata datas de forma consistente, evitando problemas de timezone
 */
function ensureDate(date: Date | string): Date {
  if (date instanceof Date) {
    // Se já é uma Date, retorna uma cópia para evitar problemas de mutação
    return new Date(date.getTime());
  }
  if (typeof date === 'string') {
    // Para strings, cria Date garantindo que não haja problemas de timezone
    // Se a string está no formato ISO (YYYY-MM-DD), trata como UTC
    const dateObj = new Date(date);
    // Se a data é inválida, tenta parse manual
    if (isNaN(dateObj.getTime())) {
      throw new Error(`Data inválida: ${date}`);
    }
    return dateObj;
  }
  throw new Error('Valor não é uma data válida');
}

/**
 * Gera todas as chaves de período entre startDate e endDate
 */
function generatePeriodKeys(startDate: Date, endDate: Date, period: GroupingPeriod): string[] {
  const keys: string[] = [];
  const current = new Date(startDate);
  
  // Ajusta a data inicial para o início do período
  switch (period) {
    case GroupingPeriod.DAY:
      current.setHours(0, 0, 0, 0);
      break;
    case GroupingPeriod.WEEK:
      // Ajusta para segunda-feira da semana
      const dayOfWeek = current.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      current.setDate(current.getDate() - daysToMonday);
      current.setHours(0, 0, 0, 0);
      break;
    case GroupingPeriod.MONTH:
      current.setDate(1);
      current.setHours(0, 0, 0, 0);
      break;
    case GroupingPeriod.YEAR:
      current.setMonth(0, 1);
      current.setHours(0, 0, 0, 0);
      break;
  }
  
  while (current <= endDate) {
    keys.push(formatDateByPeriod(current, period));
    
    // Incrementa para o próximo período
    switch (period) {
      case GroupingPeriod.DAY:
        current.setDate(current.getDate() + 1);
        break;
      case GroupingPeriod.WEEK:
        current.setDate(current.getDate() + 7);
        break;
      case GroupingPeriod.MONTH:
        current.setMonth(current.getMonth() + 1);
        break;
      case GroupingPeriod.YEAR:
        current.setFullYear(current.getFullYear() + 1);
        break;
    }
  }
  
  return keys;
}

/**
 * Agrupa dados por data (dia, semana, mês ou ano)
 * @param items Array de objetos com uma propriedade de data
 * @param dateGetter Função que extrai a data do item
 * @param valueGetter Função que extrai o valor do item (para soma) ou contador
 * @param isCounter Se true, conta os itens; se false, soma os valores
 * @param period Período de agrupamento (day, week, month, year)
 * @param startDate Data inicial para preencher períodos vazios (opcional)
 * @param endDate Data final para preencher períodos vazios (opcional)
 */
export function groupByDate<T>(
  items: T[],
  dateGetter: (item: T) => Date | string,
  valueGetter: (item: T) => number,
  isCounter: boolean = false,
  period: GroupingPeriod = GroupingPeriod.DAY,
  startDate?: Date,
  endDate?: Date
): Array<{ date: string; value: number }> {
  // Primeiro, agrupa os dados existentes
  const grouped = items.reduce((acc: Record<string, number>, item) => {
    const dateValue = dateGetter(item);
    const date = ensureDate(dateValue);
    const key = formatDateByPeriod(date, period);
    
    if (isCounter) {
      acc[key] = (acc[key] || 0) + 1;
    } else {
      acc[key] = (acc[key] || 0) + valueGetter(item);
    }
    
    return acc;
  }, {});

  // Se startDate e endDate foram fornecidos, preenche períodos vazios
  if (startDate && endDate) {
    const allPeriodKeys = generatePeriodKeys(startDate, endDate, period);
    const result: Array<{ date: string; value: number }> = [];
    
    // Para cada período gerado, busca o valor correspondente no grupo
    for (const key of allPeriodKeys) {
      result.push({
        date: key,
        value: grouped[key] || 0
      });
    }
    
    return result;
  }

  // Caso contrário, retorna apenas os períodos com dados
  return Object.entries(grouped)
    .map(([date, value]) => ({
      date,
      value
    }))
    .sort((a, b) => a.date.localeCompare(b.date)); // Ordena por data
}

