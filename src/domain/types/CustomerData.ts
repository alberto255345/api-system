/**
 * Dados de cliente retornados do repositório
 */
export interface CustomerData {
  createDate: Date;
}

/**
 * Dados agregados de clientes por data
 */
export interface AggregatedCustomerData {
  date: string;
  value: number;
}

