import { ICustomerRepository } from '../domain/interfaces/ICustomerRepository';
import { DateRange } from '../domain/value-objects/DateRange';
import { GraphType } from '../domain/value-objects/GraphType';
import { GroupingPeriod } from '../domain/value-objects/GroupingPeriod';
import { DataFormatter } from '../utils/dataFormatter';
import { groupByDate } from '../utils/dateGrouping';
import { CustomerData } from '../domain/types/CustomerData';
import { AggregatedCustomerData } from '../domain/types/CustomerData';

/**
 * Serviço especializado para clientes
 */
export class CustomerService {
  private customerRepository: ICustomerRepository;
  private formatter: DataFormatter;

  constructor(customerRepository: ICustomerRepository) {
    this.customerRepository = customerRepository;
    this.formatter = new DataFormatter();
  }

  /**
   * Retorna dados de novos clientes por período formatados para gráficos
   * @param dateRange Intervalo de datas
   * @param graphType Tipo de gráfico
   * @param period Período de agrupamento (opcional, padrão: day)
   */
  async getCustomersData(dateRange: DateRange, graphType: GraphType, period: GroupingPeriod = GroupingPeriod.DAY): Promise<any> {
    const customers = await this.customerRepository.findByDateRange(dateRange);
    
    // Ajusta as datas para o início e fim do período para preencher corretamente
    const startDate = new Date(dateRange.getStartDate());
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(dateRange.getEndDate());
    endDate.setHours(23, 59, 59, 999);

    // Agrupa por período especificado (contagem), preenchendo períodos vazios
    const aggregatedData: AggregatedCustomerData[] = groupByDate<CustomerData>(
      customers,
      (customer) => customer.createDate,
      () => 1,
      true, // conta os itens
      period,
      startDate, // Preenche períodos vazios
      endDate    // entre startDate e endDate
    );

    return this.formatter.format(aggregatedData, graphType, 'Novos Clientes por Período');
  }
}

