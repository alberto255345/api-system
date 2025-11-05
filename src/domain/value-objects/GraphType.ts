/**
 * Enum para tipos de gráfico suportados
 */
export enum GraphType {
  PIE = 'pie',
  LINE = 'line',
  BAR = 'bar',
  AREA = 'area',
  SCATTER = 'scatter'
}

/**
 * Valida se uma string é um tipo de gráfico válido
 */
export function isValidGraphType(value: string): value is GraphType {
  return Object.values(GraphType).includes(value as GraphType);
}

/**
 * Converte uma string para GraphType
 */
export function toGraphType(value: string): GraphType {
  if (!isValidGraphType(value)) {
    throw new Error(`Tipo de gráfico inválido: ${value}. Tipos válidos: ${Object.values(GraphType).join(', ')}`);
  }
  return value as GraphType;
}

