import { prisma } from '../../utils/prisma';
import { ICustomerRepository } from '../../domain/interfaces/ICustomerRepository';
import { DateRange } from '../../domain/value-objects/DateRange';
import { CustomerData } from '../../domain/types/CustomerData';

/**
 * Implementação do repositório de clientes usando Prisma
 */
export class CustomerRepository implements ICustomerRepository {
  async findByDateRange(dateRange: DateRange): Promise<CustomerData[]> {
    // Ajusta as datas para incluir todo o dia (00:00:00 até 23:59:59)
    const startDate = new Date(dateRange.getStartDate());
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(dateRange.getEndDate());
    endDate.setHours(23, 59, 59, 999);
    
    const customers = await prisma.customer.findMany({
      where: {
        createDate: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        createDate: true
      },
      orderBy: {
        createDate: 'asc'
      }
    });

    return customers.map(customer => ({
      createDate: customer.createDate
    }));
  }
}

