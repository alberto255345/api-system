import { FilmService } from '../film.service';
import { IFilmRepository } from '../../domain/interfaces/IFilmRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { GraphType } from '../../domain/value-objects/GraphType';
import { TopRentedFilmData } from '../../domain/types/FilmData';

describe('FilmService', () => {
  let service: FilmService;
  let mockFilmRepository: jest.Mocked<IFilmRepository>;

  beforeEach(() => {
    mockFilmRepository = {
      findTopRentedByDateRange: jest.fn()
    } as any;

    service = new FilmService(mockFilmRepository);
  });

  describe('getFilmsData', () => {
    it('deve retornar dados de filmes formatados com limit padrão', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      const mockFilms: TopRentedFilmData[] = [
        {
          title: 'Filme A',
          rentalCount: 10
        },
        {
          title: 'Filme B',
          rentalCount: 8
        }
      ];

      mockFilmRepository.findTopRentedByDateRange.mockResolvedValue(mockFilms);

      const result = await service.getFilmsData(dateRange, GraphType.BAR);

      expect(mockFilmRepository.findTopRentedByDateRange).toHaveBeenCalledWith(dateRange, 10, undefined);
      expect(result.type).toBe('bar');
      expect(result.title).toBe('Top 10 Filmes Mais Alugados');
      expect(result.data.labels).toContain('Filme A');
      expect(result.data.labels).toContain('Filme B');
      expect(result.data.datasets[0].data).toContain(10);
      expect(result.data.datasets[0].data).toContain(8);
    });

    it('deve retornar dados de filmes formatados com limit customizado', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      const mockFilms: TopRentedFilmData[] = [
        {
          title: 'Filme A',
          rentalCount: 10
        }
      ];

      mockFilmRepository.findTopRentedByDateRange.mockResolvedValue(mockFilms);

      const result = await service.getFilmsData(dateRange, GraphType.PIE, 5);

      expect(mockFilmRepository.findTopRentedByDateRange).toHaveBeenCalledWith(dateRange, 5, undefined);
      expect(result.type).toBe('pie');
      expect(result.title).toBe('Top 5 Filmes Mais Alugados');
    });

    it('deve retornar dados de filmes formatados com categoria', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      const mockFilms: TopRentedFilmData[] = [
        {
          title: 'Filme A',
          rentalCount: 10
        }
      ];

      mockFilmRepository.findTopRentedByDateRange.mockResolvedValue(mockFilms);

      const result = await service.getFilmsData(dateRange, GraphType.BAR, 10, 'Action');

      expect(mockFilmRepository.findTopRentedByDateRange).toHaveBeenCalledWith(dateRange, 10, 'Action');
      expect(result.type).toBe('bar');
      expect(result.title).toBe('Top 10 Filmes Mais Alugados - Action');
    });


    it('deve funcionar com diferentes tipos de gráfico', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      const mockFilms: TopRentedFilmData[] = [
        {
          title: 'Filme A',
          rentalCount: 10
        }
      ];

      mockFilmRepository.findTopRentedByDateRange.mockResolvedValue(mockFilms);

      const lineResult = await service.getFilmsData(dateRange, GraphType.LINE);
      const areaResult = await service.getFilmsData(dateRange, GraphType.AREA);
      const scatterResult = await service.getFilmsData(dateRange, GraphType.SCATTER);

      expect(lineResult.type).toBe('line');
      expect(areaResult.type).toBe('area');
      expect(scatterResult.type).toBe('scatter');
    });
  });
});

