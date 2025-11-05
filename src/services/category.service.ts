import { ICategoryRepository } from '../domain/interfaces/ICategoryRepository';
import { DateRange } from '../domain/value-objects/DateRange';
import { GraphType } from '../domain/value-objects/GraphType';
import { DataFormatter } from '../utils/dataFormatter';
import { CategoryRevenueData } from '../domain/types/CategoryData';

/**
 * Serviço especializado para categorias
 */
export class CategoryService {
  private categoryRepository: ICategoryRepository;
  private formatter: DataFormatter;

  constructor(categoryRepository: ICategoryRepository) {
    this.categoryRepository = categoryRepository;
    this.formatter = new DataFormatter();
  }

  /**
   * Retorna dados de receita por categoria formatados para gráficos
   */
  async getCategoriesData(dateRange: DateRange, graphType: GraphType): Promise<any> {
    const categoryRevenue = await this.categoryRepository.findRevenueByDateRange(dateRange);

    // Converte para formato esperado pelo formatter
    const data = categoryRevenue.map(category => ({
      label: category.categoryName,
      value: category.totalRevenue
    }));

    return this.formatter.format(data, graphType, 'Receita por Categoria');
  }

  /**
   * Retorna todas as categorias disponíveis
   */
  async getAllCategories(): Promise<string[]> {
    return await this.categoryRepository.findAll();
  }
}

