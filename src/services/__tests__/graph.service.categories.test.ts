import { GraphService } from '../graph.service';
import { prisma } from '../../utils/prisma';
import { GraphWithLabelsResult } from '../../utils/dataFormatter';

// Mock do prisma
jest.mock('../../utils/prisma', () => ({
  prisma: {
    $queryRaw: jest.fn()
  }
}));

describe('GraphService - Categories', () => {
  let service: GraphService;

  beforeEach(() => {
    service = new GraphService();
    jest.clearAllMocks();
  });

  describe('getCategoriesData', () => {
    it('deve retornar dados de categorias formatados', async () => {
      const mockResult = [
        { category_name: 'Action', total_revenue: 12500.50 },
        { category_name: 'Comedy', total_revenue: 9800.25 },
        { category_name: 'Drama', total_revenue: 11200.75 }
      ];

      (prisma.$queryRaw as jest.Mock).mockResolvedValue(mockResult);

      const result = await service.getCategoriesData('2024-01-01', '2024-01-31', 'pie');

      expect(prisma.$queryRaw).toHaveBeenCalled();
      expect(result.type).toBe('pie');
      expect(result.title).toBe('Receita por Categoria');
      const resultWithLabels = result as GraphWithLabelsResult;
      expect(resultWithLabels.data.labels).toContain('Action');
      expect(resultWithLabels.data.labels).toContain('Comedy');
      expect(resultWithLabels.data.labels).toContain('Drama');
    });
  });
});

