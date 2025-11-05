import { Request, Response } from 'express';
import { GraphController } from '../graph.controller';
import { RevenueService } from '../../services/revenue.service';
import { RentalService } from '../../services/rental.service';
import { CategoryService } from '../../services/category.service';
import { CustomerService } from '../../services/customer.service';
import { FilmService } from '../../services/film.service';
import { DateRange } from '../../domain/value-objects/DateRange';
import { GraphType } from '../../domain/value-objects/GraphType';
import { GroupingPeriod } from '../../domain/value-objects/GroupingPeriod';

// Mock dos serviços
jest.mock('../../services/revenue.service');
jest.mock('../../services/rental.service');
jest.mock('../../services/category.service');
jest.mock('../../services/customer.service');
jest.mock('../../services/film.service');

describe('GraphController', () => {
  let controller: GraphController;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockRevenueService: jest.Mocked<RevenueService>;
  let mockRentalService: jest.Mocked<RentalService>;
  let mockCategoryService: jest.Mocked<CategoryService>;
  let mockCustomerService: jest.Mocked<CustomerService>;
  let mockFilmService: jest.Mocked<FilmService>;

  beforeEach(() => {
    mockRevenueService = new RevenueService({} as any) as jest.Mocked<RevenueService>;
    mockRentalService = new RentalService({} as any) as jest.Mocked<RentalService>;
    mockCategoryService = new CategoryService({} as any) as jest.Mocked<CategoryService>;
    mockCustomerService = new CustomerService({} as any) as jest.Mocked<CustomerService>;
    mockFilmService = new FilmService({} as any) as jest.Mocked<FilmService>;

    controller = new GraphController(
      mockRevenueService,
      mockRentalService,
      mockCategoryService,
      mockCustomerService,
      mockFilmService
    );

    mockRequest = {
      query: {
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        type: 'line'
      }
    };

    mockResponse = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
  });

  describe('getRevenueData', () => {
    it('deve retornar dados de receita formatados', async () => {
      const mockData = {
        type: 'line',
        title: 'Receita por Período',
        data: { labels: [], datasets: [] }
      };

      const dateRange = new DateRange('2024-01-01', '2024-12-31');
      mockRevenueService.getRevenueData = jest.fn().mockResolvedValue(mockData);

      await controller.getRevenueData(mockRequest as Request, mockResponse as Response);

      expect(mockRevenueService.getRevenueData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        undefined,
        GroupingPeriod.DAY
      );
      expect(mockResponse.json).toHaveBeenCalledWith(mockData);
    });

    it('deve retornar dados de receita com category e period', async () => {
      mockRequest.query = {
        ...mockRequest.query,
        category: 'Action',
        period: 'month'
      };

      const mockData = {
        type: 'line',
        title: 'Receita por Período',
        data: { labels: [], datasets: [] }
      };

      mockRevenueService.getRevenueData = jest.fn().mockResolvedValue(mockData);

      await controller.getRevenueData(mockRequest as Request, mockResponse as Response);

      expect(mockRevenueService.getRevenueData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        'Action',
        GroupingPeriod.MONTH
      );
    });

    it('deve retornar erro 500 em caso de falha', async () => {
      const error = new Error('Database error');
      mockRevenueService.getRevenueData = jest.fn().mockRejectedValue(error);

      await controller.getRevenueData(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Database error' });
    });
  });

  describe('getRentalsData', () => {
    it('deve retornar dados de aluguéis formatados', async () => {
      const mockData = {
        type: 'bar',
        title: 'Aluguéis por Período',
        data: { labels: [], datasets: [] }
      };

      mockRentalService.getRentalsData = jest.fn().mockResolvedValue(mockData);

      await controller.getRentalsData(mockRequest as Request, mockResponse as Response);

      expect(mockRentalService.getRentalsData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        undefined,
        GroupingPeriod.DAY
      );
      expect(mockResponse.json).toHaveBeenCalledWith(mockData);
    });

    it('deve retornar dados de aluguéis com category e period', async () => {
      mockRequest.query = {
        ...mockRequest.query,
        category: 'Comedy',
        period: 'week'
      };

      const mockData = {
        type: 'bar',
        title: 'Aluguéis por Período',
        data: { labels: [], datasets: [] }
      };

      mockRentalService.getRentalsData = jest.fn().mockResolvedValue(mockData);

      await controller.getRentalsData(mockRequest as Request, mockResponse as Response);

      expect(mockRentalService.getRentalsData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        'Comedy',
        GroupingPeriod.WEEK
      );
    });
  });

  describe('getCategoriesData', () => {
    it('deve retornar dados de categorias formatados', async () => {
      const mockData = {
        type: 'pie',
        title: 'Receita por Categoria',
        data: { labels: [], datasets: [] }
      };

      mockCategoryService.getCategoriesData = jest.fn().mockResolvedValue(mockData);

      await controller.getCategoriesData(mockRequest as Request, mockResponse as Response);

      expect(mockCategoryService.getCategoriesData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE
      );
      expect(mockResponse.json).toHaveBeenCalledWith(mockData);
    });
  });

  describe('getCustomersData', () => {
    it('deve retornar dados de clientes formatados', async () => {
      const mockData = {
        type: 'area',
        title: 'Novos Clientes por Período',
        data: { labels: [], datasets: [] }
      };

      mockCustomerService.getCustomersData = jest.fn().mockResolvedValue(mockData);

      await controller.getCustomersData(mockRequest as Request, mockResponse as Response);

      expect(mockCustomerService.getCustomersData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        GroupingPeriod.DAY
      );
      expect(mockResponse.json).toHaveBeenCalledWith(mockData);
    });

    it('deve retornar dados de clientes com period customizado', async () => {
      mockRequest.query = {
        ...mockRequest.query,
        period: 'month'
      };

      const mockData = {
        type: 'line',
        title: 'Novos Clientes por Período',
        data: { labels: [], datasets: [] }
      };

      mockCustomerService.getCustomersData = jest.fn().mockResolvedValue(mockData);

      await controller.getCustomersData(mockRequest as Request, mockResponse as Response);

      expect(mockCustomerService.getCustomersData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        GroupingPeriod.MONTH
      );
    });
  });

  describe('getFilmsData', () => {
    it('deve retornar dados de filmes formatados com limit padrão', async () => {
      mockRequest.query = {
        ...mockRequest.query,
        limit: undefined
      };

      const mockData = {
        type: 'bar',
        title: 'Top 10 Filmes Mais Alugados',
        data: { labels: [], datasets: [] }
      };

      mockFilmService.getFilmsData = jest.fn().mockResolvedValue(mockData);

      await controller.getFilmsData(mockRequest as Request, mockResponse as Response);

      expect(mockFilmService.getFilmsData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        10,
        undefined
      );
      expect(mockResponse.json).toHaveBeenCalledWith(mockData);
    });

    it('deve retornar dados de filmes formatados com limit customizado', async () => {
      mockRequest.query = {
        ...mockRequest.query,
        limit: '5'
      };

      const mockData = {
        type: 'bar',
        title: 'Top 5 Filmes Mais Alugados',
        data: { labels: [], datasets: [] }
      };

      mockFilmService.getFilmsData = jest.fn().mockResolvedValue(mockData);

      await controller.getFilmsData(mockRequest as Request, mockResponse as Response);

      expect(mockFilmService.getFilmsData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        5,
        undefined
      );
    });

    it('deve retornar dados de filmes com category', async () => {
      mockRequest.query = {
        ...mockRequest.query,
        limit: '10',
        category: 'Drama'
      };

      const mockData = {
        type: 'bar',
        title: 'Top 10 Filmes Mais Alugados - Drama',
        data: { labels: [], datasets: [] }
      };

      mockFilmService.getFilmsData = jest.fn().mockResolvedValue(mockData);

      await controller.getFilmsData(mockRequest as Request, mockResponse as Response);

      expect(mockFilmService.getFilmsData).toHaveBeenCalledWith(
        expect.any(DateRange),
        GraphType.LINE,
        10,
        'Drama'
      );
    });
  });

  describe('getAllCategories', () => {
    it('deve retornar lista de categorias', async () => {
      const mockCategories = ['Action', 'Comedy', 'Drama'];
      mockCategoryService.getAllCategories = jest.fn().mockResolvedValue(mockCategories);

      await controller.getAllCategories(mockRequest as Request, mockResponse as Response);

      expect(mockCategoryService.getAllCategories).toHaveBeenCalled();
      expect(mockResponse.json).toHaveBeenCalledWith({ categories: mockCategories });
    });

    it('deve retornar erro 500 em caso de falha', async () => {
      const error = new Error('Database error');
      mockCategoryService.getAllCategories = jest.fn().mockRejectedValue(error);

      await controller.getAllCategories(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Database error' });
    });
  });
});
