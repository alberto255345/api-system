import { DateRange } from '../value-objects/DateRange';
import { TopRentedFilmData } from '../types/FilmData';

/**
 * Interface para repositório de filmes
 */
export interface IFilmRepository {
  /**
   * Busca os filmes mais alugados dentro de um intervalo de datas
   * @param dateRange Intervalo de datas
   * @param limit Limite de resultados
   * @param categoryName Nome da categoria (opcional)
   */
  findTopRentedByDateRange(dateRange: DateRange, limit: number, categoryName?: string): Promise<TopRentedFilmData[]>;
}

