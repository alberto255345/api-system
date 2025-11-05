import { prisma } from '../utils/prisma';
import { DataFormatter } from '../utils/dataFormatter';
import { GraphType, toGraphType } from '../domain/value-objects/GraphType';
import { GraphDataItem } from '../utils/dataFormatter';

export class GraphService {
  private formatter: DataFormatter;

  constructor() {
    this.formatter = new DataFormatter();
  }

  /**
   * Retorna dados de receita por período
   */
  async getRevenueData(startDate: string, endDate: string, type: string) {
    const payments = await prisma.payment.findMany({
      where: {
        paymentDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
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

    // Agrupa por dia
    const groupedByDay = payments.reduce((acc: Record<string, number>, payment) => {
      const date = payment.paymentDate.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date] += Number(payment.amount);
      return acc;
    }, {});

    const data: GraphDataItem[] = Object.entries(groupedByDay).map(([date, amount]) => ({
      date,
      value: amount as number
    }));

    return this.formatter.format(data, toGraphType(type), 'Receita por Período');
  }

  /**
   * Retorna dados de aluguéis por período
   */
  async getRentalsData(startDate: string, endDate: string, type: string) {
    const rentals = await prisma.rental.findMany({
      where: {
        rentalDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      },
      select: {
        rentalDate: true
      },
      orderBy: {
        rentalDate: 'asc'
      }
    });

    // Agrupa por dia
    const groupedByDay = rentals.reduce((acc: Record<string, number>, rental) => {
      const date = rental.rentalDate.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const data: GraphDataItem[] = Object.entries(groupedByDay).map(([date, count]) => ({
      date,
      value: count as number
    }));

    return this.formatter.format(data, toGraphType(type), 'Aluguéis por Período');
  }

  /**
   * Retorna dados de receita por categoria de filme
   */
  async getCategoriesData(startDate: string, endDate: string, type: string) {
    // Query otimizada usando agregação direta
    const start = new Date(startDate);
    const end = new Date(endDate);
    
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

    const data: GraphDataItem[] = result.map(row => ({
      label: row.category_name,
      value: Number(row.total_revenue)
    }));

    return this.formatter.format(data, toGraphType(type), 'Receita por Categoria');
  }

  /**
   * Retorna dados de novos clientes por período
   */
  async getCustomersData(startDate: string, endDate: string, type: string) {
    const customers = await prisma.customer.findMany({
      where: {
        createDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      },
      select: {
        createDate: true
      },
      orderBy: {
        createDate: 'asc'
      }
    });

    // Agrupa por dia
    const groupedByDay = customers.reduce((acc: Record<string, number>, customer) => {
      const date = customer.createDate.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const data: GraphDataItem[] = Object.entries(groupedByDay).map(([date, count]) => ({
      date,
      value: count as number
    }));

    return this.formatter.format(data, toGraphType(type), 'Novos Clientes por Período');
  }

  /**
   * Retorna dados de filmes mais alugados
   */
  async getFilmsData(startDate: string, endDate: string, type: string, limit: number = 10) {
    const rentals = await prisma.rental.findMany({
      where: {
        rentalDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      },
      include: {
        inventory: {
          include: {
            film: {
              select: {
                title: true
              }
            }
          }
        }
      }
    });

    // Agrupa por filme
    const filmCounts = rentals.reduce((acc: Record<string, number>, rental) => {
      const filmTitle = rental.inventory.film.title;
      acc[filmTitle] = (acc[filmTitle] || 0) + 1;
      return acc;
    }, {});

    const data: GraphDataItem[] = Object.entries(filmCounts)
      .map(([label, value]) => ({ label, value: value as number }))
      .sort((a, b) => b.value - a.value)
      .slice(0, limit);

    return this.formatter.format(data, toGraphType(type), `Top ${limit} Filmes Mais Alugados`);
  }
}

