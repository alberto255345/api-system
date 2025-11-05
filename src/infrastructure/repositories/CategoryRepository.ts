import { prisma } from '../../utils/prisma';
import { ICategoryRepository } from '../../domain/interfaces/ICategoryRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { CategoryRevenueData } from '../../domain/types/CategoryData';

/**
 * Implementação do repositório de categorias usando Prisma
 */
export class CategoryRepository implements ICategoryRepository {
  async findRevenueByDateRange(dateRange: DateRange): Promise<CategoryRevenueData[]> {
    const start = dateRange.getStartDate();
    const end = dateRange.getEndDate();

    const result = await prisma.$queryRaw<Array<{ category_name: string; total_revenue: number }>>`
      SELECT 
        c.name as category_name,
        COALESCE(SUM(p.amount), 0) as total_revenue
      FROM category c
      LEFT JOIN film_category fc ON c.category_id = fc.category_id
      LEFT JOIN film f ON fc.film_id = f.film_id
      LEFT JOIN inventory i ON f.film_id = i.film_id
      LEFT JOIN rental r ON i.inventory_id = r.inventory_id
        AND r.rental_date >= ${start}
        AND r.rental_date <= ${end}
      LEFT JOIN payment p ON r.rental_id = p.rental_id
        AND p.payment_date >= ${start}
        AND p.payment_date <= ${end}
      GROUP BY c.category_id, c.name
      HAVING total_revenue > 0
      ORDER BY total_revenue DESC
    `;

    return result.map(row => ({
      categoryName: row.category_name,
      totalRevenue: Number(row.total_revenue)
    }));
  }

  async findAll(): Promise<string[]> {
    const categories = await prisma.category.findMany({
      select: {
        name: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    return categories.map(category => category.name);
  }
}

