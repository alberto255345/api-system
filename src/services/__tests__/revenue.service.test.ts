import { RevenueService } from '../revenue.service';
import { IPaymentRepository } from '../../domain/interfaces/IPaymentRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { GraphType } from '../../domain/value-objects/GraphType';
import { PaymentData } from '../../domain/types/PaymentData';

describe('RevenueService', () => {
  let service: RevenueService;
  let mockPaymentRepository: jest.Mocked<IPaymentRepository>;

  beforeEach(() => {
    mockPaymentRepository = {
      findByDateRange: jest.fn()
    } as any;

    service = new RevenueService(mockPaymentRepository);
  });

  describe('getRevenueData', () => {
    it('deve retornar dados de receita formatados', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      const mockPayments: PaymentData[] = [
        {
          amount: 10.50,
          paymentDate: new Date('2024-01-01')
        },
        {
          amount: 15.75,
          paymentDate: new Date('2024-01-01')
        },
        {
          amount: 20.00,
          paymentDate: new Date('2024-01-02')
        }
      ];

      mockPaymentRepository.findByDateRange.mockResolvedValue(mockPayments);

      const result = await service.getRevenueData(dateRange, GraphType.LINE);

      expect(mockPaymentRepository.findByDateRange).toHaveBeenCalledWith(dateRange, undefined);
      expect(result.type).toBe('line');
      expect(result.title).toBe('Receita por Período');
      expect(result.data.labels).toContain('2024-01-01');
      expect(result.data.labels).toContain('2024-01-02');
      expect(result.data.datasets[0].data).toContain(26.25); // 10.50 + 15.75
      expect(result.data.datasets[0].data).toContain(20.00);
    });
  });
});

