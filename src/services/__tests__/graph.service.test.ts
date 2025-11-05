import { GraphService } from '../graph.service';
import { prisma } from '../../utils/prisma';
import { GraphWithLabelsResult } from '../../utils/dataFormatter';

// Mock do prisma
jest.mock('../../utils/prisma', () => ({
  prisma: {
    payment: {
      findMany: jest.fn()
    },
    rental: {
      findMany: jest.fn()
    },
    category: {
      findMany: jest.fn()
    },
    customer: {
      findMany: jest.fn()
    },
    $queryRaw: jest.fn()
  }
}));

describe('GraphService', () => {
  let service: GraphService;

  beforeEach(() => {
    service = new GraphService();
    jest.clearAllMocks();
  });

  describe('getRevenueData', () => {
    it('deve retornar dados de receita formatados', async () => {
      const mockPayments = [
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

      (prisma.payment.findMany as jest.Mock).mockResolvedValue(mockPayments);

      const result = await service.getRevenueData('2024-01-01', '2024-01-31', 'line');

      expect(prisma.payment.findMany).toHaveBeenCalledWith({
        where: {
          paymentDate: {
            gte: new Date('2024-01-01'),
            lte: new Date('2024-01-31')
          }
        },
        select: {
          amount: true,
          paymentDate: true
        },
        orderBy: {
          paymentDate: 'asc'
        }
      });

      expect(result.type).toBe('line');
      expect(result.title).toBe('Receita por Período');
      const resultWithLabels = result as GraphWithLabelsResult;
      expect(resultWithLabels.data.labels).toContain('2024-01-01');
      expect(resultWithLabels.data.labels).toContain('2024-01-02');
    });
  });

  describe('getRentalsData', () => {
    it('deve retornar dados de aluguéis formatados', async () => {
      const mockRentals = [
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

      (prisma.rental.findMany as jest.Mock).mockResolvedValue(mockRentals);

      const result = await service.getRentalsData('2024-01-01', '2024-01-31', 'bar');

      expect(prisma.rental.findMany).toHaveBeenCalled();
      expect(result.type).toBe('bar');
      expect(result.title).toBe('Aluguéis por Período');
    });
  });

  describe('getFilmsData', () => {
    it('deve retornar dados de filmes mais alugados com limit padrão', async () => {
      const mockRentals = [
        {
          inventory: {
            film: {
              title: 'Filme A'
            }
          }
        },
        {
          inventory: {
            film: {
              title: 'Filme A'
            }
          }
        },
        {
          inventory: {
            film: {
              title: 'Filme B'
            }
          }
        }
      ];

      (prisma.rental.findMany as jest.Mock).mockResolvedValue(mockRentals);

      const result = await service.getFilmsData('2024-01-01', '2024-01-31', 'bar');

      expect(result.type).toBe('bar');
      expect(result.title).toBe('Top 10 Filmes Mais Alugados');
    });

    it('deve retornar dados de filmes mais alugados com limit customizado', async () => {
      const mockRentals = [
        {
          inventory: {
            film: {
              title: 'Filme A'
            }
          }
        }
      ];

      (prisma.rental.findMany as jest.Mock).mockResolvedValue(mockRentals);

      const result = await service.getFilmsData('2024-01-01', '2024-01-31', 'bar', 5);

      expect(result.title).toBe('Top 5 Filmes Mais Alugados');
    });
  });
});

