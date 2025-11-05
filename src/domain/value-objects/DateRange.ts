/**
 * Value Object para representar um intervalo de datas
 */
export class DateRange {
  private readonly startDate: Date;
  private readonly endDate: Date;

  constructor(startDate: string | Date, endDate: string | Date) {
    this.startDate = typeof startDate === 'string' ? new Date(startDate) : startDate;
    this.endDate = typeof endDate === 'string' ? new Date(endDate) : endDate;

    this.validate();
  }

  /**
   * Valida se o intervalo de datas é válido
   */
  private validate(): void {
    if (isNaN(this.startDate.getTime())) {
      throw new Error('Data de início inválida');
    }

    if (isNaN(this.endDate.getTime())) {
      throw new Error('Data de fim inválida');
    }

    if (this.endDate < this.startDate) {
      throw new Error('Data de fim deve ser posterior ou igual à data de início');
    }
  }

  /**
   * Retorna a data de início
   */
  getStartDate(): Date {
    return new Date(this.startDate);
  }

  /**
   * Retorna a data de fim
   */
  getEndDate(): Date {
    return new Date(this.endDate);
  }

  /**
   * Retorna a data de início como string ISO (YYYY-MM-DD)
   */
  getStartDateString(): string {
    return this.startDate.toISOString().split('T')[0];
  }

  /**
   * Retorna a data de fim como string ISO (YYYY-MM-DD)
   */
  getEndDateString(): string {
    return this.endDate.toISOString().split('T')[0];
  }

  /**
   * Retorna o número de dias no intervalo
   */
  getDays(): number {
    const diffTime = Math.abs(this.endDate.getTime() - this.startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}

