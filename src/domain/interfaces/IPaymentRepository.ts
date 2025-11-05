import { DateRange } from '../value-objects/DateRange';
import { PaymentData } from '../types/PaymentData';

/**
 * Interface para repositório de pagamentos
 */
export interface IPaymentRepository {
  /**
   * Busca pagamentos dentro de um intervalo de datas
   * @param dateRange Intervalo de datas
   * @param categoryName Nome da categoria (opcional)
   */
  findByDateRange(dateRange: DateRange, categoryName?: string): Promise<PaymentData[]>;
}

