/**
 * Dados de pagamento retornados do repositório
 */
export interface PaymentData {
  amount: number;
  paymentDate: Date;
}

/**
 * Dados agregados de pagamento por data
 */
export interface AggregatedPaymentData {
  date: string;
  value: number;
}

