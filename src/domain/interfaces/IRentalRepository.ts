import { DateRange } from '../value-objects/DateRange';
import { RentalData, RentalWithFilmData } from '../types/RentalData';

/**
 * Interface para repositório de aluguéis
 */
export interface IRentalRepository {
  /**
   * Busca aluguéis dentro de um intervalo de datas
   * @param dateRange Intervalo de datas
   * @param categoryName Nome da categoria (opcional)
   */
  findByDateRange(dateRange: DateRange, categoryName?: string): Promise<RentalData[]>;

  /**
   * Busca aluguéis com informações do filme dentro de um intervalo de datas
   * @param dateRange Intervalo de datas
   * @param categoryName Nome da categoria (opcional)
   */
  findWithFilmByDateRange(dateRange: DateRange, categoryName?: string): Promise<RentalWithFilmData[]>;
}

