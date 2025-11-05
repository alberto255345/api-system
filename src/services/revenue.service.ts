import { IPaymentRepository } from '../domain/interfaces/IPaymentRepository';
import { DateRange } from '../domain/value-objects/DateRange';
import { GraphType } from '../domain/value-objects/GraphType';
import { GroupingPeriod } from '../domain/value-objects/GroupingPeriod';
import { DataFormatter } from '../utils/dataFormatter';
import { groupByDate } from '../utils/dateGrouping';
import { PaymentData } from '../domain/types/PaymentData';
import { AggregatedPaymentData } from '../domain/types/PaymentData';

/**
 * Serviço especializado para receita
 */
export class RevenueService {
  private paymentRepository: IPaymentRepository;
  private formatter: DataFormatter;

  constructor(paymentRepository: IPaymentRepository) {
    this.paymentRepository = paymentRepository;
    this.formatter = new DataFormatter();
  }

  /**
   * Retorna dados de receita por período formatados para gráficos
   * @param dateRange Intervalo de datas
   * @param graphType Tipo de gráfico
   * @param categoryName Nome da categoria (opcional)
   * @param period Período de agrupamento (opcional, padrão: day)
   */
  async getRevenueData(dateRange: DateRange, graphType: GraphType, categoryName?: string, period: GroupingPeriod = GroupingPeriod.DAY): Promise<any> {
    const payments = await this.paymentRepository.findByDateRange(dateRange, categoryName);

    // Agrupa por período especificado, preenchendo períodos vazios
    const aggregatedData: AggregatedPaymentData[] = groupByDate<PaymentData>(
      payments,
      (payment) => payment.paymentDate,
      (payment) => payment.amount,
      false, // soma os valores
      period,
      dateRange.getStartDate(), // Preenche períodos vazios
      dateRange.getEndDate()    // entre startDate e endDate
    );

    const title = categoryName 
      ? `Receita por Período - ${categoryName}`
      : 'Receita por Período';

    return this.formatter.format(aggregatedData, graphType, title);
  }
}

