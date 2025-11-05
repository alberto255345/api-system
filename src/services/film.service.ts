import { IFilmRepository } from '../domain/interfaces/IFilmRepository';
import { DateRange } from '../domain/value-objects/DateRange';
import { GraphType } from '../domain/value-objects/GraphType';
import { DataFormatter } from '../utils/dataFormatter';
import { TopRentedFilmData } from '../domain/types/FilmData';

/**
 * Serviço especializado para filmes
 */
export class FilmService {
  private filmRepository: IFilmRepository;
  private formatter: DataFormatter;

  constructor(filmRepository: IFilmRepository) {
    this.filmRepository = filmRepository;
    this.formatter = new DataFormatter();
  }

  /**
   * Retorna dados de filmes mais alugados formatados para gráficos
   * @param dateRange Intervalo de datas
   * @param graphType Tipo de gráfico
   * @param limit Limite de resultados
   * @param categoryName Nome da categoria (opcional)
   */
  async getFilmsData(dateRange: DateRange, graphType: GraphType, limit: number = 10, categoryName?: string): Promise<any> {
    const topFilms = await this.filmRepository.findTopRentedByDateRange(dateRange, limit, categoryName);

    // Os dados já vêm no formato correto do repositório
    const title = categoryName
      ? `Top ${limit} Filmes Mais Alugados - ${categoryName}`
      : `Top ${limit} Filmes Mais Alugados`;

    return this.formatter.format(topFilms, graphType, title);
  }
}

