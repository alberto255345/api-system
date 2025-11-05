import { DateRange } from '../value-objects/DateRange';
import { CustomerData } from '../types/CustomerData';

/**
 * Interface para repositório de clientes
 */
export interface ICustomerRepository {
  /**
   * Busca clientes criados dentro de um intervalo de datas
   */
  findByDateRange(dateRange: DateRange): Promise<CustomerData[]>;
}

