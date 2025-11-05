import { prisma } from '../../utils/prisma';
import { IRentalRepository } from '../../domain/interfaces/IRentalRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { RentalData, RentalWithFilmData } from '../../domain/types/RentalData';

/**
 * Implementação do repositório de aluguéis usando Prisma
 */
export class RentalRepository implements IRentalRepository {
  async findByDateRange(dateRange: DateRange, categoryName?: string): Promise<RentalData[]> {
    if (categoryName) {
      // Se categoria foi especificada, usa query raw para filtrar
      const start = dateRange.getStartDate();
      const end = dateRange.getEndDate();

      const result = await prisma.$queryRaw<Array<{ rentalDate: Date }>>`
        SELECT 
          r.rental_date as rentalDate
        FROM rental r
        INNER JOIN inventory i ON r.inventory_id = i.inventory_id
        INNER JOIN film f ON i.film_id = f.film_id
        INNER JOIN film_category fc ON f.film_id = fc.film_id
        INNER JOIN category c ON fc.category_id = c.category_id
        WHERE r.rental_date >= ${start}
          AND r.rental_date <= ${end}
          AND c.name = ${categoryName}
        GROUP BY r.rental_id, r.rental_date
        ORDER BY r.rental_date ASC
      `;

      return result.map(rental => ({
        rentalDate: rental.rentalDate
      }));
    }

    // Sem filtro de categoria - comportamento original
    const rentals = await prisma.rental.findMany({
      where: {
        rentalDate: {
          gte: dateRange.getStartDate(),
          lte: dateRange.getEndDate()
        }
      },
      select: {
        rentalDate: true
      },
      orderBy: {
        rentalDate: 'asc'
      }
    });

    return rentals.map(rental => ({
      rentalDate: rental.rentalDate
    }));
  }

  async findWithFilmByDateRange(dateRange: DateRange, categoryName?: string): Promise<RentalWithFilmData[]> {
    if (categoryName) {
      // Se categoria foi especificada, usa query raw para filtrar
      const start = dateRange.getStartDate();
      const end = dateRange.getEndDate();

      const result = await prisma.$queryRaw<Array<{ rentalDate: Date; filmTitle: string }>>`
        SELECT 
          r.rental_date as rentalDate,
          f.title as filmTitle
        FROM rental r
        INNER JOIN inventory i ON r.inventory_id = i.inventory_id
        INNER JOIN film f ON i.film_id = f.film_id
        INNER JOIN film_category fc ON f.film_id = fc.film_id
        INNER JOIN category c ON fc.category_id = c.category_id
        WHERE r.rental_date >= ${start}
          AND r.rental_date <= ${end}
          AND c.name = ${categoryName}
        GROUP BY r.rental_id, r.rental_date, f.title
        ORDER BY r.rental_date ASC
      `;

      return result.map(rental => ({
        rentalDate: rental.rentalDate,
        filmTitle: rental.filmTitle
      }));
    }

    // Sem filtro de categoria - comportamento original
    const rentals = await prisma.rental.findMany({
      where: {
        rentalDate: {
          gte: dateRange.getStartDate(),
          lte: dateRange.getEndDate()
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

    return rentals.map(rental => ({
      rentalDate: rental.rentalDate,
      filmTitle: rental.inventory.film.title
    }));
  }
}

