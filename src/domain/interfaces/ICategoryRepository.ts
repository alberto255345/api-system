import { DateRange } from '../value-objects/DateRange';
import { CategoryRevenueData } from '../types/CategoryData';

/**
 * Interface para repositório de categorias
 */
export interface ICategoryRepository {
  /**
   * Busca receita por categoria dentro de um intervalo de datas
   */
  findRevenueByDateRange(dateRange: DateRange): Promise<CategoryRevenueData[]>;

  /**
   * Busca todas as categorias disponíveis
   */
  findAll(): Promise<string[]>;
}

