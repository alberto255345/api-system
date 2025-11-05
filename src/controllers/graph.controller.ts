import { Request, Response } from 'express';
import { RevenueService } from '../services/revenue.service';
import { RentalService } from '../services/rental.service';
import { CategoryService } from '../services/category.service';
import { CustomerService } from '../services/customer.service';
import { FilmService } from '../services/film.service';
import { DateRange } from '../domain/value-objects/DateRange';
import { GraphType, toGraphType } from '../domain/value-objects/GraphType';
import { GroupingPeriod, toGroupingPeriod } from '../domain/value-objects/GroupingPeriod';
import { AppError } from '../utils/errors/AppError';

/**
 * Controller para endpoints de gráficos
 * Usa injeção de dependência para serviços especializados
 */
export class GraphController {
  private revenueService: RevenueService;
  private rentalService: RentalService;
  private categoryService: CategoryService;
  private customerService: CustomerService;
  private filmService: FilmService;

  constructor(
    revenueService: RevenueService,
    rentalService: RentalService,
    categoryService: CategoryService,
    customerService: CustomerService,
    filmService: FilmService
  ) {
    this.revenueService = revenueService;
    this.rentalService = rentalService;
    this.categoryService = categoryService;
    this.customerService = customerService;
    this.filmService = filmService;
  }

  async getRevenueData(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate, type, category, period } = req.query;
      const dateRange = new DateRange(startDate as string, endDate as string);
      const graphType = toGraphType(type as string);
      const categoryName = category ? (category as string) : undefined;
      const groupingPeriod = period ? toGroupingPeriod(period as string) : GroupingPeriod.DAY;
      
      const data = await this.revenueService.getRevenueData(dateRange, graphType, categoryName, groupingPeriod);
      res.json(data);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async getRentalsData(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate, type, category, period } = req.query;
      const dateRange = new DateRange(startDate as string, endDate as string);
      const graphType = toGraphType(type as string);
      const categoryName = category ? (category as string) : undefined;
      const groupingPeriod = period ? toGroupingPeriod(period as string) : GroupingPeriod.DAY;
      
      const data = await this.rentalService.getRentalsData(dateRange, graphType, categoryName, groupingPeriod);
      res.json(data);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async getCategoriesData(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate, type } = req.query;
      const dateRange = new DateRange(startDate as string, endDate as string);
      const graphType = toGraphType(type as string);
      
      const data = await this.categoryService.getCategoriesData(dateRange, graphType);
      res.json(data);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async getAllCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await this.categoryService.getAllCategories();
      res.json({ categories });
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async getCustomersData(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate, type, period } = req.query;
      const dateRange = new DateRange(startDate as string, endDate as string);
      const graphType = toGraphType(type as string);
      const groupingPeriod = period ? toGroupingPeriod(period as string) : GroupingPeriod.DAY;
      
      const data = await this.customerService.getCustomersData(dateRange, graphType, groupingPeriod);
      res.json(data);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  async getFilmsData(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate, type, limit, category } = req.query;
      const dateRange = new DateRange(startDate as string, endDate as string);
      const graphType = toGraphType(type as string);
      const limitNumber = limit ? parseInt(limit as string) : 10;
      const categoryName = category ? (category as string) : undefined;
      
      const data = await this.filmService.getFilmsData(dateRange, graphType, limitNumber, categoryName);
      res.json(data);
    } catch (error) {
      this.handleError(error, res);
    }
  }

  /**
   * Trata erros de forma centralizada
   */
  private handleError(error: unknown, res: Response): void {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({ error: error.message });
    } else if (error instanceof Error) {
      res.status(500).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
}

