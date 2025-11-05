import { CustomerService } from '../customer.service';
import { ICustomerRepository } from '../../domain/interfaces/ICustomerRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { GraphType } from '../../domain/value-objects/GraphType';
import { GroupingPeriod } from '../../domain/value-objects/GroupingPeriod';
import { CustomerData } from '../../domain/types/CustomerData';

describe('CustomerService', () => {
  let service: CustomerService;
  let mockCustomerRepository: jest.Mocked<ICustomerRepository>;

  beforeEach(() => {
    mockCustomerRepository = {
      findByDateRange: jest.fn()
    } as any;

    service = new CustomerService(mockCustomerRepository);
  });

  describe('getCustomersData', () => {
    it('deve retornar dados de clientes formatados agrupados por dia', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-03');
      const mockCustomers: CustomerData[] = [
        {
          createDate: new Date('2024-01-01T10:00:00Z')
        },
        {
          createDate: new Date('2024-01-01T14:00:00Z')
        },
        {
          createDate: new Date('2024-01-02T09:00:00Z')
        }
      ];

      mockCustomerRepository.findByDateRange.mockResolvedValue(mockCustomers);

      const result = await service.getCustomersData(dateRange, GraphType.LINE, GroupingPeriod.DAY);

      expect(mockCustomerRepository.findByDateRange).toHaveBeenCalledWith(dateRange);
      expect(result.type).toBe('line');
      expect(result.title).toBe('Novos Clientes por Período');
      expect(result.data.labels).toContain('2024-01-01');
      expect(result.data.labels).toContain('2024-01-02');
      expect(result.data.datasets[0].data.length).toBeGreaterThan(0);
    });

    it('deve retornar dados de clientes formatados agrupados por mês', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-02-28');
      const mockCustomers: CustomerData[] = [
        {
          createDate: new Date('2024-01-15T10:00:00Z')
        },
        {
          createDate: new Date('2024-01-20T14:00:00Z')
        },
        {
          createDate: new Date('2024-02-10T09:00:00Z')
        }
      ];

      mockCustomerRepository.findByDateRange.mockResolvedValue(mockCustomers);

      const result = await service.getCustomersData(dateRange, GraphType.BAR, GroupingPeriod.MONTH);

      expect(result.type).toBe('bar');
      expect(result.title).toBe('Novos Clientes por Período');
      expect(result.data.labels).toBeDefined();
      // Deve ter labels para janeiro e fevereiro
      expect(result.data.labels).toContain('2024-01');
      expect(result.data.labels).toContain('2024-02');
    });

    it('deve retornar dados de clientes formatados agrupados por semana', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-15');
      const mockCustomers: CustomerData[] = [
        {
          createDate: new Date('2024-01-05T10:00:00Z')
        }
      ];

      mockCustomerRepository.findByDateRange.mockResolvedValue(mockCustomers);

      const result = await service.getCustomersData(dateRange, GraphType.AREA, GroupingPeriod.WEEK);

      expect(result.type).toBe('area');
      expect(result.title).toBe('Novos Clientes por Período');
      expect(result.data.labels.length).toBeGreaterThan(0);
      expect(result.data.labels[0]).toMatch(/^\d{4}-W\d{2}$/);
    });

    it('deve retornar dados de clientes formatados agrupados por ano', async () => {
      const dateRange = new DateRange('2024-01-01', '2025-12-31');
      const mockCustomers: CustomerData[] = [
        {
          createDate: new Date('2024-06-15T10:00:00Z')
        },
        {
          createDate: new Date('2025-03-20T14:00:00Z')
        }
      ];

      mockCustomerRepository.findByDateRange.mockResolvedValue(mockCustomers);

      const result = await service.getCustomersData(dateRange, GraphType.LINE, GroupingPeriod.YEAR);

      expect(result.type).toBe('line');
      expect(result.title).toBe('Novos Clientes por Período');
      expect(result.data.labels).toBeDefined();
      expect(result.data.labels).toContain('2024');
      expect(result.data.labels).toContain('2025');
    });

    it('deve usar day como período padrão quando não especificado', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-02');
      const mockCustomers: CustomerData[] = [
        {
          createDate: new Date('2024-01-01T10:00:00Z')
        }
      ];

      mockCustomerRepository.findByDateRange.mockResolvedValue(mockCustomers);

      const result = await service.getCustomersData(dateRange, GraphType.LINE);

      expect(result.type).toBe('line');
      expect(result.data.labels.length).toBeGreaterThan(0);
      expect(result.data.labels[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('deve retornar estrutura vazia quando não há clientes', async () => {
      const dateRange = new DateRange('2024-01-01', '2024-01-31');
      mockCustomerRepository.findByDateRange.mockResolvedValue([]);

      const result = await service.getCustomersData(dateRange, GraphType.LINE, GroupingPeriod.DAY);

      expect(result.type).toBe('line');
      expect(result.data.labels).toBeDefined();
      // Quando há startDate/endDate, o groupByDate preenche períodos vazios
      // Então labels não estará vazio, mas os valores serão 0
      expect(Array.isArray(result.data.labels)).toBe(true);
      expect(result.data.datasets).toBeDefined();
      expect(result.data.datasets[0].data.every((val: number) => val === 0)).toBe(true);
    });
  });
});

