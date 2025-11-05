/**
 * Dados de aluguel retornados do repositório
 */
export interface RentalData {
  rentalDate: Date;
  filmTitle?: string;
}

/**
 * Dados agregados de aluguel por data
 */
export interface AggregatedRentalData {
  date: string;
  value: number;
}

/**
 * Dados de aluguel com informações do filme
 */
export interface RentalWithFilmData {
  rentalDate: Date;
  filmTitle: string;
}

