import { prisma } from '../../utils/prisma';
import { IPaymentRepository } from '../../domain/interfaces/IPaymentRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { PaymentData } from '../../domain/types/PaymentData';

/**
 * Implementação do repositório de pagamentos usando Prisma
 */
export class PaymentRepository implements IPaymentRepository {
  async findByDateRange(dateRange: DateRange, categoryName?: string): Promise<PaymentData[]> {
    if (categoryName) {
      // Se categoria foi especificada, usa query raw para filtrar
      const start = dateRange.getStartDate();
      const end = dateRange.getEndDate();

      const result = await prisma.$queryRaw<Array<{ amount: number; paymentDate: Date }>>`
        SELECT 
          p.amount,
          p.payment_date as paymentDate
        FROM payment p
        INNER JOIN rental r ON p.rental_id = r.rental_id
        INNER JOIN inventory i ON r.inventory_id = i.inventory_id
        INNER JOIN film f ON i.film_id = f.film_id
        INNER JOIN film_category fc ON f.film_id = fc.film_id
        INNER JOIN category c ON fc.category_id = c.category_id
        WHERE p.payment_date >= ${start}
          AND p.payment_date <= ${end}
          AND c.name = ${categoryName}
        GROUP BY p.payment_id, p.amount, p.payment_date
        ORDER BY p.payment_date ASC
      `;

      return result.map(payment => ({
        amount: Number(payment.amount),
        paymentDate: payment.paymentDate
      }));
    }

    // Sem filtro de categoria - comportamento original
    const payments = await prisma.payment.findMany({
      where: {
        paymentDate: {
          gte: dateRange.getStartDate(),
          lte: dateRange.getEndDate()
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

    return payments.map(payment => ({
      amount: Number(payment.amount),
      paymentDate: payment.paymentDate
    }));
  }
}

