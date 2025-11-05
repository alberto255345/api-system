import { IFilmRepository } from '../../domain/interfaces/IFilmRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { TopRentedFilmData } from '../../domain/types/FilmData';
import { RentalRepository } from './RentalRepository';

/**
 * Implementação do repositório de filmes usando Prisma
 */
export class FilmRepository implements IFilmRepository {
  private rentalRepository: RentalRepository;

  constructor() {
    this.rentalRepository = new RentalRepository();
  }

  async findTopRentedByDateRange(dateRange: DateRange, limit: number, categoryName?: string): Promise<TopRentedFilmData[]> {
    const rentalsWithFilms = await this.rentalRepository.findWithFilmByDateRange(dateRange, categoryName);

    // Agrupa por filme
    const filmCounts = rentalsWithFilms.reduce((acc: Record<string, number>, rental) => {
      const filmTitle = rental.filmTitle;
      acc[filmTitle] = (acc[filmTitle] || 0) + 1;
      return acc;
    }, {});

    // Converte para array, ordena e limita
    const data: TopRentedFilmData[] = Object.entries(filmCounts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, limit);

    return data;
  }
}

