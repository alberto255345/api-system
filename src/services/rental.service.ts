import { IRentalRepository } from '../domain/interfaces/IRentalRepository';
import { DateRange } from '../domain/value-objects/DateRange';
import { GraphType } from '../domain/value-objects/GraphType';
import { GroupingPeriod } from '../domain/value-objects/GroupingPeriod';
import { DataFormatter } from '../utils/dataFormatter';
import { groupByDate } from '../utils/dateGrouping';
import { RentalData } from '../domain/types/RentalData';
import { AggregatedRentalData } from '../domain/types/RentalData';

/**
 * Serviço especializado para aluguéis
 */
export class RentalService {
  private rentalRepository: IRentalRepository;
  private formatter: DataFormatter;

  constructor(rentalRepository: IRentalRepository) {
    this.rentalRepository = rentalRepository;
    this.formatter = new DataFormatter();
  }

  /**
   * Retorna dados de aluguéis por período formatados para gráficos
   * @param dateRange Intervalo de datas
   * @param graphType Tipo de gráfico
   * @param categoryName Nome da categoria (opcional)
   * @param period Período de agrupamento (opcional, padrão: day)
   */
  async getRentalsData(dateRange: DateRange, graphType: GraphType, categoryName?: string, period: GroupingPeriod = GroupingPeriod.DAY): Promise<any> {
    const rentals = await this.rentalRepository.findByDateRange(dateRange, categoryName);

    // Agrupa por período especificado (contagem), preenchendo períodos vazios
    const aggregatedData: AggregatedRentalData[] = groupByDate<RentalData>(
      rentals,
      (rental) => rental.rentalDate,
      () => 1,
      true, // conta os itens
      period,
      dateRange.getStartDate(), // Preenche períodos vazios
      dateRange.getEndDate()    // entre startDate e endDate
    );

    const title = categoryName 
      ? `Aluguéis por Período - ${categoryName}`
      : 'Aluguéis por Período';

    return this.formatter.format(aggregatedData, graphType, title);
  }
}

