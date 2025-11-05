import { RentalService } from '../rental.service';
import { IRentalRepository } from '../../domain/interfaces/IRentalRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { GraphType } from '../../domain/value-objects/GraphType';
import { RentalData } from '../../domain/types/RentalData';

describe('RentalService', () => {
  let service: RentalService;
  let mockRentalRepository: jest.Mocked<IRentalRepository>;

  beforeEach(() => {
    mockRentalRepository = {
      findByDateRange: jest.fn(),
      findWithFilmByDateRange: jest.fn()
    } as any;

    service = new RentalService(mockRentalRepository);
  });

  describe('getRentalsData', () => {
    it('deve retornar dados de aluguéis formatados', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      const mockRentals: RentalData[] = [
        {
          rentalDate: new Date('2024-01-01')
        },
        {
          rentalDate: new Date('2024-01-01')
        },
        {
          rentalDate: new Date('2024-01-02')
        }
      ];

      mockRentalRepository.findByDateRange.mockResolvedValue(mockRentals);

      const result = await service.getRentalsData(dateRange, GraphType.BAR);

      expect(mockRentalRepository.findByDateRange).toHaveBeenCalledWith(dateRange, undefined);
      expect(result.type).toBe('bar');
      expect(result.title).toBe('Aluguéis por Período');
      expect(result.data.labels).toContain('2024-01-01');
      expect(result.data.labels).toContain('2024-01-02');
      expect(result.data.datasets[0].data).toContain(2); // 2 aluguéis no dia 01
      expect(result.data.datasets[0].data).toContain(1); // 1 aluguel no dia 02
    });
  });
});

